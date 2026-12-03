import type { ResourceItem } from "@/content/types";

function ls(en: string, hi: string) {
  return { en, hi };
}

/**
 * Only destinations that exist are listed (Master List E).
 * Placeholder downloads, invented question counts, and sample certificates are not shown as available files.
 * Section order follows Master List E8: Exam week → Syllabus → E-books & mock tests →
 * Practice → Official documents → Schools → Help.
 */
export const resourceRegistry: ResourceItem[] = [
  {
    id: "exam-week",
    title: ls("Exam week — 9, 10 and 11 December 2026", "परीक्षा सप्ताह — 9, 10 और 11 दिसंबर 2026"),
    description: ls("Mathematics on 9 December, English on 10 December and Future Tech on 11 December 2026 — 60 minutes each, at your own school.", "गणित 9 दिसंबर, अंग्रेज़ी 10 दिसंबर और फ्यूचर टेक 11 दिसंबर 2026 — प्रत्येक 60 मिनट, अपने विद्यालय में।"),
    category: "exam-week",
    subject: "All subjects",
    type: "article",
    href: "/olympiads",
  },
  {
    id: "syllabus-english",
    title: ls("English Olympiad syllabus 2026–27 (PDF, 71 KB)", "अंग्रेज़ी ओलंपियाड पाठ्यक्रम 2026–27 (PDF, 71 KB)"),
    description: ls("Official class-wise English syllabus for Classes 3–10.", "कक्षा 3–10 के लिए आधिकारिक कक्षा-वार अंग्रेज़ी पाठ्यक्रम।"),
    category: "syllabus",
    subject: "English",
    type: "pdf",
    href: "/syllabus/TEJAS_English_Olympiad_2026-27_Syllabus.pdf",
  },
  {
    id: "syllabus-maths",
    title: ls("Mathematics Olympiad syllabus 2026–27 (PDF, 68 KB)", "गणित ओलंपियाड पाठ्यक्रम 2026–27 (PDF, 68 KB)"),
    description: ls("Official class-wise Mathematics syllabus for Classes 3–10.", "कक्षा 3–10 के लिए आधिकारिक कक्षा-वार गणित पाठ्यक्रम।"),
    category: "syllabus",
    subject: "Mathematics",
    type: "pdf",
    href: "/syllabus/TEJAS_Mathematics_Olympiad_2026-27_Syllabus.pdf",
  },
  {
    id: "syllabus-ft",
    title: ls("Future Tech Olympiad syllabus 2026–27 (PDF, 64 KB)", "फ्यूचर टेक ओलंपियाड पाठ्यक्रम 2026–27 (PDF, 64 KB)"),
    description: ls("Official Future Tech syllabus for Classes 6–10 (Book 1 and Book 2).", "कक्षा 6–10 के लिए आधिकारिक फ्यूचर टेक पाठ्यक्रम (पुस्तक 1 और 2)।"),
    category: "syllabus",
    subject: "Future Tech",
    type: "pdf",
    href: "/syllabus/TEJAS_Future_Tech_Olympiad_2026-27_Syllabus.pdf",
  },
  {
    id: "ebooks-english",
    title: ls("English e-books — Classes 3–10", "अंग्रेज़ी ई-बुक — कक्षा 3–10"),
    description: ls("Eight English e-books with 5 mock tests each, ₹49 per stream in the student portal.", "आठ अंग्रेज़ी ई-बुक, प्रत्येक के साथ 5 मॉक टेस्ट, छात्र पोर्टल में ₹49 प्रति स्ट्रीम।"),
    category: "books",
    subject: "English",
    type: "book",
    href: "/learn",
  },
  {
    id: "ebooks-maths",
    title: ls("Mathematics e-books — Classes 3–10", "गणित ई-बुक — कक्षा 3–10"),
    description: ls("Eight Mathematics e-books with 5 mock tests each, ₹49 per stream in the student portal.", "आठ गणित ई-बुक, प्रत्येक के साथ 5 मॉक टेस्ट, छात्र पोर्टल में ₹49 प्रति स्ट्रीम।"),
    category: "books",
    subject: "Mathematics",
    type: "book",
    href: "/learn",
  },
  {
    id: "ebooks-ft",
    title: ls("Future Tech e-books — Book 1 & Book 2", "फ्यूचर टेक ई-बुक — पुस्तक 1 और 2"),
    description: ls("Future Tech Book 1 (Classes 6–8) and Book 2 (Classes 9–10) with 5 mock tests each, ₹49 per stream.", "फ्यूचर टेक पुस्तक 1 (कक्षा 6–8) और पुस्तक 2 (कक्षा 9–10), प्रत्येक के साथ 5 मॉक टेस्ट, ₹49 प्रति स्ट्रीम।"),
    category: "books",
    subject: "Future Tech",
    type: "book",
    href: "/learn",
  },
  {
    id: "prac-mock-all",
    title: ls("Mock tests in the student portal", "छात्र पोर्टल में मॉक टेस्ट"),
    description: ls("English, Mathematics and Future Tech — 5 mock tests per e-book, included with the ₹49 e-book.", "अंग्रेज़ी, गणित और फ्यूचर टेक — प्रत्येक ई-बुक के साथ 5 मॉक टेस्ट, ₹49 ई-बुक में शामिल।"),
    category: "practice",
    subject: "All subjects",
    type: "practice",
    href: "/learn",
  },
  {
    id: "dl-brochure",
    title: ls("TEJAS Olympiad 2026–27 brochure (PDF, 0.5 MB)", "TEJAS ओलंपियाड 2026–27 ब्रोशर (PDF, 0.5 MB)"),
    description: ls("The official four-page brochure for TEJAS Olympiad 2026–27.", "TEJAS ओलंपियाड 2026–27 का आधिकारिक चार-पृष्ठ ब्रोशर।"),
    category: "downloads",
    type: "pdf",
    href: "/documents/tejas-olympiad-2026-27-brochure.pdf",
  },
  {
    id: "dl-invitation",
    title: ls("Invitation to schools (PDF, 0.6 MB)", "विद्यालयों को निमंत्रण (PDF, 0.6 MB)"),
    description: ls("The official two-page invitation sent to schools.", "विद्यालयों को भेजा गया आधिकारिक दो-पृष्ठ निमंत्रण।"),
    category: "downloads",
    type: "pdf",
    href: "/documents/tejas-olympiad-2026-27-invitation.pdf",
  },
  {
    id: "dl-report-2025",
    title: ls("1st DHE English Olympiad 2025 — brief report (PDF, 1.2 MB)", "प्रथम DHE English Olympiad 2025 — संक्षिप्त रिपोर्ट (PDF, 1.2 MB)"),
    description: ls("Brief report of the 13–16 October 2025 examination.", "13–16 अक्टूबर 2025 परीक्षा की संक्षिप्त रिपोर्ट।"),
    category: "downloads",
    subject: "English",
    type: "pdf",
    href: "/documents/dhe-english-olympiad-2025-brief-report.pdf",
  },
  {
    id: "school-exam-conduct",
    title: ls("For schools — registration and exam conduct", "विद्यालयों के लिए — पंजीकरण और परीक्षा संचालन"),
    description: ls("Registration status, confirmation pages and exam-day information for participating schools.", "भाग लेने वाले विद्यालयों के लिए पंजीकरण स्थिति, पुष्टि पृष्ठ और परीक्षा-दिवस जानकारी।"),
    category: "school",
    type: "article",
    href: "/schools",
  },
  {
    id: "school-registration",
    title: ls("School registration — TEJAS Olympiad 2026–27", "विद्यालय पंजीकरण — TEJAS ओलंपियाड 2026–27"),
    description: ls("School registration closed at 1:00 PM IST on 1 December 2026. Existing registrations remain valid.", "विद्यालय पंजीकरण 1 दिसंबर 2026 दोपहर 1:00 IST पर बंद हो गया। मौजूदा पंजीकरण वैध हैं।"),
    category: "school",
    type: "article",
    href: "/schools/register",
  },
  {
    id: "parent-faq",
    title: ls("Parent FAQ — TEJAS Olympiad 2026–27", "अभिभावक FAQ"),
    description: ls("Published answers on eligibility, fees, dates, and the 2025 English Olympiad.", "पात्रता, शुल्क, तिथियाँ और 2025 अंग्रेज़ी ओलंपियाड।"),
    category: "parent",
    type: "article",
    href: "/faq",
  },
];

