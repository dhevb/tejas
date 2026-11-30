#!/usr/bin/env bash
#
# compress-ebooks.sh — build smaller, web-optimised copies of the e-book PDFs.
#
# Pipeline per file:  Ghostscript (pdfwrite, downsample images)  ->  qpdf (linearize + object streams)
#
# SAFETY
#   * The original PDFs are NEVER modified, moved or replaced.
#   * Each result is written BESIDE its original as  <name>.compressed.pdf
#   * Nothing here is wired into the catalog. Production keeps serving the originals until an
#     owner compares the copies and decides to swap a file in deliberately.
#   * A manifest (sizes + SHA-256 of original and compressed) is written beside the PDFs.
#
# USAGE
#   scripts/compress-ebooks.sh                      # every *.pdf in content/portal/sources
#   scripts/compress-ebooks.sh path/to/dir          # every *.pdf in another directory
#   scripts/compress-ebooks.sh path/to/book.pdf …   # specific files
#   DRY_RUN=1 scripts/compress-ebooks.sh            # list what would be written, change nothing
#   FORCE=1   scripts/compress-ebooks.sh            # rebuild copies that already exist
#
# ENVIRONMENT
#   GS_PDFSETTINGS   Ghostscript preset: /screen (smallest) | /ebook (default) | /printer (largest)
#   GS_IMAGE_DPI     Optional colour/gray image resolution override (e.g. 120)
#
# REQUIRES  ghostscript (gs), qpdf, and one of sha256sum / shasum / openssl.
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEFAULT_DIR="$ROOT/content/portal/sources"
PRESET="${GS_PDFSETTINGS:-/ebook}"
DRY_RUN="${DRY_RUN:-0}"
FORCE="${FORCE:-0}"
SUFFIX=".compressed.pdf"

die() { echo "compress-ebooks: $*" >&2; exit 1; }

command -v gs   >/dev/null 2>&1 || die "ghostscript (gs) not found. Install it, e.g. 'apt install ghostscript' or 'brew install ghostscript'."
command -v qpdf >/dev/null 2>&1 || die "qpdf not found. Install it, e.g. 'apt install qpdf' or 'brew install qpdf'."

sha256_of() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | awk '{print $1}'
  elif command -v openssl >/dev/null 2>&1; then openssl dgst -sha256 "$1" | awk '{print $NF}'
  else die "no SHA-256 tool found (sha256sum, shasum or openssl)."
  fi
}

size_of() { wc -c < "$1" | tr -d '[:space:]'; }

# Collect inputs.
inputs=()
if [ "$#" -eq 0 ]; then
  set -- "$DEFAULT_DIR"
fi
for arg in "$@"; do
  if [ -d "$arg" ]; then
    while IFS= read -r -d '' file; do inputs+=("$file"); done \
      < <(find "$arg" -maxdepth 1 -type f -iname '*.pdf' ! -iname "*$SUFFIX" -print0 | sort -z)
  elif [ -f "$arg" ]; then
    inputs+=("$arg")
  else
    die "not a file or directory: $arg"
  fi
done
[ "${#inputs[@]}" -gt 0 ] || die "no PDF files found."

gs_extra=()
if [ -n "${GS_IMAGE_DPI:-}" ]; then
  gs_extra+=(
    -dDownsampleColorImages=true -dColorImageResolution="$GS_IMAGE_DPI"
    -dDownsampleGrayImages=true  -dGrayImageResolution="$GS_IMAGE_DPI"
  )
fi

tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

started=""   # "|dir|dir|" of directories whose manifest has been started this run
total_before=0
total_after=0
done_count=0

printf '%-48s %12s %12s %7s\n' "FILE" "ORIGINAL" "COMPRESSED" "SAVED"

for src in "${inputs[@]}"; do
  case "$src" in *"$SUFFIX") continue ;; esac
  dir="$(cd "$(dirname "$src")" && pwd)"
  base="$(basename "$src" .pdf)"
  out="$dir/$base$SUFFIX"
  manifest="$dir/ebook-compression-manifest.tsv"

  [ "$out" != "$src" ] || die "refusing to overwrite the original: $src"

  if [ -e "$out" ] && [ "$FORCE" != "1" ]; then
    echo "skip (exists, use FORCE=1 to rebuild): $(basename "$out")"
    continue
  fi
  if [ "$DRY_RUN" = "1" ]; then
    echo "would write: $out"
    continue
  fi

  # Start the manifest once per directory.
  case "$started" in
    *"|$dir|"*) ;;
    *)
      started="$started|$dir|"
      printf 'file\toriginal_bytes\toriginal_sha256\tcompressed_file\tcompressed_bytes\tcompressed_sha256\tsaved_percent\tpages\n' > "$manifest"
      ;;
  esac

  stage1="$tmpdir/stage1.pdf"
  stage2="$tmpdir/stage2.pdf"
  rm -f "$stage1" "$stage2"

  gs -q -dNOPAUSE -dBATCH -dSAFER \
     -sDEVICE=pdfwrite -dCompatibilityLevel=1.6 \
     -dPDFSETTINGS="$PRESET" \
     -dDetectDuplicateImages=true -dCompressFonts=true -dSubsetFonts=true \
     -dAutoRotatePages=/None \
     ${gs_extra[@]+"${gs_extra[@]}"} \
     -sOutputFile="$stage1" "$src"

  qpdf --linearize --object-streams=generate --compress-streams=y --recompress-flate \
       "$stage1" "$stage2" || [ "$?" -eq 3 ]   # exit 3 = warnings only

  qpdf --check "$stage2" >/dev/null 2>&1 || {
    echo "FAILED validation, not writing: $src" >&2
    continue
  }

  pages_in="$(qpdf --show-npages "$src")"
  pages_out="$(qpdf --show-npages "$stage2")"
  if [ "$pages_in" != "$pages_out" ]; then
    echo "FAILED page-count check ($pages_in vs $pages_out), not writing: $src" >&2
    continue
  fi

  before="$(size_of "$src")"
  after="$(size_of "$stage2")"
  mv -f "$stage2" "$out"

  saved=$(( before > 0 ? (before - after) * 100 / before : 0 ))
  printf '%-48s %12s %12s %6s%%\n' "$(basename "$src")" "$before" "$after" "$saved"
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' \
    "$(basename "$src")" "$before" "$(sha256_of "$src")" \
    "$(basename "$out")" "$after" "$(sha256_of "$out")" "$saved" "$pages_out" >> "$manifest"

  total_before=$(( total_before + before ))
  total_after=$(( total_after + after ))
  done_count=$(( done_count + 1 ))
done

if [ "$DRY_RUN" != "1" ]; then
  echo
  echo "Compressed $done_count file(s): $total_before -> $total_after bytes."
  [ -z "$started" ] || echo "Manifest: ebook-compression-manifest.tsv (beside each directory's PDFs)"
  echo "Originals were not touched. Review the *$SUFFIX copies before using any of them."
fi
