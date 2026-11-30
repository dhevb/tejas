import type { HallOfFameFullEntry } from "@/content/types";

/**
 * Hall of Fame entries sourced from:
 * public/documents/dhe-english-olympiad-2025-brief-report.pdf
 * (1st DHE English Olympiad 2025 — not TEJAS Olympiad 2026–27)
 *
 * Overall winners: PDF page 5 “RESULT / LEVEL A–E”.
 * School-wise rank tables on later pages are not transcribed here to avoid OCR invention.
 * Empty categories remain empty until the owner publishes more names from the report.
 */
export const HOF_SOURCE_PDF = "/documents/dhe-english-olympiad-2025-brief-report.pdf";
export const HOF_SOURCE_NOTE =
  "1st DHE English Olympiad 2025 brief report (PDF). These names are not TEJAS Olympiad 2026–27 results.";

export const hallOfFameRegistry: HallOfFameFullEntry[] = [
  // Overall Level Winners — PDF p.5
  {
    id: "eng-a-1",
    name: "Nashra",
    rank: 1,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "St. Vivekanand Millennium School, Pinjore",
    year: 2025,
    achievement: { en: "Overall 1st — Level A", hi: "समग्र प्रथम — स्तर A" },
    level: { en: "Level A (Class I–II)", hi: "स्तर A" },
  },
  {
    id: "eng-a-2",
    name: "Yuvraj Dhillon",
    rank: 2,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "University Sr. Sec. School, Kurukshetra",
    year: 2025,
    achievement: { en: "Overall 2nd — Level A", hi: "समग्र द्वितीय — स्तर A" },
    level: { en: "Level A", hi: "स्तर A" },
  },
  {
    id: "eng-a-3",
    name: "Bhuvika",
    rank: 3,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Vidya Mandir Public School, Pathankot",
    year: 2025,
    achievement: { en: "Overall 3rd — Level A", hi: "समग्र तृतीय — स्तर A" },
    level: { en: "Level A", hi: "स्तर A" },
  },
  {
    id: "eng-b-1",
    name: "Kasak Thakur",
    rank: 1,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Kundan International School, Chandigarh",
    year: 2025,
    achievement: { en: "Overall 1st — Level B", hi: "समग्र प्रथम — स्तर B" },
    level: { en: "Level B (Class III–IV)", hi: "स्तर B" },
  },
  {
    id: "eng-b-2",
    name: "Mansirat Kaur",
    rank: 2,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Angels World School, Morinda",
    year: 2025,
    achievement: { en: "Overall 2nd — Level B", hi: "समग्र द्वितीय — स्तर B" },
    level: { en: "Level B", hi: "स्तर B" },
  },
  {
    id: "eng-b-3",
    name: "Aishmeen Rehal",
    rank: 3,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Angels World School, Morinda",
    year: 2025,
    achievement: { en: "Overall 3rd — Level B", hi: "समग्र तृतीय — स्तर B" },
    level: { en: "Level B", hi: "स्तर B" },
  },
  {
    id: "eng-c-1",
    name: "Samrat Chauhan",
    rank: 1,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Wisdom World School, Kurukshetra",
    year: 2025,
    achievement: { en: "Overall 1st — Level C", hi: "समग्र प्रथम — स्तर C" },
    level: { en: "Level C (Class V–VI)", hi: "स्तर C" },
  },
  {
    id: "eng-c-2",
    name: "Driti Goel",
    rank: 2,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Wisdom World School, Kurukshetra",
    year: 2025,
    achievement: { en: "Overall 2nd — Level C", hi: "समग्र द्वितीय — स्तर C" },
    level: { en: "Level C", hi: "स्तर C" },
  },
  {
    id: "eng-c-3",
    name: "Ravleen Chopra",
    rank: 3,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Wisdom World School, Kurukshetra",
    year: 2025,
    achievement: { en: "Overall 3rd — Level C", hi: "समग्र तृतीय — स्तर C" },
    level: { en: "Level C", hi: "स्तर C" },
  },
  {
    id: "eng-d-1",
    name: "Kanav Goyal",
    rank: 1,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Wisdom World School, Kurukshetra",
    year: 2025,
    achievement: { en: "Overall 1st — Level D", hi: "समग्र प्रथम — स्तर D" },
    level: { en: "Level D (Class VII–VIII)", hi: "स्तर D" },
  },
  {
    id: "eng-d-2",
    name: "Navya Parti",
    rank: 2,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Wisdom World School, Kurukshetra",
    year: 2025,
    achievement: { en: "Overall 2nd — Level D", hi: "समग्र द्वितीय — स्तर D" },
    level: { en: "Level D", hi: "स्तर D" },
  },
  {
    id: "eng-d-3",
    name: "Ridhi Jangra",
    rank: 3,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Kundan International School, Chandigarh",
    year: 2025,
    achievement: { en: "Overall 3rd — Level D", hi: "समग्र तृतीय — स्तर D" },
    level: { en: "Level D", hi: "स्तर D" },
  },
  {
    id: "eng-e-1",
    name: "Nidhi",
    rank: 1,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Sharda Sarvhitkari School, Chandigarh",
    year: 2025,
    achievement: { en: "Overall 1st — Level E", hi: "समग्र प्रथम — स्तर E" },
    level: { en: "Level E (Class IX–X)", hi: "स्तर E" },
  },
  {
    id: "eng-e-2",
    name: "Gurleen Kaur",
    rank: 2,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Sharda Sarvhitkari School, Chandigarh",
    year: 2025,
    achievement: { en: "Overall 2nd — Level E", hi: "समग्र द्वितीय — स्तर E" },
    level: { en: "Level E", hi: "स्तर E" },
  },
  {
    id: "eng-e-3",
    name: "Avanti Srivastava",
    rank: 3,
    category: "national",
    olympiad: { en: "English", hi: "अंग्रेज़ी" },
    school: "Kundan International School, Chandigarh",
    year: 2025,
    achievement: { en: "Overall 3rd — Level E", hi: "समग्र तृतीय — स्तर E" },
    level: { en: "Level E", hi: "स्तर E" },
  },
];

export const hallOfFameCategories = [
  { id: "national", label: { en: "National Toppers (Overall)", hi: "राष्ट्रीय शीर्ष (समग्र)" } },
  { id: "state", label: { en: "State Toppers", hi: "राज्य शीर्ष" } },
  { id: "school", label: { en: "School-wise winners", hi: "विद्यालय विजेता" } },
  { id: "teacher", label: { en: "Teacher Excellence", hi: "शिक्षक उत्कृष्टता" } },
  { id: "innovation", label: { en: "Innovation Awards", hi: "नवाचार पुरस्कार" } },
  { id: "research", label: { en: "Research Awards", hi: "अनुसंधान पुरस्कार" } },
  { id: "young-scientist", label: { en: "Young Scientist", hi: "युवा वैज्ञानिक" } },
  { id: "young-innovator", label: { en: "Young Innovator", hi: "युवा नवप्रवर्तक" } },
  { id: "young-author", label: { en: "Young Author", hi: "युवा लेखक" } },
  { id: "young-technologist", label: { en: "Young Technologist", hi: "युवा प्रौद्योगिकीविद" } },
  { id: "project", label: { en: "Project Showcase", hi: "परियोजना प्रदर्शनी" } },
] as const;

export function getHallOfFameByCategory(category: string) {
  return hallOfFameRegistry.filter((e) => e.category === category);
}
