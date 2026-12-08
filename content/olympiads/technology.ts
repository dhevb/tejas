import type { OlympiadPortalContent } from "@/content/types";

export const technologyOlympiad: OlympiadPortalContent = {
  slug: "technology",
  name: { en: "TEJAS Future Tech", hi: "TEJAS फ्यूचर टेक" },
  tagline: {
    en: "TEJAS Future Tech Olympiad — Classes 6–10",
    hi: "TEJAS फ्यूचर टेक ओलंपियाड — कक्षा 6–10",
  },
  description: {
    en: "TEJAS Future Tech Olympiad is examined offline on 11 December 2026 for Classes 6–10. Book 1 covers IoT foundations and Arduino for the Junior Group and is also part of the Senior Group syllabus. Senior students in Classes 9–10 prepare from both Book 1 (IoT foundations and Arduino) and Book 2 (ESP32 and Raspberry Pi).",
    hi: "TEJAS फ्यूचर टेक ओलंपियाड कक्षा 6–10 के लिए है। परीक्षा 11 दिसंबर 2026 को है।",
  },
  whySubject: {
    en: "Technology-enabled education is part of the work of the Department of Holistic Education. TEJAS Future Tech Olympiad is the current stream for Classes 6–10.",
    hi: "TEJAS फ्यूचर टेक ओलंपियाड कक्षा 6–10 के लिए है। आयोजक समग्र शिक्षा विभाग है।",
  },
  status: "active",
  icon: "cpu",
  color: "#8A5A10",
  grades: {
    en: "Classes 6–10",
    hi: "कक्षा 6–10",
  },
  duration: { en: "Reading 10 min + Answering 50 min (60 min total)", hi: "पठन 10 मिनट + उत्तर 50 मिनट (कुल 60 मिनट)" },
  questions: 50,
  registrationOpen: true,
  eligibility: [
    {
      en: "Students in Classes 6–10 in recognised schools",
      hi: "मान्यता प्राप्त विद्यालयों में कक्षा 6–10 के छात्र",
    },
    {
      en: "School registration on the TEJAS Olympiad website, organised by the Department of Holistic Education (DHE)",
      hi: "TEJAS ओलंपियाड वेबसाइट पर विद्यालय पंजीकरण। आयोजक समग्र शिक्षा विभाग (DHE) है।",
    },
    {
      en: "No prior coding experience is required",
      hi: "पहले से coding अनुभव आवश्यक नहीं",
    },
  ],
  examPattern: [
    { section: { en: "Future Tech — Junior (Classes 6–8)", hi: "फ्यूचर टेक — जूनियर (कक्षा 6–8)" }, questions: 40, marks: 40 },
    { section: { en: "Future Tech — Senior (Classes 9–10)", hi: "फ्यूचर टेक — सीनियर (कक्षा 9–10)" }, questions: 50, marks: 50 },
  ],
  syllabus: [],
  preparationRoadmap: [
    {
      phase: { en: "Digital Basics (Weeks 1–2)", hi: "डिजिटल मूल (सप्ताह 1–2)" },
      description: {
        en: "Classes 6–8 prepare from Book 1: Understanding IoT, the main components of an IoT system, and IoT with Arduino.",
        hi: "कक्षा 6–8 पुस्तक 1 से तैयारी करें: IoT, उसके मुख्य भाग, और Arduino।",
      },
    },
    {
      phase: { en: "Logic & Innovation (Weeks 3–4)", hi: "तर्क एवं नवाचार (सप्ताह 3–4)" },
      description: {
        en: "Classes 9–10 prepare from both books. Revise Book 1 foundations (Understanding IoT, system components, and IoT with Arduino), then Book 2 (IoT with ESP32 and IoT with Raspberry Pi).",
        hi: "कक्षा 9–10 पुस्तक 1 (IoT की मूल बातें और Arduino) तथा पुस्तक 2 (ESP32 और Raspberry Pi) दोनों से तैयारी करें।",
      },
    },
    {
      phase: { en: "Mock Tests (Weeks 5–6)", hi: "मॉक टेस्ट (सप्ताह 5–6)" },
      description: {
        en: "Published Future Tech mock tests open from the student portal after payment is verified. This page does not start a test.",
        hi: "प्रकाशित फ्यूचर टेक मॉक टेस्ट छात्र पोर्टल में भुगतान सत्यापन के बाद खुलते हैं।",
      },
    },
  ],
  books: [
    {
      title: { en: "TEJAS Future Tech e-books", hi: "TEJAS फ्यूचर टेक ई-पुस्तक" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Student portal", hi: "छात्र पोर्टल" },
      description: {
        en: "Book 1 covers IoT foundations and Arduino. The Senior Group (Classes 9–10) uses both Book 1 and Book 2; Book 2 covers ESP32 and Raspberry Pi. Both syllabus books are available through the student portal under the existing Future Tech stream entitlement. This page does not open a file.",
        hi: "जूनियर समूह पुस्तक 1 से और सीनियर समूह (कक्षा IX–X) पुस्तक 1 तथा पुस्तक 2 दोनों से तैयारी करता है। दोनों पुस्तकें मौजूदा Future Tech स्ट्रीम अधिकार के अंतर्गत छात्र पोर्टल में उपलब्ध हैं।",
      },
    },
  ],
  mockTests: [],
  samplePapers: [],
  previousPapers: [],
  videoLectures: [],
  awards: [
    {
      level: { en: "National Top Achievers", hi: "राष्ट्रीय शीर्ष achievers" },
      description: {
        en: "₹3,100, ₹2,100, ₹1,500, and ten consolation prizes of ₹500 each for overall toppers in each class. The school with the highest student participation is recognised, and its principal receives a Certificate of Appreciation. Gold, silver, and bronze medals for outstanding students.",
        hi: "TEJAS राष्ट्रीय सम्मान में पदक और प्रमाणपत्र",
      },
    },
    {
      level: { en: "Innovation Recognition", hi: "नवाचार मान्यता" },
      description: {
        en: "Special recognition for outstanding tech aptitude at school level",
        hi: "विद्यालय स्तर पर उत्कृष्ट tech aptitude के लिए विशेष मान्यता",
      },
    },
    {
      level: { en: "All Participants", hi: "सभी प्रतिभागी" },
      description: {
        en: "Digital participation certificate",
        hi: "डिजिटल सहभागिता प्रमाणपत्र",
      },
    },
  ],
  faqs: [
    {
      question: { en: "Do I need to know coding?", hi: "क्या coding आना चाहिए?" },
      answer: {
        en: "No prior coding is required. Classes 6–8 use Book 1. Classes 9–10 use both Book 1 and Book 2.",
        hi: "निचले स्तरों के लिए prior coding आवश्यक नहीं।",
      },
    },
    {
      question: { en: "When is TEJAS Future Tech Olympiad?", hi: "TEJAS फ्यूचर टेक ओलंपियाड कब है?" },
      answer: {
        en: "TEJAS Future Tech is on 11 December 2026. Registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026.",
        hi: "TEJAS फ्यूचर टेक 11 दिसंबर 2026 को है। पंजीकरण 3 नवंबर 2026 को खुला और 1 दिसंबर 2026 दोपहर 1:00 IST पर बंद हो गया।",
      },
    },
  ],
  teacherGuide: [
    {
      title: { en: "Integrating Tech in Classroom", hi: "कक्षा में Tech एकीकरण" },
      points: [
        { en: "Use computer lab sessions for Olympiad-style MCQ practice", hi: "कंप्यूटर लैब में MCQ अभ्यास" },
        { en: "Discuss cyber safety and digital ethics regularly", hi: "साइबर सुरक्षा और डिजिटल नैतिकता पर चर्चा" },
      ],
    },
  ],
  parentGuide: [
    {
      title: { en: "Safe Technology Use", hi: "सुरक्षित प्रौद्योगिकी उपयोग" },
      points: [
        { en: "Supervise internet usage and teach privacy basics", hi: "इंटरनेट उपयोग की देखरेख" },
        { en: "Encourage curiosity about how technology works", hi: "प्रौद्योगिकी कैसे काम करती है — जिज्ञासा" },
      ],
    },
  ],
  schoolGuide: [
    {
      title: { en: "Infrastructure Requirements", hi: "अवसंरचना आवश्यकताएँ" },
      points: [
        { en: "Exam conducted via OMR — no computer lab required for exam day", hi: "OMR द्वारा परीक्षा — exam day पर computer lab आवश्यक नहीं" },
        { en: "Optional computer lab for preparation sessions", hi: "तैयारी के लिए वैकल्पिक computer lab" },
      ],
    },
  ],
  calendar: [
    {
      label: { en: "TEJAS Future Tech — registration opens", hi: "पंजीकरण प्रारंभ" },
      date: "2026-11-03",
      status: "completed",
    },
    {
      label: { en: "TEJAS Future Tech Olympiad — examination", hi: "परीक्षा" },
      date: "2026-12-11",
      status: "upcoming",
    },
  ],
  hallOfFameHighlights: [],
  skillsDeveloped: [
    { en: "Digital literacy and safe internet practices", hi: "डिजिटल साक्षरता" },
    { en: "Computational thinking and algorithmic logic", hi: "Computational thinking" },
    { en: "IoT foundations and Arduino (Book 1) for Classes 6–8 and 9–10; ESP32 and Raspberry Pi (Book 2) for Classes 9–10", hi: "कक्षा 6–8 के लिए Arduino; कक्षा 9–10 के लिए Book 1 की IoT/Arduino नींव और Book 2 के ESP32 तथा Raspberry Pi" },
  ],
  learningOutcomes: [
    { en: "Responsible technology use and digital citizenship", hi: "जिम्मेदार technology उपयोग" },
    { en: "Foundation for coding, innovation, and STEM careers", hi: "coding और STEM careers की नींव" },
  ],
  careerPathways: [
    { en: "Software engineering and AI/ML", hi: "Software engineering और AI/ML" },
    { en: "Cybersecurity and network administration", hi: "Cybersecurity" },
    { en: "Product design, EdTech, and startups", hi: "Product design, EdTech और startups" },
  ],
  sampleQuestions: [
    {
      question: { en: "What does IoT stand for?", hi: "IoT का पूरा नाम क्या है?" },
      hint: { en: "Classes 6–8 sample paper, question 1", hi: "कक्षा 6–8 नमूना प्रश्नपत्र, प्रश्न 1" },
    },
    {
      question: { en: "The Classes 9–10 sample paper opens with a question about Bluetooth Low Energy and Wi-Fi on a fitness band.", hi: "कक्षा 9–10 का नमूना प्रश्नपत्र फिटनेस बैंड पर Bluetooth Low Energy और Wi-Fi से शुरू होता है।" },
      hint: { en: "Classes 9–10 sample paper, page 1", hi: "कक्षा 9–10 नमूना प्रश्नपत्र, पृष्ठ 1" },
    },
  ],
};
