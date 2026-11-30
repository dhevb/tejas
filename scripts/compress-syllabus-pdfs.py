"""Compare original syllabus PDFs vs compressed candidates; publish the smaller readable file.

Evidence is original PDF bytes vs final public PDF bytes (never DOCX vs PDF).
If deflate does not shrink without harming quality, retain the original and report 0% savings.
"""
from __future__ import annotations

import json
import shutil
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "syllabus"
RAW = SRC / "raw-pdf"
REPORT = ROOT / "docs" / "syllabus-pdf-compression-report.json"


def page_ok(doc: fitz.Document) -> tuple[int, list[int]]:
    blank: list[int] = []
    for i, page in enumerate(doc):
        text = page.get_text("text").strip()
        if not text:
            blank.append(i + 1)
        pix = page.get_pixmap(matrix=fitz.Matrix(0.5, 0.5), alpha=False)
        assert pix.width > 0 and pix.height > 0
    return doc.page_count, blank


def main() -> None:
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    RAW.mkdir(parents=True, exist_ok=True)
    report = []
    for raw_pdf in sorted(RAW.glob("*.pdf")):
        out = SRC / raw_pdf.name
        candidate = SRC / f".candidate-{raw_pdf.name}"
        original = raw_pdf.stat().st_size

        doc = fitz.open(raw_pdf)
        pages, blank = page_ok(doc)
        doc.save(candidate, garbage=4, deflate=True, clean=True, pretty=False)
        doc.close()

        attempted = candidate.stat().st_size
        if attempted < original:
            shutil.copy2(candidate, out)
            final = attempted
            decision = "publish_deflate"
            ratio = (1 - final / original) * 100
        else:
            shutil.copy2(raw_pdf, out)
            final = original
            decision = "retain_original"
            ratio = 0.0
        candidate.unlink(missing_ok=True)

        # Verify published file
        pub = fitz.open(out)
        page_ok(pub)
        preview = pub[0].get_text("text").strip()[:160]
        pub.close()

        report.append(
            {
                "file": raw_pdf.name,
                "pages": pages,
                "original_pdf_bytes": original,
                "final_public_pdf_bytes": final,
                "attempted_deflate_bytes": attempted,
                "compression_ratio_pct": round(ratio, 2),
                "decision": decision,
                "blank_pages": blank,
                "first_page_preview": preview,
                "note": (
                    "Original = Word ExportAsFixedFormat PDF in public/syllabus/raw-pdf. "
                    "Final = published public PDF. DOCX size is not used for compression evidence."
                ),
            }
        )
        print(f"{raw_pdf.name}: pages={pages} original={original} final={final} ({ratio:.1f}%) decision={decision}")

    REPORT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"wrote {REPORT}")


if __name__ == "__main__":
    main()
