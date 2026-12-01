"""Owner-approved Class 3 MT03 Q12: option D 4/0 -> 3/10 in math-class-03-mocks.docx."""
from __future__ import annotations

import hashlib
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCX = ROOT / "content" / "portal" / "sources" / "math-class-03-mocks.docx"
BACKUP = DOCX.with_suffix(".docx.bak-class3-q12")


def main() -> None:
    if not DOCX.exists():
        raise SystemExit(f"missing {DOCX}")
    shutil.copy2(DOCX, BACKUP)
    with zipfile.ZipFile(DOCX, "r") as zin:
        names = zin.namelist()
        blobs = {name: zin.read(name) for name in names}

    xml = blobs["word/document.xml"].decode("utf-8")
    old_count = xml.count(">4/0</w:t>")
    if old_count != 1:
        # fallback: bare 4/0 in text runs
        old_count = xml.count("4/0")
        if old_count != 1:
            raise SystemExit(f"expected exactly one 4/0 in document.xml, found {old_count}")
        xml2 = xml.replace("4/0", "3/10", 1)
    else:
        xml2 = xml.replace(">4/0</w:t>", ">3/10</w:t>", 1)

    if "4/0" in xml2:
        raise SystemExit("4/0 still present after patch")
    if xml2.count("3/10") < 1:
        raise SystemExit("3/10 not present after patch")

    blobs["word/document.xml"] = xml2.encode("utf-8")
    tmp = DOCX.with_suffix(".docx.tmp")
    with zipfile.ZipFile(tmp, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for name in names:
            zout.writestr(name, blobs[name])
    tmp.replace(DOCX)
    sha = hashlib.sha256(DOCX.read_bytes()).hexdigest()
    print({"patched": True, "oldOccurrences": old_count, "sha256": sha, "backup": str(BACKUP)})


if __name__ == "__main__":
    main()
