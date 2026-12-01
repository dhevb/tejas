"""Owner-approved: replace Q14 option D 5/0 with 4/11 in math-class-04-mocks.docx."""
from __future__ import annotations

import hashlib
import io
import zipfile
from pathlib import Path

SRC = Path("content/portal/sources/math-class-04-mocks.docx")


def main() -> None:
    data = SRC.read_bytes()
    buf = io.BytesIO(data)
    with zipfile.ZipFile(buf, "r") as zin:
        xml = zin.read("word/document.xml").decode("utf-8")

    needle = "What is 9/11"
    idx = xml.find(needle)
    if idx < 0:
        raise SystemExit("prompt not found")

    # Options live in a following table; search a wide window for the D cell value.
    window_end = min(len(xml), idx + 5000)
    chunk = xml[idx:window_end]

    # Prefer replacing the first bare 5/0 text node after the prompt.
    # Avoid replacing unrelated fractions by anchoring near option markers when possible.
    marker = None
    for cand in (
        ">5/0</w:t>",
        ">5/0<",
        "5/0</w:t>",
    ):
        pos = chunk.find(cand)
        if pos >= 0:
            marker = cand
            break
    if marker is None:
        # dump nearby plain text for debugging
        raise SystemExit("5/0 not found near prompt; sample=" + chunk[:1200])

    if marker.startswith(">"):
        replacement = marker.replace("5/0", "4/11")
    else:
        replacement = marker.replace("5/0", "4/11")

    new_chunk = chunk.replace(marker, replacement, 1)
    if new_chunk == chunk:
        raise SystemExit("no change applied")
    xml2 = xml[:idx] + new_chunk + xml[window_end:]

    out = io.BytesIO()
    with zipfile.ZipFile(buf, "r") as zin, zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            payload = zin.read(item.filename)
            if item.filename == "word/document.xml":
                payload = xml2.encode("utf-8")
            zout.writestr(item, payload)

    SRC.write_bytes(out.getvalue())
    sha = hashlib.sha256(SRC.read_bytes()).hexdigest()
    print(sha)
    print(f"{marker!r} -> {replacement!r}")


if __name__ == "__main__":
    main()
