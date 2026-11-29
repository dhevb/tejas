import type { ResourceItem } from "@/content/types";

function ls(en: string, hi: string) {
  return { en, hi };
}

/**
 * Only destinations that exist are listed. Each of the three 2026–27 streams
 * (English, Mathematics, Future Tech) has the same set of entries.
 */
export const resourceRegistry: ResourceItem[] = [
  {
    id: "book-english",
    title: ls("TEJAS English e-books — Classes 3–10", "TEJAS अंग्रेज़ी ई-पुस्तकें — कक्षा 3–10"),
    description: ls("One e-book per class with five mock tests. Opens from the student portal after the ₹49 payment is verified and the book is published.", "प्रत्येक कक्षा की ई-पुस्तक और पाँच मॉक टेस्ट। ₹49 भुगतान सत्यापन और प्रकाशन के बाद छात्र पोर्टल में खुलती है।"),
    category: "books",
    subject: "English",
    type: "book",
    href: "/learn",
  },
  {
    id: "book-mathematics",
    title: ls("TEJAS Mathematics e-books — Classes 3–10", "TEJAS गणित ई-पुस्तकें — कक्षा 3–10"),
    description: ls("One e-book per class with five mock tests. Opens from the student portal after the ₹49 payment is verified and the book is published.", "प्रत्येक कक्षा की ई-पुस्तक और पाँच मॉक टेस्ट। ₹49 भुगतान सत्यापन और प्रकाशन के बाद छात्र पोर्टल में खुलती है।"),
    category: "books",
    subject: "Mathematics",
    type: "book",
    href: "/learn",
  },
  {
    id: "book-future-tech",
    title: ls("TEJAS Future Tech IoT books — Book 1 (Classes 6–8), Book 2 (Classes 9–10)", "TEJAS फ्यूचर टेक IoT पुस्तकें — पुस्तक 1 (कक्षा 6–8), पुस्तक 2 (कक्षा 9–10)"),
    description: ls("Book 1: Understanding IoT and IoT with Arduino. Book 2: IoT with ESP32 and IoT with Raspberry Pi. Each includes five mock tests in the student portal.", "पुस्तक 1: IoT को समझना और Arduino के साथ IoT। पुस्तक 2: ESP32 और Raspberry Pi के साथ IoT। प्रत्येक में पाँच मॉक टेस्ट।"),
    category: "books",
    subject: "Future Tech",
    type: "book",
    href: "/learn",
  },
  {
    id: "prac-mock-english",
    title: ls("English mock tests in the student portal", "छात्र पोर्टल में अंग्रेज़ी मॉक टेस्ट"),
    description: ls("Five mock tests per e-book open after payment is verified and the test is published. This link does not start a test.", "प्रत्येक ई-पुस्तक के पाँच मॉक टेस्ट भुगतान सत्यापन और प्रकाशन के बाद खुलते हैं।"),
    category: "practice",
    subject: "English",
    type: "practice",
    href: "/prepare/mock-tests",
  },
  {
    id: "prac-mock-mathematics",
    title: ls("Mathematics mock tests in the student portal", "छात्र पोर्टल में गणित मॉक टेस्ट"),
    description: ls("Five mock tests per e-book open after payment is verified and the test is published. This link does not start a test.", "प्रत्येक ई-पुस्तक के पाँच मॉक टेस्ट भुगतान सत्यापन और प्रकाशन के बाद खुलते हैं।"),
    category: "practice",
    subject: "Mathematics",
    type: "practice",
    href: "/prepare/mock-tests",
  },
  {
    id: "prac-mock-future-tech",
    title: ls("Future Tech mock tests in the student portal", "छात्र पोर्टल में फ्यूचर टेक मॉक टेस्ट"),
    description: ls("Five mock tests per e-book open after payment is verified and the test is published. This link does not start a test.", "प्रत्येक ई-पुस्तक के पाँच मॉक टेस्ट भुगतान सत्यापन और प्रकाशन के बाद खुलते हैं।"),
    category: "practice",
    subject: "Future Tech",
    type: "practice",
    href: "/prepare/mock-tests",
  },
  {
    id: "parent-faq",
    title: ls("Parent FAQ — TEJAS Olympiad 2026–27", "अभिभावक FAQ"),
    description: ls("Published answers on eligibility, fees, dates, and the 2025 English Olympiad.", "पात्रता, शुल्क, तिथियाँ और 2025 अंग्रेज़ी ओलंपियाड।"),
    category: "parent",
    type: "article",
    href: "/faq",
  },
  {
    id: "sch-reg-guide",
    title: ls("School registration — TEJAS Olympiad 2026–27", "विद्यालय पंजीकरण"),
    description: ls("Register the school and upload the student sheet. Late registration remains open through the published form.", "विद्यालय पंजीकरण और छात्र सूची। विलंब से पंजीकरण प्रकाशित फ़ॉर्म से खुला रहता है।"),
    category: "school",
    type: "article",
    href: "/schools/register",
  },
  {
    id: "dl-syllabus-english",
    title: ls("English syllabus 2026–27", "अंग्रेज़ी पाठ्यक्रम 2026–27"),
    description: ls("Source: DHE official syllabus 2026–27. Classes 3–10, class by class.", "स्रोत: DHE आधिकारिक पाठ्यक्रम 2026–27। कक्षा 3–10।"),
    category: "downloads",
    subject: "English",
    type: "pdf",
    href: "/syllabus/english",
  },
  {
    id: "dl-syllabus-mathematics",
    title: ls("Mathematics syllabus 2026–27", "गणित पाठ्यक्रम 2026–27"),
    description: ls("Source: DHE official syllabus 2026–27. Classes 3–10, class by class.", "स्रोत: DHE आधिकारिक पाठ्यक्रम 2026–27। कक्षा 3–10।"),
    category: "downloads",
    subject: "Mathematics",
    type: "pdf",
    href: "/syllabus/mathematics",
  },
  {
    id: "dl-syllabus-future-tech",
    title: ls("Future Tech syllabus 2026–27", "फ्यूचर टेक पाठ्यक्रम 2026–27"),
    description: ls("Source: DHE official syllabus 2026–27. Classes 6–10, based on the two IoT books.", "स्रोत: DHE आधिकारिक पाठ्यक्रम 2026–27। कक्षा 6–10, दो IoT पुस्तकों पर आधारित।"),
    category: "downloads",
    subject: "Future Tech",
    type: "pdf",
    href: "/syllabus/technology",
  },
  {
    id: "dl-official-docs",
    title: ls("Official TEJAS documents", "आधिकारिक TEJAS दस्तावेज़"),
    description: ls("Brochure, invitation, and the 2025 English Olympiad brief report.", "ब्रोशर, निमंत्रण पत्र और 2025 अंग्रेज़ी ओलंपियाड संक्षिप्त रिपोर्ट।"),
    category: "downloads",
    type: "article",
    href: "/documents",
  },
  {
    id: "dl-eng-2025",
    title: ls("1st DHE English Olympiad — edition archive", "प्रथम DHE English Olympiad संग्रह"),
    description: ls("Historical names from the 13–16 October 2025 examination. The brief-report PDF is available under Official documents.", "13–16 अक्टूबर 2025 के ऐतिहासिक नाम। संक्षिप्त रिपोर्ट आधिकारिक दस्तावेज़ों में उपलब्ध है।"),
    category: "downloads",
    subject: "English",
    type: "article",
    href: "/documents",
  },
];

export const resourceCategories = [
  { id: "books", label: ls("E-books", "ई-पुस्तकें"), icon: "book" },
  { id: "practice", label: ls("Mock tests", "मॉक टेस्ट"), icon: "pen" },
  { id: "parent", label: ls("Parent Guide", "अभिभावक गाइड"), icon: "users" },
  { id: "school", label: ls("School Resources", "विद्यालय संसाधन"), icon: "school" },
  { id: "downloads", label: ls("Syllabus and documents", "पाठ्यक्रम और दस्तावेज़"), icon: "download" },
] as const;

export function getResourcesByCategory(category: string) {
  return resourceRegistry.filter((r) => r.category === category);
}
