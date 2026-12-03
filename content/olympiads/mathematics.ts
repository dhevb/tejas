import type { OlympiadPortalContent } from "@/content/types";
import { currentCycle } from "@/content/current-cycle";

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
  duration: { en: "Reading 10 min + Answering 50 min (60 min total)", hi: "पठन 10 मिनट + उत्तर 50 मिनट (कुल 60 मिनट)" },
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
      en: "Classes 3–10, separate paper per class",
      hi: "कक्षा 3–10, प्रत्येक कक्षा के लिए अलग प्रश्नपत्र",
    },
  ],
  examPattern: [
    { section: { en: "Classes 3–5", hi: "कक्षा 3–5" }, questions: 40, marks: 40 },
    { section: { en: "Classes 6–10", hi: "कक्षा 6–10" }, questions: 50, marks: 50 },
  ],
  syllabus: [],
  preparationRoadmap: [
    {
      phase: { en: "Last 7 days — Revise", hi: "अंतिम 7 दिन — दोहराएँ" },
      description: {
        en: "Revise the syllabus chapters for your class from the TEJAS Mathematics e-book.",
        hi: "TEJAS गणित ई-बुक से अपनी कक्षा के पाठ्यक्रम अध्याय दोहराएँ।",
      },
    },
    {
      phase: { en: "Last 7 days — Mock tests", hi: "अंतिम 7 दिन — मॉक टेस्ट" },
      description: {
        en: "Take the 5 mock tests in the student portal, one at a time, and review every mistake before the next.",
        hi: "छात्र पोर्टल में 5 मॉक टेस्ट एक-एक करके दें और हर गलती की समीक्षा करें।",
      },
    },
    {
      phase: { en: "Last 7 days — OMR practice", hi: "अंतिम 7 दिन — OMR अभ्यास" },
      description: {
        en: "Practise filling an OMR sheet within the 60-minute limit. Aim for accuracy first, then speed.",
        hi: "60 मिनट की सीमा में OMR शीट भरने का अभ्यास करें। पहले सटीकता, फिर गति।",
      },
    },
  ],
  books: [
    {
      title: { en: "TEJAS Mathematics e-book, Classes 3–10", hi: "TEJAS गणित ई-बुक, कक्षा 3–10" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Student portal — ₹49 with 5 mock tests", hi: "छात्र पोर्टल — 5 मॉक टेस्ट सहित ₹49" },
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
      level: { en: "Class Toppers (all participating schools)", hi: "कक्षा टॉपर (सभी भागीदार विद्यालय)" },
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
        en: "Digital participation certificate",
        hi: "डिजिटल भागीदारी प्रमाणपत्र",
      },
    },
  ],
  faqs: [
    {
      question: { en: "When is TEJAS Mathematics Olympiad?", hi: "TEJAS गणित ओलंपियाड कब है?" },
      answer: {
        en: "TEJAS Mathematics is on 9 December 2026. Registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026.",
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
      hint: { en: "Classes 7–8 — Algebra", hi: "कक्षा 7–8 — बीजगणित" },
    },
    {
      question: { en: "What is 25% of 480?", hi: "480 का 25% क्या है?" },
      hint: { en: "Classes 5–6 — Percentages", hi: "कक्षा 5–6 — प्रतिशत" },
    },
  ],
};
