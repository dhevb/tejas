import type { OlympiadPortalContent } from "@/content/types";
import { currentCycle, REGISTRATION_CLOSES_ON } from "@/content/current-cycle";

export const mathematicsOlympiad: OlympiadPortalContent = {
  slug: "mathematics",
  name: { en: "TEJAS Mathematics", hi: "TEJAS गणित" },
  tagline: {
    en: "TEJAS Mathematics Olympiad — Classes 3–10",
    hi: "TEJAS गणित ओलंपियाड — कक्षा 3–10",
  },
  description: {
    en: "TEJAS Mathematics Olympiad is examined on 9 December 2026 for Classes 3–10. It strengthens conceptual clarity, analytical thinking, and problem-solving.",
    hi: "TEJAS गणित ओलंपियाड कक्षा 3–10 के लिए है। परीक्षा 9 दिसंबर 2026 को है।",
  },
  whySubject: {
    en: "Mathematics is the language of science and innovation. From Srinivasa Ramanujan to modern data science, mathematical thinking drives Bharat's knowledge economy. TEJAS Mathematics Olympiad is the current stream for Classes 3–10.",
    hi: "गणित विज्ञान और नवाचार की भाषा है। TEJAS गणित ओलंपियाड कक्षा 3–10 के लिए है।",
  },
  status: "active",
  icon: "calculator",
  color: "#1A2B5D",
  grades: currentCycle.grades,
  duration: { en: "60 minutes", hi: "60 मिनट" },
  questions: 50,
  registrationOpen: true,
  eligibility: [
    {
      en: "Students in Classes 3–10 enrolled in recognised schools",
      hi: "मान्यता प्राप्त विद्यालयों में कक्षा 3–10 के छात्र",
    },
    {
      en: "School registration on the TEJAS Olympiad website, organised by the Department of Holistic Education (DHE)",
      hi: "TEJAS ओलंपियाड वेबसाइट पर विद्यालय पंजीकरण। आयोजक समग्र शिक्षा विभाग (DHE) है।",
    },
    {
      en: "Class range: Classes 3–10",
      hi: "कक्षा सीमा: कक्षा 3–10",
    },
  ],
  examPattern: [
    {
      section: { en: "Number Systems & Arithmetic", hi: "संख्या प्रणाली एवं अंकगणित" },
      questions: 15,
      marks: 15,
    },
    {
      section: { en: "Algebra & Patterns", hi: "बीजगणित एवं पैटर्न" },
      questions: 12,
      marks: 12,
    },
    {
      section: { en: "Geometry & Mensuration", hi: "ज्यामिति एवं मापन" },
      questions: 10,
      marks: 10,
    },
    {
      section: { en: "Logical Reasoning & Data", hi: "तार्किक तर्क एवं डेटा" },
      questions: 8,
      marks: 8,
    },
    {
      section: { en: "Higher-Order Problem Solving", hi: "उच्च स्तरीय समस्या समाधान" },
      questions: 5,
      marks: 5,
    },
  ],
  syllabus: [],
  preparationRoadmap: [
    {
      phase: { en: "Concepts (Weeks 1–2)", hi: "अवधारणाएँ (सप्ताह 1–2)" },
      description: {
        en: "Revise NCERT chapters for your grade. Focus on fundamentals before attempting Olympiad-level questions.",
        hi: "अपनी कक्षा के NCERT अध्यायों की समीक्षा।",
      },
    },
    {
      phase: { en: "Practice (Weeks 3–4)", hi: "अभ्यास (सप्ताह 3–4)" },
      description: {
        en: "Revise the school mathematics course and the class e-book. Practise the chapters listed in the official syllabus.",
        hi: "विद्यालय का गणित पाठ्यक्रम और कक्षा की ई-पुस्तक दोहराएँ। आधिकारिक पाठ्यक्रम में दिए अध्यायों का अभ्यास करें।",
      },
    },
    {
      phase: { en: "Mock Tests (Weeks 5–6)", hi: "मॉक टेस्ट (सप्ताह 5–6)" },
      description: {
        en: "Five mock tests come with each Mathematics e-book. They open from the student portal after payment is verified and the test is published. Aim for accuracy first, then speed.",
        hi: "प्रत्येक गणित ई-पुस्तक के साथ पाँच मॉक टेस्ट हैं। वे भुगतान सत्यापन और प्रकाशन के बाद छात्र पोर्टल में खुलते हैं।",
      },
    },
  ],
  books: [
    {
      title: { en: "TEJAS Mathematics e-books (Classes 3–10)", hi: "TEJAS गणित ई-पुस्तकें (कक्षा 3–10)" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Student portal", hi: "छात्र पोर्टल" },
      description: {
        en: "One e-book per class, each with five mock tests. They open from the student portal after payment is verified and the book is published.",
        hi: "प्रत्येक कक्षा की एक ई-पुस्तक, पाँच मॉक टेस्ट सहित। भुगतान सत्यापन और प्रकाशन के बाद छात्र पोर्टल में खुलती है।",
      },
    },
    {
      title: { en: "NCERT Mathematics — Grade-wise Revision", hi: "NCERT गणित — कक्षावार संशोधन" },
      author: { en: "NCERT", hi: "NCERT" },
      publisher: { en: "NCERT", hi: "NCERT" },
    },
  ],
  mockTests: [],
  samplePapers: [],
  previousPapers: [],
  videoLectures: [],
  awards: [
    {
      level: { en: "Overall Toppers (Each Class)", hi: "समग्र शीर्ष (प्रत्येक कक्षा)" },
      description: {
        en: "₹3,100, ₹2,100, ₹1,500, and ten consolation prizes of ₹500 each for overall toppers in each class. The school with the highest student participation is recognised, and its principal receives a Certificate of Appreciation. Gold, silver, and bronze medals for outstanding students.",
        hi: "पदक, प्रमाणपत्र और TEJAS राष्ट्रीय सम्मान",
      },
    },
    {
      level: { en: "School & State Recognition", hi: "विद्यालय एवं राज्य मान्यता" },
      description: {
        en: "School-wise and state-wise toppers honoured with certificates",
        hi: "विद्यालयवार और राज्यवार शीर्ष achievers",
      },
    },
    {
      level: { en: "All Participants", hi: "सभी प्रतिभागी" },
      description: {
        en: "Digital participation certificate with QR verification",
        hi: "QR सत्यापन के साथ डिजिटल प्रमाणपत्र",
      },
    },
  ],
  faqs: [
    {
      question: { en: "When is TEJAS Mathematics Olympiad?", hi: "TEJAS गणित ओलंपियाड कब है?" },
      answer: {
        en: "TEJAS Mathematics is on 9 December 2026. Schools register from 3 November 2026 to 30 November 2026.",
        hi: "TEJAS गणित 9 दिसंबर 2026 को है। पंजीकरण 3–30 नवंबर 2026।",
      },
    },
    {
      question: { en: "Which classes can participate?", hi: "कौन सी कक्षाएँ भाग ले सकती हैं?" },
      answer: {
        en: "Classes 3–10.",
        hi: "कक्षा 3–10।",
      },
    },
  ],
  teacherGuide: [
    {
      title: { en: "Classroom Preparation", hi: "कक्षा तैयारी" },
      points: [
        { en: "Integrate 5 Olympiad-style questions weekly in maths class", hi: "साप्ताहिक 5 ओलंपियाड-शैली प्रश्न" },
        { en: "Use peer learning groups for problem-solving", hi: "समस्या समाधान के लिए सहपाठी समूह" },
        { en: "Track student progress with diagnostic tests", hi: "नैदानिक टेस्ट से प्रगति ट्रैक करें" },
      ],
    },
  ],
  parentGuide: [
    {
      title: { en: "Home Support", hi: "घर पर समर्थन" },
      points: [
        { en: "Encourage puzzle-solving and mental maths daily", hi: "दैनिक पहेली और मानसिक गणित" },
        { en: "Avoid exam pressure — focus on conceptual understanding", hi: "अवधारणात्मक समझ पर ध्यान" },
      ],
    },
  ],
  schoolGuide: [
    {
      title: { en: "School Registration", hi: "विद्यालय पंजीकरण" },
      points: [
        { en: "Register the school on the TEJAS Olympiad website", hi: "TEJAS ओलंपियाड वेबसाइट पर विद्यालय पंजीकरण करें" },
        { en: "Nominate students by grade level (B–E)", hi: "कक्षा स्तर (B–E) के अनुसार छात्र नामांकित करें" },
      ],
    },
  ],
  calendar: [
    {
      label: { en: "TEJAS Mathematics — registration opens", hi: "पंजीकरण प्रारंभ" },
      date: "2026-11-03",
      status: "upcoming",
    },
    {
      label: { en: "TEJAS Mathematics — registration closes", hi: "पंजीकरण समाप्ति" },
      date: REGISTRATION_CLOSES_ON,
      status: "upcoming",
    },
    {
      label: { en: "TEJAS Mathematics Olympiad — examination", hi: "परीक्षा" },
      date: "2026-12-09",
      status: "upcoming",
    },
  ],
  hallOfFameHighlights: [],
  skillsDeveloped: [
    { en: "Logical reasoning and pattern recognition", hi: "तार्किक तर्क और pattern recognition" },
    { en: "Numerical aptitude and mental maths", hi: "संख्यात्मक अभिरुचि" },
    { en: "Problem decomposition and solution strategies", hi: "समस्या विघटन" },
  ],
  learningOutcomes: [
    { en: "Conceptual clarity beyond rote formulas", hi: "रटант से परे अवधारणात्मक स्पष्टता" },
    { en: "Higher-order thinking for Olympiad-level questions", hi: "Olympiad-स्तरीय उच्च सोच" },
  ],
  careerPathways: [
    { en: "Engineering, architecture, and data science", hi: "इंजीनियरिंग, architecture और data science" },
    { en: "Actuarial science, finance, and economics", hi: "Actuarial science, finance और economics" },
    { en: "Pure mathematics, research, and teaching", hi: "शुद्ध गणित, अनुसंधान और शिक्षण" },
  ],
  sampleQuestions: [
    {
      question: { en: "If 3x + 7 = 22, find x.", hi: "3x + 7 = 22 में x ज्ञात करें" },
      hint: { en: "Algebra", hi: "बीजगणित" },
    },
    {
      question: { en: "What is 25% of 480?", hi: "480 का 25% क्या है?" },
      hint: { en: "Percentages", hi: "प्रतिशत" },
    },
  ],
};
