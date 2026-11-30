"""Audit Hall of Fame registry against dhe-english-olympiad-2025-brief-report.pdf pages 5 and 7."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "public" / "documents" / "dhe-english-olympiad-2025-brief-report.pdf"
REGISTRY = ROOT / "content" / "hall-of-fame" / "index.ts"
OUT = ROOT / "docs" / "_hof_audit_raw.json"

# Ground-truth from PDF extraction (page 5 overall; page 7 school-wise)
OVERALL = [
    ("A", 1, "Nashra", "St. Vivekanand Millennium School, Pinjore"),
    ("A", 2, "Yuvraj Dhillon", "University Sr. Sec. School, Kurukshetra"),
    ("A", 3, "Bhuvika", "Vidya Mandir Public School, Pathankot"),
    ("B", 1, "Kasak Thakur", "Kundan International School, Chandigarh"),
    ("B", 2, "Mansirat Kaur", "Angels World School, Morinda"),
    ("B", 3, "Aishmeen Rehal", "Angels World School, Morinda"),
    ("C", 1, "Samrat Chauhan", "Wisdom World School, Kurukshetra"),
    ("C", 2, "Driti Goel", "Wisdom World School, Kurukshetra"),
    ("C", 3, "Ravleen Chopra", "Wisdom World School, Kurukshetra"),
    ("D", 1, "Kanav Goyal", "Wisdom World School, Kurukshetra"),
    ("D", 2, "Navya Parti", "Wisdom World School, Kurukshetra"),
    ("D", 3, "Ridhi Jangra", "Kundan International School, Chandigarh"),
    ("E", 1, "Nidhi", "Sharda Sarvhitkari School, Chandigarh"),
    ("E", 2, "Gurleen Kaur", "Sharda Sarvhitkari School, Chandigarh"),
    ("E", 3, "Avanti Srivastava", "Kundan International School, Chandigarh"),
]

# Exact printed name as in PDF (page 7). school key normalized for matching.
# Format: (printed_name, rank, level, school_header_as_printed)
SCHOOL_PDF = [
    # 1st rank
    ("Harshika Kashyap", 1, "C", "GITA NIKETAN AWASIYA VIDYALAYA, KURUKSHETRA"),
    ("Akshit Mittal", 1, "D", "GITA NIKETAN AWASIYA VIDYALAYA, KURUKSHETRA"),
    ("Rishima", 1, "E", "GITA NIKETAN AWASIYA VIDYALAYA, KURUKSHETRA"),
    ("Akshima Gupta", 1, "A", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Amber Sharma", 1, "C", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Ridhi Jangra", 1, "D", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Kasak Thakur", 1, "B", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Nashra", 1, "A", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Aarush Singh", 1, "B", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Anshuman Singh", 1, "C", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Seerat Kaur", 1, "D", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Adarsh Kumar Jha", 1, "E", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Pihu  sharma", 1, "D", "SCHOOL OF EMINENCE, MOHALI"),
    ("Hussain Mohammad", 1, "E", "SCHOOL OF EMINENCE, MOHALI"),
    ("Damanpreet Singh", 1, "C", "GMSSSS, PANCHKULA"),
    ("Vaanya", 1, "D", "GMSSSS, PANCHKULA"),
    ("Arohi", 1, "A", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Aadhvik Rana", 1, "B", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Basant Ballabh", 1, "C", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Suhana Mishra", 1, "D", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Harjot Singh", 1, "E", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Arnaw", 1, "B", "SH. KULWANT RAI SARVHITKARI VIDYA MANDIR, CHANDIGARH"),
    ("Jaizim", 1, "C", "SH. KULWANT RAI SARVHITKARI VIDYA MANDIR, CHANDIGARH"),
    ("Rudransh Koundal", 1, "D", "SH. KULWANT RAI SARVHITKARI VIDYA MANDIR, CHANDIGARH"),
    ("Aaravya Thakur", 1, "A", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Paramveer Singh", 1, "B", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Amol Kumar", 1, "C", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Kanav", 1, "D", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Nidhi", 1, "E", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Sehajpreet singh", 1, "A", "ANGELS WORLD SCHOOL, MORINDA"),
    ("Mansirat Kaur", 1, "B", "ANGELS WORLD SCHOOL, MORINDA"),
    ("Sahibjot Singh", 1, "C", "ANGELS WORLD SCHOOL, MORINDA"),
    ("Jagraj singh", 1, "D", "ANGELS WORLD SCHOOL, MORINDA"),
    ("Aniket Dhiman", 1, "E", "ANGELS WORLD SCHOOL, MORINDA"),
    ("Garv", 1, "E", "WISDOM WORLD SCHOOL, KURUKSHETRA"),
    ("Kanav Goyal", 1, "D", "WISDOM WORLD SCHOOL, KURUKSHETRA"),
    ("Samrat Chauhan", 1, "C", "WISDOM WORLD SCHOOL, KURUKSHETRA"),
    # 2nd rank
    ("Ritika Thakur", 2, "E", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Yuvan", 2, "B", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Vaani", 2, "A", "ST. VIVEKANAND MILLENNIUM SCHOOL,PINJORE"),
    ("Aarav Sharma", 2, "B", "ST. VIVEKANAND MILLENNIUM SCHOOL,PINJORE"),
    ("Aashima", 2, "C", "ST. VIVEKANAND MILLENNIUM SCHOOL,PINJORE"),
    ("Tanuj Goyat", 2, "D", "ST. VIVEKANAND MILLENNIUM SCHOOL,PINJORE"),
    ("Chitrakshi Singh", 2, "E", "ST. VIVEKANAND MILLENNIUM SCHOOL,PINJORE"),
    ("Aradhya", 2, "D", "SCHOOL OF EMINENCE, MOHALI"),
    ("Yugpreet Singh", 2, "E", "SCHOOL OF EMINENCE, MOHALI"),
    ("Lavanya", 2, "C", "GMSSSS, PANCHKULA"),
    ("Aditi", 2, "D", "GMSSSS, PANCHKULA"),
    ("Dipanshu", 2, "A", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Shreya Dwivedi", 2, "B", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Kriti Patel", 2, "C", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Eklavya Yadav", 2, "D", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Navdeep Vasudeva", 2, "E", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Diksha", 2, "A", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Aarav Sharma", 2, "B", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Rudra Kumar", 2, "C", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Manasvi Bhardwaj", 2, "D", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Gurleen Kaur", 2, "E", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Granthik Singh", 2, "E", "WISDOM WORLD SCHOOL, KURUKSHETRA"),
    ("Driti Goel", 2, "C", "WISDOM WORLD SCHOOL, KURUKSHETRA"),
    # 3rd rank
    ("Ruhanika Shekhar", 3, "A", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Tanisha", 3, "E", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Lavit Mahajan", 3, "D", "KUNDAN INTERNATIONAL SCHOOL CHANDIGARH"),
    ("Ojas", 3, "A", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Yuvaan", 3, "B", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Abhik Singh", 3, "C", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Maninder Singh", 3, "D", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Aryan Kumar", 3, "E", "ST. VIVEKANAND MILLENNIUM SCHOOL, PINJORE"),
    ("Azmat Khaan", 3, "D", "SCHOOL OF EMINENCE, MOHALI"),
    ("Gurmanjot Singh", 3, "E", "SCHOOL OF EMINENCE, MOHALI"),
    ("Anshika", 3, "C", "GMSSSS, PANCHKULA"),
    ("Gauri 8th", 3, "D", "GMSSSS, PANCHKULA"),
    ("Ahana Mirza", 3, "A", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Vanshika", 3, "B", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Daksh Sood", 3, "C", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Lakhan", 3, "D", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Aastha Kumari", 3, "E", "JITENDERVEER SARVHITKARI MODEL SR. SEC. SCHOOL, MOHALI"),
    ("Aarav Singh", 3, "A", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Abhedya", 3, "B", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Aashima", 3, "D", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
    ("Aditya Banyal", 3, "E", "SHARDA SARVHITKARI MODEL SR. SEC. SCHOOL, CHANDIGARH"),
]


def parse_registry(text: str) -> list[dict]:
    blocks = re.split(r"\n\s*\{\s*\n\s*id:", text)
    entries = []
    for block in blocks[1:]:
        raw = "id:" + block
        m_id = re.search(r'id:\s*"([^"]+)"', raw)
        m_name = re.search(r'name:\s*[\'"]([^\'"]+)[\'"]', raw)
        m_rank = re.search(r"rank:\s*(\d+)", raw)
        m_cat = re.search(r'category:\s*"([^"]+)"', raw)
        m_school = re.search(r'school:\s*[\'"]([^\'"]*)[\'"]', raw)
        m_ach = re.search(r'achievement:\s*\{\s*en:\s*[\'"](.+?)[\'"]\s*,', raw, re.S)
        m_level = re.search(r'level:\s*\{\s*en:\s*[\'"]([^\'"]+)[\'"]', raw)
        if not (m_id and m_name and m_rank and m_cat):
            continue
        entries.append(
            {
                "id": m_id.group(1),
                "name": m_name.group(1),
                "rank": int(m_rank.group(1)),
                "category": m_cat.group(1),
                "school": m_school.group(1) if m_school else "",
                "achievement": m_ach.group(1) if m_ach else "",
                "level": m_level.group(1) if m_level else "",
            }
        )
    return entries


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip().casefold()


def school_key(s: str) -> str:
    s = norm(s)
    s = s.replace(",", " ")
    s = re.sub(r"\s+", " ", s)
    # collapse common display variants
    replacements = [
        ("st. vivekanand millennium school pinjore", "st vivekanand"),
        ("st vivekanand millennium school, pinjore", "st vivekanand"),
        ("kundan international school, chandigarh", "kundan"),
        ("kundan international school chandigarh", "kundan"),
        ("school of eminence, mohali", "eminence"),
        ("gmssss, panchkula", "gmssss"),
        ("jitenderveer sarvhitkari model sr. sec. school, mohali", "jitenderveer"),
        ("sharda sarvhitkari model sr. sec. school, chandigarh", "sharda model"),
        ("sharda sarvhitkari school, chandigarh", "sharda"),
        ("sh. kulwant rai sarvhitkari vidya mandir, chandigarh", "kulwant"),
        ("angels world school, morinda", "angels"),
        ("wisdom world school, kurukshetra", "wisdom"),
        ("gita niketan awasiya vidyalaya, kurukshetra", "gita"),
    ]
    for a, b in replacements:
        if a in s:
            return b
    return s


def main() -> None:
    doc = pymupdf.open(PDF)
    page5 = doc[4].get_text()
    page7 = doc[6].get_text()
    assert "LEVEL A" in page5 and "Nashra" in page5
    assert "Gauri 8th" in page7 and "Pihu  sharma" in page7

    entries = parse_registry(REGISTRY.read_text(encoding="utf-8"))
    national = [e for e in entries if e["category"] == "national"]
    school = [e for e in entries if e["category"] == "school"]

    overall_status = []
    for level, rank, name, school_name in OVERALL:
        matches = [
            e
            for e in national
            if e["rank"] == rank and level in e.get("level", "") and norm(e["name"]) == norm(name)
        ]
        # also match by achievement text
        if not matches:
            matches = [
                e
                for e in national
                if e["rank"] == rank and f"Level {level}" in e["achievement"] and norm(e["name"]) == norm(name)
            ]
        status = "verified"
        notes = []
        if len(matches) != 1:
            status = "mismatch"
            notes.append(f"registry matches={len(matches)}")
        else:
            e = matches[0]
            if school_key(e["school"]) != school_key(school_name) and norm(e["school"]) != norm(school_name):
                # Sharda overall uses shorter school name in PDF overall list
                if "sharda" in school_key(e["school"]) and "sharda" in school_key(school_name):
                    notes.append("school name abbreviated vs PDF overall list; acceptable")
                else:
                    status = "check"
                    notes.append(f"school registry={e['school']!r} pdf={school_name!r}")
        overall_status.append(
            {
                "level": level,
                "rank": rank,
                "pdf_name": name,
                "pdf_school": school_name,
                "registry": matches[0] if matches else None,
                "status": status,
                "notes": notes,
            }
        )

    # School-wise matching
    used = set()
    school_status = []
    for printed, rank, level, school_hdr in SCHOOL_PDF:
        display_name = re.sub(r"\s+", " ", printed).strip()
        # Gauri special: registry uses Gauri
        candidates = [
            e
            for e in school
            if e["rank"] == rank
            and f"Level {level}" in e["achievement"]
            and school_key(e["school"]) == school_key(school_hdr)
            and e["id"] not in used
        ]
        # name match flexible
        def name_ok(e: dict) -> bool:
            rn = norm(e["name"])
            pn = norm(re.sub(r"\s+", " ", printed))
            if rn == pn:
                return True
            if printed.startswith("Gauri") and rn == "gauri":
                return True
            if printed.lower().startswith("pihu") and rn.startswith("pihu"):
                return True
            if "singh" in pn and rn.replace(" singh", "") == pn.replace(" singh", ""):
                return True
            # trailing spaces / casing
            if rn == norm(printed.replace("  ", " ")):
                return True
            return False

        matched = [e for e in candidates if name_ok(e)]
        status = "verified"
        notes = []
        if len(matched) != 1:
            # try without school_key if unique by name+rank+level
            alt = [
                e
                for e in school
                if e["rank"] == rank and f"Level {level}" in e["achievement"] and name_ok(e) and e["id"] not in used
            ]
            if len(alt) == 1:
                matched = alt
                notes.append("matched by name/rank/level; school key soft")
            else:
                status = "mismatch"
                notes.append(f"matches={len(matched)} alt={len(alt)}")
        if matched:
            used.add(matched[0]["id"])
            e = matched[0]
            if "Owner review" in e["achievement"]:
                status = "owner_review"
                notes.append("already flagged in registry")
            # display vs printed differences that are intentional flags
            if norm(e["name"]) != norm(re.sub(r"\s+", " ", printed)) and status == "verified":
                if printed.startswith("Gauri") or printed.lower().startswith("pihu") or "singh" in printed.lower():
                    status = "owner_review"
                    notes.append("display name normalized vs PDF print")
        school_status.append(
            {
                "pdf_printed_name": printed,
                "rank": rank,
                "level": level,
                "pdf_school": school_hdr,
                "registry": matched[0] if matched else None,
                "status": status,
                "notes": notes,
            }
        )

    unused = [e for e in school if e["id"] not in used]
    result = {
        "pdf": str(PDF.relative_to(ROOT)),
        "page_counts": {"doc_pages": doc.page_count},
        "expected": {"overall": 15, "school": 81, "listed": 96},
        "registry_counts": {"national": len(national), "school": len(school), "total": len(entries)},
        "pdf_school_list_count": len(SCHOOL_PDF),
        "overall": overall_status,
        "school": school_status,
        "unused_registry_school_entries": unused,
        "summary": {
            "overall_verified": sum(1 for x in overall_status if x["status"] == "verified"),
            "overall_other": [x for x in overall_status if x["status"] != "verified"],
            "school_verified": sum(1 for x in school_status if x["status"] == "verified"),
            "school_owner_review": sum(1 for x in school_status if x["status"] == "owner_review"),
            "school_mismatch": [x for x in school_status if x["status"] == "mismatch"],
        },
    }
    OUT.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print("overall", result["summary"]["overall_verified"], "/", 15)
    print("school verified", result["summary"]["school_verified"])
    print("school owner_review", result["summary"]["school_owner_review"])
    print("school mismatch", len(result["summary"]["school_mismatch"]))
    print("unused registry", len(unused))
    print("pdf school rows", len(SCHOOL_PDF))
    for m in result["summary"]["school_mismatch"]:
        print("MISMATCH", m["pdf_printed_name"], m["rank"], m["level"], m["pdf_school"], m["notes"])
    for u in unused:
        print("UNUSED", u["id"], u["name"], u["school"], u["achievement"])


if __name__ == "__main__":
    main()
