import type { HallOfFameFullEntry } from "@/content/types";

/**
 * Real winners from the 1st DHE English Olympiad (13–16 October 2025), from the published PDF report.
 * Class bands follow the 2025 papers: I–II, III–IV, V–VI, VII–VIII, IX–X.
 * These are not results for TEJAS Olympiad 2026–27 (Classes 3–10).
 *
 * TODO(owner): confirm school-level recognition wording before it is made more specific.
 * No medal count or "all levels" claim is published here because the PDF-derived registry
 * does not carry one.
 */
type Band = "I–II" | "III–IV" | "V–VI" | "VII–VIII" | "IX–X";

const english = { en: "English", hi: "अंग्रेज़ी" };

function overall(
  id: string,
  name: string,
  rank: 1 | 2 | 3,
  band: Band,
  school: string
): HallOfFameFullEntry {
  const enRank = { 1: "1st", 2: "2nd", 3: "3rd" }[rank];
  const hiRank = { 1: "प्रथम", 2: "द्वितीय", 3: "तृतीय" }[rank];
  return {
    id,
    name,
    rank,
    category: "national",
    olympiad: english,
    school,
    year: 2025,
    achievement: { en: `Overall ${enRank} — Classes ${band}`, hi: `समग्र ${hiRank} — कक्षा ${band}` },
    level: { en: `Classes ${band}`, hi: `कक्षा ${band}` },
  };
}

function schoolEntry(id: string, name: string, rank: number, school: string, state: string): HallOfFameFullEntry {
  return {
    id,
    name,
    rank,
    category: "school",
    olympiad: english,
    school,
    state,
    year: 2025,
    achievement: {
      en: "School recognition — 1st DHE English Olympiad (2025)",
      hi: "विद्यालय सम्मान — प्रथम DHE अंग्रेज़ी ओलंपियाड (2025)",
    },
  };
}

export const hallOfFameRegistry: HallOfFameFullEntry[] = [
  // 2025 Overall Toppers
  overall("eng-a-1", "Nashra", 1, "I–II", "St. Vivekanand Millennium School, Pinjore"),
  overall("eng-a-2", "Yuvraj Dhillon", 2, "I–II", "University Sr. Sec. School, Kurukshetra"),
  overall("eng-a-3", "Bhuvika", 3, "I–II", "Vidya Mandir Public School, Pathankot"),
  overall("eng-b-1", "Kasak Thakur", 1, "III–IV", "Kundan International School, Chandigarh"),
  overall("eng-b-2", "Mansirat Kaur", 2, "III–IV", "Angels World School, Morinda"),
  overall("eng-b-3", "Aishmeen Rehal", 3, "III–IV", "Angels World School, Morinda"),
  overall("eng-c-1", "Samrat Chauhan", 1, "V–VI", "Wisdom World School, Kurukshetra"),
  overall("eng-c-2", "Driti Goel", 2, "V–VI", "Wisdom World School, Kurukshetra"),
  overall("eng-c-3", "Ravleen Chopra", 3, "V–VI", "Wisdom World School, Kurukshetra"),
  overall("eng-d-1", "Kanav Goyal", 1, "VII–VIII", "Wisdom World School, Kurukshetra"),
  overall("eng-d-2", "Navya Parti", 2, "VII–VIII", "Wisdom World School, Kurukshetra"),
  overall("eng-d-3", "Ridhi Jangra", 3, "VII–VIII", "Kundan International School, Chandigarh"),
  overall("eng-e-1", "Nidhi", 1, "IX–X", "Sharda Sarvhitkari School, Chandigarh"),
  overall("eng-e-2", "Gurleen Kaur", 2, "IX–X", "Sharda Sarvhitkari School, Chandigarh"),
  overall("eng-e-3", "Avanti Srivastava", 3, "IX–X", "Kundan International School, Chandigarh"),
  // School recognition — neutral wording, no medal count or ranking claim.
  schoolEntry("sch-wisdom", "Wisdom World School", 1, "Wisdom World School, Kurukshetra", "Haryana"),
  schoolEntry("sch-kundan", "Kundan International School", 2, "Kundan International School, Chandigarh", "Chandigarh"),
  schoolEntry("sch-sharda", "Sharda Sarvhitkari Model Sr. Sec. School", 3, "Sharda Sarvhitkari School, Chandigarh", "Chandigarh"),
  schoolEntry("sch-angels", "Angels World School", 4, "Angels World School, Morinda", "Punjab"),
  schoolEntry("sch-svm", "St. Vivekanand Millennium School", 5, "St. Vivekanand Millennium School, Pinjore", "Haryana"),
];

/** Only categories that have published names are listed. Empty "coming soon" categories were removed. */
export const hallOfFameCategories = [
  { id: "national", label: { en: "2025 Overall Toppers", hi: "2025 समग्र शीर्ष विजेता" } },
  { id: "school", label: { en: "School Recognition (2025)", hi: "विद्यालय सम्मान (2025)" } },
] as const;

export function getHallOfFameByCategory(category: string) {
  return hallOfFameRegistry.filter((e) => e.category === category);
}
