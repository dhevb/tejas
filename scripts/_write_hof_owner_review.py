"""Generate docs/HALL-OF-FAME-2025-OWNER-REVIEW.md from audit JSON."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
raw = json.loads((ROOT / "docs" / "_hof_audit_raw.json").read_text(encoding="utf-8"))


def rank_label(r: int) -> str:
    return {1: "1st", 2: "2nd", 3: "3rd"}[r]


lines: list[str] = []
lines += [
    "# Hall of Fame 2025 — Owner Review Sheet",
    "",
    "**Edition:** 1st DHE English Olympiad 2025 (historical). **Not** TEJAS Olympiad 2026–27.",
    "",
    "**Source PDF:** `public/documents/dhe-english-olympiad-2025-brief-report.pdf`",
    "",
    "| Block | PDF page | Expected | Registry | Audit |",
    "|-------|----------|----------|----------|-------|",
    "| Overall Level A–E | 5 | 15 | 15 | All verified against printed RESULT list |",
    "| School-wise 1st / 2nd / 3rd | 7 | 81 | 81 | 75 verified · 6 flagged for owner · 0 mismatches |",
    "| **Listed rows** | | **96** | **96** | Listed rows only — **not** claimed as 96 unique people |",
    "",
    "Audit script: `scripts/_hof_audit_2025.py` · Raw JSON: `docs/_hof_audit_raw.json`.",
    "",
    "Rules used in this audit:",
    "",
    "- Compare against the PDF text, not memory or other brochures.",
    "- Preserve printed spelling and capitalization in the “PDF printed” column.",
    "- Do not invent missing surnames, schools, or ranks.",
    "- Flag irregular print for owner decision; do not treat flags as proven errors.",
    "",
    "---",
    "",
    "## A. Overall winners (PDF page 5) — 15 entries",
    "",
    "| Level | Rank | PDF printed name | PDF school | Current HoF display name | Current school | Status |",
    "|-------|------|------------------|------------|--------------------------|----------------|--------|",
]

for row in raw["overall"]:
    reg = row["registry"] or {}
    notes = "; ".join(row["notes"]) if row["notes"] else ""
    status = "Verified" if row["status"] == "verified" else row["status"]
    if notes and status == "Verified":
        status = f"Verified ({notes})"
    lines.append(
        f"| {row['level']} | {rank_label(row['rank'])} | {row['pdf_name']} | {row['pdf_school']} | {reg.get('name', '')} | {reg.get('school', '')} | {status} |"
    )

lines += [
    "",
    "Overall Level E PDF school line prints **Sharda Sarvhitkari School, Chandigarh** (shorter than the school-wise “Model Sr. Sec.” header on page 7). Registry uses that shorter form for overall Nidhi / Gurleen — treated as source-faithful for page 5.",
    "",
    "---",
    "",
    "## B. School-wise winners (PDF page 7) — 81 entries",
    "",
    "| # | Rank | Level | PDF school header | PDF printed name | Current HoF display name | Status |",
    "|---|------|-------|-------------------|------------------|--------------------------|--------|",
]

for i, row in enumerate(raw["school"], 1):
    reg = row["registry"] or {}
    st = row["status"]
    label = "Verified" if st == "verified" else ("Owner review" if st == "owner_review" else st)
    printed = row["pdf_printed_name"].replace("|", "\\|")
    lines.append(
        f"| {i} | {rank_label(row['rank'])} | {row['level']} | {row['pdf_school']} | `{printed}` | {reg.get('name', '')} | {label} |"
    )

lines += [
    "",
    "---",
    "",
    "## C. Entries that need owner confirmation",
    "",
    "Only the six irregular source prints below. They are **questions for the owner**, not permissions to rewrite the source.",
    "",
]

flags = [
    {
        "id": "1",
        "title": "Pihu Sharma — School of Eminence, Mohali — School 1st, Level D",
        "printed": "Pihu  sharma",
        "display": "Pihu Sharma",
        "page": "7 · School of Eminence, Mohali · 1st rank · Level D",
        "why": "PDF shows irregular double-space and lowercase “sharma”. Registry title-cases for display while noting the print.",
        "safe": "Keep display as Pihu Sharma with owner-review note, or show exactly `Pihu  sharma` as printed.",
    },
    {
        "id": "2",
        "title": "Kanav — Sharda Sarvhitkari Model Sr. Sec. School, Chandigarh — School 1st, Level D",
        "printed": "Kanav",
        "display": "Kanav",
        "page": "7 · Sharda … Chandigarh · 1st rank · Level D",
        "why": "Surname not printed. A different PDF row names **Kanav Goyal** (Wisdom World School) as overall Level D 1st and school-wise Wisdom 1st Level D. These are separate printed rows; do not merge without owner confirmation.",
        "safe": "Keep display as `Kanav` (no invented surname). Keep distinct from Kanav Goyal.",
    },
    {
        "id": "3",
        "title": "Sehajpreet Singh — Angels World School, Morinda — School 1st, Level A",
        "printed": "Sehajpreet singh",
        "display": "Sehajpreet Singh",
        "page": "7 · Angels World School, Morinda · 1st rank · Level A",
        "why": "PDF prints lowercase `singh`. Rank column on this school block uses `1` rather than Roman `I`.",
        "safe": "Preserve surname spelling Singh/singh per owner choice; do not change given name.",
    },
    {
        "id": "4",
        "title": "Jagraj Singh — Angels World School, Morinda — School 1st, Level D",
        "printed": "Jagraj singh",
        "display": "Jagraj Singh",
        "page": "7 · Angels World School, Morinda · 1st rank · Level D",
        "why": "PDF prints lowercase `singh`.",
        "safe": "Preserve surname spelling Singh/singh per owner choice; do not change given name.",
    },
    {
        "id": "5",
        "title": "Azmat Khaan — School of Eminence, Mohali — School 3rd, Level D",
        "printed": "Azmat Khaan",
        "display": "Azmat Khaan",
        "page": "7 · School of Eminence, Mohali · 3rd rank · Level D",
        "why": "Unusual romanization `Khaan`. Display already matches the printed spelling.",
        "safe": "Keep `Azmat Khaan` unless the owner supplies a different approved spelling with evidence.",
    },
    {
        "id": "6",
        "title": "Gauri — GMSSSS, Panchkula — School 3rd, Level D",
        "printed": "Gauri 8th",
        "display": "Gauri",
        "page": "7 · GMSSSS, Panchkula · 3rd rank · Level D",
        "why": "PDF name field includes `8th` (likely class). Surname not printed. Registry shows given name only and notes the class fragment.",
        "safe": "Keep `Gauri` without inventing a surname; optionally show `Gauri 8th` exactly as printed if the owner prefers literal fields.",
    },
]

for f in flags:
    lines += [
        f"### C{f['id']}. {f['title']}",
        "",
        f"1. **Exact text printed in PDF:** `{f['printed']}`",
        f"2. **Current Hall of Fame display text:** {f['display']}",
        f"3. **Page / list context:** {f['page']}",
        f"4. **Why owner confirmation is needed:** {f['why']}",
        f"5. **Recommended safe display (if still uncertain):** {f['safe']}",
        "6. **Owner decision:** ☐ Approve current display · ☐ Correct (write correction: ___________) · ☐ Keep as printed · ☐ Exclude",
        "",
    ]

lines += [
    "---",
    "",
    "## D. What does **not** need a data change from this audit",
    "",
    "- All 15 overall names match page 5.",
    "- All 81 school-wise PDF rows have a corresponding registry row (no missing / extra school entries).",
    "- No unambiguous transcription error was found that would justify silently rewriting HoF data in this pass.",
    "- 2026–27 programme content, registration behaviour, and Class 4 Maths live `5/0` are out of scope for this sheet.",
    "",
    "---",
    "",
    "## E. Safety",
    "",
    "- Preview / documentation only for this deliverable.",
    "- PR #88 remains open; no merge; no Production deploy; no SQL/backend changes.",
    "",
]

out = ROOT / "docs" / "HALL-OF-FAME-2025-OWNER-REVIEW.md"
out.write_text("\n".join(lines), encoding="utf-8")
print("wrote", out, "lines", len(lines))