export const resourceCategories = [
  { id: "exam-week", label: ls("Exam week", "परीक्षा सप्ताह"), icon: "school" },
  { id: "syllabus", label: ls("Syllabus", "पाठ्यक्रम"), icon: "book" },
  { id: "books", label: ls("E-books & mock tests", "ई-बुक और मॉक टेस्ट"), icon: "book" },
  { id: "practice", label: ls("Practice", "अभ्यास"), icon: "pen" },
  { id: "downloads", label: ls("Official documents", "आधिकारिक दस्तावेज़"), icon: "download" },
  { id: "school", label: ls("School Resources", "विद्यालय संसाधन"), icon: "school" },
  { id: "parent", label: ls("Parent Guide", "अभिभावक गाइड"), icon: "users" },
  { id: "question-bank", label: ls("Question Bank", "प्रश्न बैंक"), icon: "list" },
  { id: "videos", label: ls("Videos", "वीडियो"), icon: "video" },
  { id: "blogs", label: ls("Blogs", "ब्लॉग"), icon: "file-text" },
  { id: "articles", label: ls("Articles", "लेख"), icon: "newspaper" },
  { id: "teacher", label: ls("Teacher Toolkit", "शिक्षक टूलकिट"), icon: "graduation-cap" },
] as const;

export function getResourcesByCategory(category: string) {
  return resourceRegistry.filter((r) => r.category === category);
}
