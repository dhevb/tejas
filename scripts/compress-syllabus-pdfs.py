"""Compress TEJAS syllabus PDFs with quality-preserving settings (no image downsampling)."""
from __future__ import annotations

import json
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "syllabus"
RAW = SRC / "raw-pdf"
REPORT = ROOT / "docs" / "syllabus-pdf-compression-report.json"


def main() -> None:
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    report = []
    for raw_pdf in sorted(RAW.glob("*.pdf")):
        out = SRC / raw_pdf.name
        doc = fitz.open(raw_pdf)
        doc.save(out, garbage=4, deflate=True, clean=True, pretty=False)
        pages = doc.page_count
        texts: list[str] = []
        blank: list[int] = []
        for i, page in enumerate(doc):
            text = page.get_text("text").strip()
            texts.append(text[:200])
            if not text:
                blank.append(i + 1)
            pix = page.get_pixmap(matrix=fitz.Matrix(0.5, 0.5), alpha=False)
            assert pix.width > 0 and pix.height > 0
        doc.close()
        original = raw_pdf.stat().st_size
        compressed = out.stat().st_size
        ratio = (1 - compressed / original) * 100 if original else 0.0
        report.append(
            {
                "file": raw_pdf.name,
                "pages": pages,
                "original_bytes": original,
                "compressed_bytes": compressed,
                "compression_ratio_pct": round(ratio, 2),
                "blank_pages": blank,
                "first_page_preview": texts[0][:160] if texts else "",
            }
        )
        print(f"{raw_pdf.name}: pages={pages} {original}->{compressed} ({ratio:.1f}% smaller)")
    REPORT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"wrote {REPORT}")


if __name__ == "__main__":
    main()
