import type { OfficialSyllabus, SyllabusChapterRow } from "./official-2026-27";

/** Anchor id used for a chapter row on /syllabus/[subject]. */
export function chapterRowAnchor(row: SyllabusChapterRow): string {
  if (/^\d+$/.test(row.classLabel)) return `class-${row.classLabel}`;
  if (row.classLabel.startsWith("Junior")) return "class-junior";
  if (row.classLabel.startsWith("Senior")) return "class-senior";
  return `class-${row.classLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export type SyllabusClassLink = { label: string; href: string };

/** One button per class (3–10, or 6–10 for Future Tech) linking to that class's chapters. */
export function syllabusClassLinks(syllabus: OfficialSyllabus): SyllabusClassLink[] {
  const base = `/syllabus/${syllabus.id}`;
  const links: SyllabusClassLink[] = [];
  for (const row of syllabus.chapterRows) {
    if (/^\d+$/.test(row.classLabel)) {
      links.push({ label: row.classLabel, href: `${base}#${chapterRowAnchor(row)}` });
      continue;
    }
    // Group rows such as "Junior Group (Classes 6–8)": expand into the classes they cover.
    const match = row.classLabel.match(/Classes\s+(\d+)\s*[–-]\s*(\d+)/);
    if (match) {
      for (let n = Number(match[1]); n <= Number(match[2]); n += 1) {
        links.push({ label: String(n), href: `${base}#${chapterRowAnchor(row)}` });
      }
    }
  }
  return links;
}
