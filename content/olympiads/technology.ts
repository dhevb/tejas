import type { OlympiadPortalContent } from "@/content/types";

/**
 * TEJAS Future Tech is built around two Internet of Things (IoT) e-books.
 *   Book 1 (Classes 6–8): Understanding IoT and IoT with Arduino
 *   Book 2 (Classes 9–10): IoT with ESP32 and IoT with Raspberry Pi
 * Sample questions below are copied word-for-word (prompt + four options) from the
 * Future Tech mock tests in content/portal/catalog.json. No answer is shown on this page.
 * Duration labels follow owner-approved PR #88 wording (OMR Filling 10 + Answering 50 = 60).
 */
export const technologyOlympiad: OlympiadPortalContent = {
  slug: "technology",
  name: { en: "TEJAS Future Tech", hi: "TEJAS फ्यूचर टेक" },
  tagline: {
    en: "TEJAS Future Tech Olympiad — IoT for Classes 6–10",
    hi: "TEJAS फ्यूचर टेक ओलंपियाड — कक्षा 6–10 के लिए IoT",
  },
  description: {
    en: "TEJAS Future Tech Olympiad is examined offline on 11 December 2026 for Classes 6–10. It is based on two IoT books: Book 1 (Classes 6–8) covers Understanding IoT and IoT with Arduino; Book 2 (Classes 9–10) covers IoT with ESP32 and IoT with Raspberry Pi.",
    hi: "TEJAS फ्यूचर टेक ओलंपियाड कक्षा 6–10 के लिए है। परीक्षा 11 दिसंबर 2026 को है। पुस्तक 1 (कक्षा 6–8): IoT को समझना और Arduino के साथ IoT। पुस्तक 2 (कक्षा 9–10): ESP32 और Raspberry Pi के साथ IoT।",
  },
  whySubject: {
    en: "The Internet of Things connects everyday objects to sensors, small computers, and the internet. TEJAS Future Tech introduces it step by step through Arduino for Classes 6–8, and ESP32 and Raspberry Pi for Classes 9–10. The organiser is the Department of Holistic Education.",
    hi: "TEJAS फ्यूचर टेक IoT को कदम-दर-कदम समझाता है: कक्षा 6–8 के लिए Arduino, और कक्षा 9–10 के लिए ESP32 और Raspberry Pi। आयोजक समग्र शिक्षा विभाग है।",
  },
  status: "active",
  icon: "cpu",
  color: "#8A5A10",
  grades: {
    en: "Classes 6–10",
    hi: "कक्षा 6–10",
  },
  duration: {
    en: "OMR Filling 10 min + Answering 50 min (60 min total)",
    hi: "OMR भरना 10 मिनट + उत्तर 50 मिनट (कुल 60 मिनट)",
  },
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
      en: "Classes 6–8 prepare from Book 1. Classes 9–10 prepare from Book 2 (and Book 1, as listed in the official syllabus).",
      hi: "कक्षा 6–8 पुस्तक 1 से तैयारी करें। कक्षा 9–10 पुस्तक 2 से तैयारी करें (आधिकारिक पाठ्यक्रम के अनुसार पुस्तक 1 भी)।",
    },
  ],
  examPattern: [
    {
      section: { en: "Future Tech — Junior (Classes 6–8)", hi: "फ्यूचर टेक — जूनियर (कक्षा 6–8)" },
      questions: 40,
      marks: 40,
    },
    {
      section: { en: "Future Tech — Senior (Classes 9–10)", hi: "फ्यूचर टेक — सीनियर (कक्षा 9–10)" },
      questions: 50,
      marks: 50,
    },
  ],
  syllabus: [],
  preparationRoadmap: [
    {
      phase: { en: "Understand IoT (Weeks 1–2)", hi: "IoT को समझें (सप्ताह 1–2)" },
      description: {
        en: "Read Book 1, Understanding IoT: what makes a device an IoT device, and the main components of an IoT system such as sensors, actuators, and connectivity.",
        hi: "पुस्तक 1 पढ़ें: IoT क्या है और IoT प्रणाली के मुख्य घटक।",
      },
    },
    {
      phase: { en: "Boards and projects (Weeks 3–4)", hi: "बोर्ड और परियोजनाएँ (सप्ताह 3–4)" },
      description: {
        en: "Classes 6–8: study IoT with Arduino in Book 1. Classes 9–10: study IoT with ESP32 and IoT with Raspberry Pi in Book 2.",
        hi: "कक्षा 6–8: पुस्तक 1 में Arduino के साथ IoT। कक्षा 9–10: पुस्तक 2 में ESP32 और Raspberry Pi के साथ IoT।",
      },
    },
    {
      phase: { en: "Mock Tests (Weeks 5–6)", hi: "मॉक टेस्ट (सप्ताह 5–6)" },
      description: {
        en: "Each Future Tech e-book includes five mock tests. They open from the student portal after payment is verified and the test is published. This page does not start a test.",
        hi: "प्रत्येक फ्यूचर टेक ई-पुस्तक में पाँच मॉक टेस्ट हैं। वे भुगतान सत्यापन और प्रकाशन के बाद छात्र पोर्टल में खुलते हैं।",
      },
    },
  ],
  books: [
    {
      title: { en: "Book 1 — Understanding IoT and IoT with Arduino", hi: "पुस्तक 1 — IoT को समझना और Arduino के साथ IoT" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Classes 6–8 · Student portal e-book", hi: "कक्षा 6–8 · छात्र पोर्टल ई-पुस्तक" },
      description: {
        en: "TEJAS Future Tech Book 1 for Classes 6–8, with five mock tests. Opens from the student portal after payment is verified and the book is published.",
        hi: "कक्षा 6–8 के लिए TEJAS फ्यूचर टेक पुस्तक 1, पाँच मॉक टेस्ट सहित। भुगतान सत्यापन और प्रकाशन के बाद छात्र पोर्टल में खुलती है।",
      },
    },
    {
      title: { en: "Book 2 — IoT with ESP32 and IoT with Raspberry Pi", hi: "पुस्तक 2 — ESP32 और Raspberry Pi के साथ IoT" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Classes 9–10 · Student portal e-book", hi: "कक्षा 9–10 · छात्र पोर्टल ई-पुस्तक" },
      description: {
        en: "TEJAS Future Tech Book 2 for Classes 9–10, with five mock tests. Opens from the student portal after payment is verified and the book is published.",
        hi: "कक्षा 9–10 के लिए TEJAS फ्यूचर टेक पुस्तक 2, पाँच मॉक टेस्ट सहित। भुगतान सत्यापन और प्रकाशन के बाद छात्र पोर्टल में खुलती है।",
      },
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
        hi: "प्रत्येक कक्षा के समग्र शीर्ष छात्रों के लिए ₹3,100, ₹2,100, ₹1,500 और ₹500 के दस सांत्वना पुरस्कार। पदक और प्रमाणपत्र।",
      },
    },
    {
      level: { en: "All Participants", hi: "सभी प्रतिभागी" },
      description: {
        en: "Every participant receives an e-certificate.",
        hi: "प्रत्येक प्रतिभागी को ई-प्रमाणपत्र मिलता है।",
      },
    },
  ],
  faqs: [
    {
      question: { en: "Which books does TEJAS Future Tech use?", hi: "TEJAS फ्यूचर टेक किन पुस्तकों पर आधारित है?" },
      answer: {
        en: "Book 1 (Classes 6–8): Understanding IoT and IoT with Arduino. Book 2 (Classes 9–10): IoT with ESP32 and IoT with Raspberry Pi. Each e-book includes five mock tests and opens from the student portal after payment is verified and the book is published.",
        hi: "पुस्तक 1 (कक्षा 6–8): IoT को समझना और Arduino के साथ IoT। पुस्तक 2 (कक्षा 9–10): ESP32 और Raspberry Pi के साथ IoT।",
      },
    },
    {
      question: { en: "Do I need to know coding?", hi: "क्या coding आना चाहिए?" },
      answer: {
        en: "Prepare from the TEJAS Future Tech book for your class group. The books introduce IoT with Arduino (Book 1) and with ESP32 and Raspberry Pi (Book 2). See the official syllabus for the chapter list.",
        hi: "अपने कक्षा समूह की TEJAS फ्यूचर टेक पुस्तक से तैयारी करें। अध्याय सूची के लिए आधिकारिक पाठ्यक्रम देखें।",
      },
    },
    {
      question: { en: "When is TEJAS Future Tech Olympiad?", hi: "TEJAS फ्यूचर टेक ओलंपियाड कब है?" },
      answer: {
        en: "TEJAS Future Tech is on 11 December 2026. Registration opened on 3 November 2026 and remains open until the owner issues closing instructions.",
        hi: "TEJAS फ्यूचर टेक 11 दिसंबर 2026 को है। पंजीकरण 3–30 नवंबर 2026।",
      },
    },
  ],
  teacherGuide: [
    {
      title: { en: "Using the IoT books in class", hi: "कक्षा में IoT पुस्तकों का उपयोग" },
      points: [
        { en: "Assign Book 1 to Classes 6–8 and Book 2 to Classes 9–10", hi: "कक्षा 6–8 को पुस्तक 1 और कक्षा 9–10 को पुस्तक 2 दें" },
        { en: "Use each book's Practice Questions chapter for MCQ revision", hi: "MCQ अभ्यास के लिए प्रत्येक पुस्तक का अभ्यास प्रश्न अध्याय उपयोग करें" },
      ],
    },
  ],
  parentGuide: [
    {
      title: { en: "Safe Technology Use", hi: "सुरक्षित प्रौद्योगिकी उपयोग" },
      points: [
        { en: "Supervise internet usage and teach privacy basics", hi: "इंटरनेट उपयोग की देखरेख" },
        { en: "Encourage curiosity about how sensors and connected devices work", hi: "सेंसर और जुड़े उपकरण कैसे काम करते हैं — जिज्ञासा को प्रोत्साहित करें" },
      ],
    },
  ],
  schoolGuide: [
    {
      title: { en: "Infrastructure Requirements", hi: "अवसंरचना आवश्यकताएँ" },
      points: [
        { en: "The examination is offline on OMR sheets at the school", hi: "परीक्षा विद्यालय में OMR शीट पर ऑफ़लाइन होती है" },
        { en: "A computer lab or Arduino, ESP32, or Raspberry Pi kit is optional for preparation", hi: "तैयारी के लिए computer lab या Arduino, ESP32, Raspberry Pi किट वैकल्पिक है" },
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
    { en: "Understanding sensors, actuators, and connected devices", hi: "सेंसर, एक्चुएटर और जुड़े उपकरणों की समझ" },
    { en: "Reading simple Arduino, ESP32, and Raspberry Pi projects", hi: "सरल Arduino, ESP32 और Raspberry Pi परियोजनाओं को समझना" },
    { en: "Logical reasoning with real-life IoT situations", hi: "वास्तविक IoT स्थितियों के साथ तार्किक सोच" },
  ],
  learningOutcomes: [
    { en: "Explain what an IoT system is and name its main components", hi: "IoT प्रणाली और उसके मुख्य घटकों को समझाना" },
    { en: "Recognise how Arduino, ESP32, and Raspberry Pi are used in IoT projects", hi: "IoT परियोजनाओं में Arduino, ESP32 और Raspberry Pi के उपयोग को पहचानना" },
  ],
  careerPathways: [
    { en: "Electronics and embedded systems", hi: "इलेक्ट्रॉनिक्स और एम्बेडेड सिस्टम" },
    { en: "IoT, automation, and robotics", hi: "IoT, ऑटोमेशन और रोबोटिक्स" },
    { en: "Software engineering and data", hi: "सॉफ़्टवेयर इंजीनियरिंग और डेटा" },
  ],
  sampleQuestions: [
    {
      question: {
        en: "Which of these is an example of an IoT system?",
        hi: "Which of these is an example of an IoT system?",
      },
      options: [
        { en: "A table fan that is switched on with its regulator", hi: "A table fan that is switched on with its regulator" },
        { en: "A battery torch that glows when its button is pressed", hi: "A battery torch that glows when its button is pressed" },
        {
          en: "A smart water meter in a Pune housing society that sends daily water use to the residents' mobile app",
          hi: "A smart water meter in a Pune housing society that sends daily water use to the residents' mobile app",
        },
        { en: "A pressure cooker that whistles when the steam builds up", hi: "A pressure cooker that whistles when the steam builds up" },
      ],
      hint: { en: "From Book 1 Mock Test 1, Question 1 (Classes 6–8)", hi: "पुस्तक 1 मॉक टेस्ट 1, प्रश्न 1 (कक्षा 6–8)" },
    },
    {
      question: {
        en: "Ananya's mixer-grinder is electric and has a powerful motor. Why is it still NOT an IoT device?",
        hi: "Ananya's mixer-grinder is electric and has a powerful motor. Why is it still NOT an IoT device?",
      },
      options: [
        {
          en: "It works only when someone operates it and does not share data with other devices or the internet.",
          hi: "It works only when someone operates it and does not share data with other devices or the internet.",
        },
        { en: "It uses electricity instead of batteries.", hi: "It uses electricity instead of batteries." },
        { en: "It has a motor, and IoT devices never have motors.", hi: "It has a motor, and IoT devices never have motors." },
        { en: "It is used in the kitchen, and IoT is used only in offices.", hi: "It is used in the kitchen, and IoT is used only in offices." },
      ],
      hint: { en: "From Book 1 Mock Test 1, Question 2 (Classes 6–8)", hi: "पुस्तक 1 मॉक टेस्ट 1, प्रश्न 2 (कक्षा 6–8)" },
    },
    {
      question: {
        en: "According to the book, what is the main reason the ESP32 is better suited than the Arduino Uno for internet-connected projects?",
        hi: "According to the book, what is the main reason the ESP32 is better suited than the Arduino Uno for internet-connected projects?",
      },
      options: [
        { en: "It has built-in Wi-Fi and Bluetooth.", hi: "It has built-in Wi-Fi and Bluetooth." },
        { en: "It needs an extra shield to connect to Wi-Fi.", hi: "It needs an extra shield to connect to Wi-Fi." },
        { en: "It runs a full desktop operating system.", hi: "It runs a full desktop operating system." },
        { en: "It has no GPIO pins, so wiring is simpler.", hi: "It has no GPIO pins, so wiring is simpler." },
      ],
      hint: { en: "From Book 2 Mock Test 1, Question 1 (Classes 9–10)", hi: "पुस्तक 2 मॉक टेस्ट 1, प्रश्न 1 (कक्षा 9–10)" },
    },
    {
      question: {
        en: "Aarav reads a light sensor on both an Arduino Uno and an ESP32. Why can the ESP32 give him a more precise reading?",
        hi: "Aarav reads a light sensor on both an Arduino Uno and an ESP32. Why can the ESP32 give him a more precise reading?",
      },
      options: [
        { en: "It works on 5 V logic, while the Uno works on 3.3 V.", hi: "It works on 5 V logic, while the Uno works on 3.3 V." },
        { en: "It has fewer GPIO pins, so less noise is picked up.", hi: "It has fewer GPIO pins, so less noise is picked up." },
        { en: "Its analog-to-digital converter is 12-bit, while the Uno's is 10-bit.", hi: "Its analog-to-digital converter is 12-bit, while the Uno's is 10-bit." },
        { en: "It reads analog values only through Bluetooth.", hi: "It reads analog values only through Bluetooth." },
      ],
      hint: { en: "From Book 2 Mock Test 1, Question 2 (Classes 9–10)", hi: "पुस्तक 2 मॉक टेस्ट 1, प्रश्न 2 (कक्षा 9–10)" },
    },
  ],
};
