import type { OlympiadPortalContent } from "@/content/types";

export const technologyOlympiad: OlympiadPortalContent = {
  slug: "technology",
  name: { en: "TEJAS Future Tech", hi: "TEJAS फ्यूचर टेक" },
  tagline: {
    en: "TEJAS Future Tech Olympiad — Classes 6–10",
    hi: "TEJAS फ्यूचर टेक ओलंपियाड — कक्षा 6–10",
  },
  description: {
    en: "TEJAS Future Tech Olympiad is examined offline on 11 December 2026 for Classes 6–10. Book 1 (Classes 6–8) covers IoT and Arduino; Book 2 (Classes 9–10) covers ESP32 and Raspberry Pi.",
    hi: "TEJAS फ्यूचर टेक ओलंपियाड कक्षा 6–10 के लिए है। परीक्षा 11 दिसंबर 2026 को है। पुस्तक 1 (कक्षा 6–8) IoT और Arduino; पुस्तक 2 (कक्षा 9–10) ESP32 और Raspberry Pi।",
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
      phase: { en: "Book 1 — IoT & Arduino (Classes 6–8)", hi: "पुस्तक 1 — IoT और Arduino (कक्षा 6–8)" },
      description: {
        en: "Study sensors, actuators and simple Arduino circuits from Book 1 in the student portal.",
        hi: "छात्र पोर्टल में पुस्तक 1 से sensor, actuator और सरल Arduino circuit पढ़ें।",
      },
    },
    {
      phase: { en: "Book 2 — ESP32 & Raspberry Pi (Classes 9–10)", hi: "पुस्तक 2 — ESP32 और Raspberry Pi (कक्षा 9–10)" },
      description: {
        en: "Study connected projects with ESP32 and Raspberry Pi from Book 2 in the student portal.",
        hi: "छात्र पोर्टल में पुस्तक 2 से ESP32 और Raspberry Pi के connected project पढ़ें।",
      },
    },
    {
      phase: { en: "Mock Tests (5 per book)", hi: "मॉक टेस्ट (प्रति पुस्तक 5)" },
      description: {
        en: "Take the 5 mock tests for your book in the student portal and review every mistake.",
        hi: "छात्र पोर्टल में अपनी पुस्तक के 5 मॉक टेस्ट दें और हर गलती की समीक्षा करें।",
      },
    },
  ],
  books: [
    {
      title: { en: "TEJAS Future Tech e-books", hi: "TEJAS फ्यूचर टेक ई-पुस्तक" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Student portal — ₹49 with 5 mock tests", hi: "छात्र पोर्टल — 5 मॉक टेस्ट सहित ₹49" },
      description: {
        en: "Book 1 (IoT + Arduino) is for Classes 6–8 and Book 2 (ESP32 + Raspberry Pi) is for Classes 9–10. They open from the student portal after the ₹49 payment is verified.",
        hi: "पुस्तक 1 (IoT + Arduino) कक्षा 6–8 और पुस्तक 2 (ESP32 + Raspberry Pi) कक्षा 9–10 के लिए है। ₹49 भुगतान सत्यापन के बाद छात्र पोर्टल से खुलती हैं।",
      },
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
        hi: "पदक, प्रमाणपत्र और मान्यता",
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
        en: "No prior coding is needed; students should be able to read the simple Arduino code in the book.",
        hi: "पहले से coding आवश्यक नहीं; छात्रों को पुस्तक का सरल Arduino code पढ़ना आना चाहिए।",
      },
    },
    {
      question: { en: "When is TEJAS Future Tech Olympiad?", hi: "TEJAS फ्यूचर टेक ओलंपियाड कब है?" },
      answer: {
        en: "TEJAS Future Tech is on 11 December 2026. Registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026.",
        hi: "TEJAS फ्यूचर टेक 11 दिसंबर 2026 को है। पंजीकरण 3–30 नवंबर 2026।",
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
        { en: "Schools receive the question papers and OMR sheets and conduct the exam on campus", hi: "विद्यालय प्रश्नपत्र और OMR शीट प्राप्त करके परिसर में परीक्षा आयोजित करते हैं" },
        { en: "Optional computer lab for preparation sessions", hi: "तैयारी के लिए वैकल्पिक computer lab" },
      ],
    },
  ],
  calendar: [
    {
      label: { en: "TEJAS Future Tech — registration opens", hi: "पंजीकरण प्रारंभ" },
      date: "2026-11-03",
      status: "upcoming",
    },
    {
      label: { en: "TEJAS Future Tech Olympiad — examination", hi: "परीक्षा" },
      date: "2026-12-11",
      status: "upcoming",
    },
  ],
  hallOfFameHighlights: [],
  skillsDeveloped: [
    { en: "IoT concepts — sensors, actuators and connected devices (Book 1)", hi: "IoT अवधारणाएँ — sensor, actuator और connected device (पुस्तक 1)" },
    { en: "Reading simple Arduino and ESP32 code (Books 1–2)", hi: "सरल Arduino और ESP32 code पढ़ना (पुस्तक 1–2)" },
    { en: "Digital safety and responsible technology use", hi: "डिजिटल सुरक्षा और जिम्मेदार प्रौद्योगिकी उपयोग" },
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
      question: {
        en: "Which of these is an example of an IoT system? (a) A table fan that is switched on with its regulator (b) A battery torch that glows when its button is pressed (c) A smart water meter in a Pune housing society that sends daily water use to the residents' mobile app (d) A pressure cooker that whistles when the steam builds up",
        hi: "इनमें से कौन IoT प्रणाली का उदाहरण है?",
      },
      hint: { en: "Book 1 · Classes 6–8 · from Mock Test 1", hi: "पुस्तक 1 · कक्षा 6–8 · मॉक टेस्ट 1 से" },
    },
    {
      question: {
        en: "Ananya's mixer-grinder is electric and has a powerful motor. Why is it still NOT an IoT device? (a) It works only when someone operates it and does not share data with other devices or the internet. (b) It uses electricity instead of batteries. (c) It has a motor, and IoT devices never have motors. (d) It is used in the kitchen, and IoT is used only in offices.",
        hi: "मिक्सर-ग्राइंडर IoT उपकरण क्यों नहीं है?",
      },
      hint: { en: "Book 1 · Classes 6–8 · from Mock Test 1", hi: "पुस्तक 1 · कक्षा 6–8 · मॉक टेस्ट 1 से" },
    },
    {
      question: {
        en: "According to the book, what is the main reason the ESP32 is better suited than the Arduino Uno for internet-connected projects? (a) It has built-in Wi-Fi and Bluetooth. (b) It needs an extra shield to connect to Wi-Fi. (c) It runs a full desktop operating system. (d) It has no GPIO pins, so wiring is simpler.",
        hi: "ESP32, Arduino Uno से बेहतर क्यों है?",
      },
      hint: { en: "Book 2 · Classes 9–10 · from Mock Test 1", hi: "पुस्तक 2 · कक्षा 9–10 · मॉक टेस्ट 1 से" },
    },
  ],
};
