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
      en: "Each student is entered for the class recorded by the school. This edition does not publish Levels B–E.",
      hi: "प्रत्येक विद्यार्थी विद्यालय द्वारा दर्ज कक्षा में प्रवेश पाता है। इस संस्करण में स्तर B–E प्रकाशित नहीं हैं।",
    },
  ],
  examPattern: [
    { section: { en: "Classes 3–5", hi: "कक्षा 3–5" }, questions: 40, marks: 40 },
    { section: { en: "Classes 6–10", hi: "कक्षा 6–10" }, questions: 50, marks: 50 },
  ],
  syllabus: [],
  preparationRoadmap: [
    {
      phase: { en: "Concepts (Weeks 1–2)", hi: "अवधारणाएँ (सप्ताह 1–2)" },
      description: {
        en: "Revise the chapters in the TEJAS Mathematics book for your class. Focus on fundamentals before attempting Olympiad-level questions.",
        hi: "अपनी कक्षा की TEJAS गणित पुस्तक के अध्याय दोहराएँ।",
      },
    },
    {
      phase: { en: "Practice (Weeks 3–4)", hi: "अभ्यास (सप्ताह 3–4)" },
      description: {
        en: "Use the free Mathematics sample paper for your class. Classes 3–5 have 40 multiple-choice questions. Classes 6–10 have 50.",
        hi: "अपनी कक्षा का निःशुल्क गणित नमूना प्रश्नपत्र उपयोग करें। कक्षा 3–5 में 40 प्रश्न हैं। कक्षा 6–10 में 50।",
      },
    },
    {
      phase: { en: "Mock Tests (Weeks 5–6)", hi: "मॉक टेस्ट (सप्ताह 5–6)" },
      description: {
        en: "Full-length timed tests with OMR practice. Aim for accuracy first, then speed.",
        hi: "OMR अभ्यास के साथ पूर्ण लंबाई समयबद्ध टेस्ट।",
      },
    },
  ],
  books: [
    {
      title: { en: "TEJAS Mathematics Olympiad workbook", hi: "TEJAS गणित ओलंपियाड कार्यपुस्तिका" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Student portal", hi: "छात्र पोर्टल" },
      description: {
        en: "Use the TEJAS Mathematics material for the student's class. It opens from the student portal after the ₹49 Mathematics payment is verified. This page does not open a file.",
        hi: "विद्यार्थी की कक्षा की TEJAS गणित सामग्री ₹49 के भुगतान के सत्यापन के बाद छात्र पोर्टल में खुलती है।",
      },
    },
  ],
  mockTests: [],
  samplePapers: [],
  previousPapers: [],
  videoLectures: [],
  awards: [
    {
      level: { en: "Class prizes", hi: "कक्षा पुरस्कार" },
      description: {
        en: "The published brochure lists ₹3,100, ₹2,100, ₹1,500, and ten consolation prizes of ₹500 each for overall toppers in each class. The school with the highest student participation is recognised, and its principal receives a Certificate of Appreciation. Outstanding students receive gold, silver, and bronze medals.",
        hi: "प्रकाशित विवरणिका में प्रत्येक कक्षा के समग्र शीर्ष के लिए ₹3,100, ₹2,100, ₹1,500 और ₹500 के दस सांत्वना पुरस्कार हैं।",
      },
    },
    {
      level: { en: "Participants", hi: "प्रतिभागी" },
      description: {
        en: "Every participant receives an e-certificate.",
        hi: "प्रत्येक प्रतिभागी को ई-प्रमाणपत्र मिलता है।",
      },
    },
  ],
  faqs: [
    {
      question: { en: "When is TEJAS Mathematics Olympiad?", hi: "TEJAS गणित ओलंपियाड कब है?" },
      answer: {
        en: "TEJAS Mathematics is on 9 December 2026. Registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026.",
        hi: "TEJAS गणित 9 दिसंबर 2026 को है। पंजीकरण 3 नवंबर 2026 को खुला और 1 दिसंबर 2026 दोपहर 1:00 IST पर बंद हो गया।",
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
      status: "completed",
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
      hint: { en: "Level D — Algebra", hi: "स्तर D — बीजगणित" },
    },
    {
      question: { en: "What is 25% of 480?", hi: "480 का 25% क्या है?" },
      hint: { en: "Level C — Percentages", hi: "स्तर C — प्रतिशत" },
    },
  ],
};
