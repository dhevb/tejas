import type { OlympiadPortalContent } from "@/content/types";
import { currentCycle, pastEnglishOlympiad2025, REGISTRATION_CLOSES_ON } from "@/content/current-cycle";

export const englishOlympiad: OlympiadPortalContent = {
  slug: "english",
  name: { en: "TEJAS English", hi: "TEJAS अंग्रेज़ी" },
  tagline: {
    en: "TEJAS English Olympiad — language for Classes 3–10",
    hi: "TEJAS अंग्रेज़ी ओलंपियाड — कक्षा 3–10",
  },
  description: {
    en: "Language is not merely a medium of communication; it is the foundation of expression, creativity, and confidence. TEJAS English Olympiad is for Classes 3–10 and is examined on 10 December 2026.",
    hi: "TEJAS अंग्रेज़ी ओलंपियाड कक्षा 3–10 के लिए है। परीक्षा 10 दिसंबर 2026 को है।",
  },
  whySubject: {
    en: "TEJAS English is examined on 10 December 2026 for Classes 3–10. It follows the 1st DHE English Olympiad (10,040+ students, 25 schools) held on 13–16 October 2025.",
    hi: "TEJAS अंग्रेज़ी की परीक्षा 10 दिसंबर 2026 को है। कक्षा 3–10।",
  },
  status: "active",
  icon: "book-open",
  color: "#A3531C",
  grades: currentCycle.grades,
  duration: { en: "50 min + 10 min", hi: "50 मिनट + 10 मिनट" },
  questions: 50,
  registrationOpen: true,
  partner: pastEnglishOlympiad2025.partner,
  eligibility: [
    {
      en: "Students enrolled in recognised schools across Bharat",
      hi: "भारत भर के मान्यता प्राप्त विद्यालयों में नामांकित विद्यार्थी",
    },
    {
      en: "Grade range: Classes 3–10 (Current TEJAS Edition)",
      hi: "कक्षा सीमा: कक्षा 3–10 (वर्तमान TEJAS संस्करण)",
    },
    {
      en: "School registration on the TEJAS Olympiad website, organised by the Department of Holistic Education (DHE)",
      hi: "TEJAS ओलंपियाड वेबसाइट पर विद्यालय पंजीकरण। आयोजक समग्र शिक्षा विभाग (DHE) है।",
    },
    {
      en: "One attempt per edition per student",
      hi: "प्रति संस्करण प्रति विद्यार्थी एक प्रयास",
    },
  ],
  examPattern: [
    {
      section: { en: "Classes 3–5: RC 5 · Parts of Speech 15 · Vocabulary 15 · HOTS 5 (40Q)", hi: "कक्षा 3–5: 40 प्रश्न" },
      questions: 40,
      marks: 40,
    },
    {
      section: { en: "Classes 6–8: RC 5 · Grammar 20 · Vocabulary 15 · HOTS 5 (45Q)", hi: "कक्षा 6–8: 45 प्रश्न" },
      questions: 45,
      marks: 45,
    },
    {
      section: { en: "Classes 9–10: RC (A&R) 5 · Grammar 20 · Vocabulary 20 · HOTS 5 (50Q)", hi: "कक्षा 9–10: 50 प्रश्न" },
      questions: 50,
      marks: 50,
    },
  ],
  syllabus: [
    {
      level: { en: "Classes 3–10", hi: "कक्षा 3–10" },
      classes: { en: "See official syllabus page", hi: "आधिकारिक पाठ्यक्रम पृष्ठ देखें" },
      topics: [
        { en: "Full class-wise chapter list published at /syllabus/english", hi: "पूर्ण अध्याय सूची /syllabus/english पर" },
        { en: "Download Owner-approved DOCX from the syllabus page", hi: "पाठ्यक्रम पृष्ठ से स्वीकृत DOCX डाउनलोड करें" },
      ],
    },
  ],
  preparationRoadmap: [
    {
      phase: { en: "Foundation (Weeks 1–2)", hi: "नींव (सप्ताह 1–2)" },
      description: {
        en: "Review grade-appropriate grammar rules, build daily vocabulary lists, and practice 10 MCQs daily.",
        hi: "कक्षा-अनुकूल व्याकरण नियमों की समीक्षा, दैनिक शब्दावली सूची और प्रतिदिन 10 MCQ अभ्यास।",
      },
    },
    {
      phase: { en: "Comprehension (Weeks 3–4)", hi: "बोध (सप्ताह 3–4)" },
      description: {
        en: "Practice reading passages from NCERT readers and newspapers. Focus on inference and main-idea questions.",
        hi: "NCERT पाठ्यपुस्तकों और समाचार पत्रों से गद्यांश अभ्यास। निष्कर्ष और मुख्य विचार प्रश्नों पर ध्यान।",
      },
    },
    {
      phase: { en: "Mock & OMR Practice (Weeks 5–6)", hi: "मॉक एवं OMR अभ्यास (सप्ताह 5–6)" },
      description: {
        en: "Practise reading and OMR marking with school material. After e-book payment is verified, five English mock tests open in the student portal when published.",
        hi: "विद्यालय की सामग्री से पठन और OMR अभ्यास करें। इस वेबसाइट पर अंग्रेज़ी मॉक टेस्ट प्रकाशित नहीं है।",
      },
    },
  ],
  books: [
    {
      title: { en: "TEJAS English Olympiad workbook", hi: "TEJAS अंग्रेज़ी ओलंपियाड कार्यपुस्तिका" },
      author: { en: "Department of Holistic Education", hi: "समग्र शिक्षा विभाग" },
      publisher: { en: "Not supplied", hi: "उपलब्ध नहीं" },
      description: {
        en: "A workbook file has not been published on this website.",
        hi: "कार्यपुस्तिका की फाइल इस वेबसाइट पर प्रकाशित नहीं है।",
      },
    },
    {
      title: { en: "English Connection — Language Enhancement Series", hi: "English Connection — भाषा विकास श्रृंखला" },
      author: { en: "English Connection", hi: "English Connection" },
      publisher: { en: "Collaborating Partner", hi: "सहयोगी भागीदार" },
      description: {
        en: "Partner series named for the 1st DHE English Olympiad. The file is not attached on this website.",
        hi: "प्रथम DHE अंग्रेज़ी ओलंपियाड का साझेदार श्रृंखला। फाइल यहाँ संलग्न नहीं है।",
      },
    },
    {
      title: { en: "1st DHE English Olympiad — Previous Year Collection", hi: "प्रथम DHE अंग्रेज़ी ओलंपियाड — पिछले वर्ष संग्रह" },
      author: { en: "TEJAS Editorial Board", hi: "TEJAS संपादकीय मंडल" },
      publisher: { en: "TEJAS Publications", hi: "TEJAS प्रकाशन" },
    },
  ],
  mockTests: [],
  samplePapers: [],
  previousPapers: [
    {
      id: "eng-2025-all",
      title: { en: "1st DHE English Olympiad — All Levels", hi: "प्रथम DHE अंग्रेज़ी ओलंपियाड — सभी स्तर" },
      year: 2025,
      level: { en: "Levels A–E", hi: "स्तर A–E" },
      edition: "SMK 5.0",
    },
  ],
  videoLectures: [],
  awards: [
    {
      level: { en: "Overall Top 3 (Each Level)", hi: "समग्र शीर्ष 3 (प्रत्येक स्तर)" },
      description: {
        en: "₹3,100, ₹2,100, and ₹1,500, plus ten consolation prizes of ₹500 each, for overall toppers in each class across participating schools. The school with the highest student participation is recognised, and its principal receives a Certificate of Appreciation. Outstanding students also receive gold, silver, and bronze medals.",
        hi: "₹3,100, ₹2,100, ₹1,500 और दस सांत्वना पुरस्कार ₹500।",
      },
    },
    {
      level: { en: "School-wise Top 3 (Each Level)", hi: "विद्यालयवार शीर्ष 3" },
      description: {
        en: "Medals, certificates, and recognition for school-level champions in each participating class (Classes 3–10)",
        hi: "कक्षा 3–10 में विद्यालय स्तर चैंपियन के लिए पदक और प्रमाणपत्र",
      },
    },
    {
      level: { en: "All Participants", hi: "सभी प्रतिभागी" },
      description: {
        en: "Digital participation certificate with verification QR code",
        hi: "सत्यापन QR कोड के साथ डिजिटल सहभागिता प्रमाणपत्र",
      },
    },
    {
      level: { en: "TEJAS National Felicitation", hi: "TEJAS राष्ट्रीय सम्मान" },
      description: {
        en: "Top achievers honoured at the TEJAS National Felicitation Ceremony — independent event, details TBA",
        hi: "TEJAS राष्ट्रीय सम्मान समारोह में शीर्ष achievers",
      },
    },
  ],
  faqs: [
    {
      question: {
        en: "What was the 1st DHE English Olympiad?",
        hi: "प्रथम DHE अंग्रेज़ी ओलंपियाड क्या था?",
      },
      answer: {
        en: "The first-ever DHE English Olympiad was conducted 13–16 October 2025 across 25 schools in Punjab, Haryana and Chandigarh, with 10,040+ students from Classes I–X. It was organised by Olympiad Cell, DHE in collaboration with English Connection under Shiksha Mahakumbh 5th Edition.",
        hi: "13–16 अक्टूबर 2025 को पंजाब, हरियाणा और चंडीगढ़ के 25 विद्यालयों में 10,040+ छात्रों के साथ आयोजित।",
      },
    },
    {
      question: {
        en: "When is TEJAS English Olympiad?",
        hi: "TEJAS अंग्रेज़ी ओलंपियाड कब है?",
      },
      answer: {
        en: "TEJAS English is on 10 December 2026. Schools register from 3 November 2026 to 30 November 2026. The fee is ₹150 per student per stream. The school retains ₹30 and remits ₹120 to TEJAS.",
        hi: "TEJAS अंग्रेज़ी 10 दिसंबर 2026 को है। पंजीकरण 3–30 नवंबर 2026।",
      },
    },
    {
      question: { en: "Is there negative marking?", hi: "क्या नegative marking है?" },
      answer: {
        en: "The 1st DHE English Olympiad (2025) used MCQ papers on OMR sheets, and its published description says there was no negative marking. TEJAS Olympiad 2026–27 notes on this website do not state a negative-marking rule.",
        hi: "प्रथम DHE अंग्रेज़ी ओलंपियाड (2025) में OMR पर MCQ थे। 2026–27 के नोट्स में नेगेटिव मार्किंग का नियम नहीं लिखा है।",
      },
    },
    {
      question: { en: "How do schools participate?", hi: "विद्यालय कैसे भाग लें?" },
      answer: {
        en: `Schools use the Register your school form on this website. Write to ${currentCycle.olympiadEmail} or call +91 99886 90588 or +91 79034 31900.`,
        hi: "विद्यालय इस वेबसाइट पर Register your school फ़ॉर्म से पंजीकरण करें।",
      },
    },
  ],
  teacherGuide: [
    {
      title: { en: "Role of Teachers", hi: "शिक्षकों की भूमिका" },
      points: [
        { en: "Identify meritorious students across Classes 3–10 for the current TEJAS edition", hi: "वर्तमान संस्करण में कक्षा 3–10 के योग्य छात्रों की पहचान" },
        { en: "Conduct weekly vocabulary and comprehension drills", hi: "साप्ताहिक शब्दावली और बोध अभ्यास" },
        { en: "Familiarise students with OMR sheet marking practice", hi: "OMR शीट अभ्यास से परिचित कराएँ" },
      ],
    },
    {
      title: { en: "School Coordination", hi: "विद्यालय समन्वय" },
      points: [
        { en: "Nominate an Olympiad Coordinator for DHE communication", hi: "DHE संचार के लिए ओलंपियाड समन्वयक नामित करें" },
        { en: "Ensure exam venue readiness and invigilation standards", hi: "परीक्षा स्थल और निरीक्षण मानक सुनिश्चित करें" },
        { en: "Share results and certificates with parents promptly", hi: "परिणाम और प्रमाणपत्र अभिभावकों को साझा करें" },
      ],
    },
  ],
  parentGuide: [
    {
      title: { en: "Supporting Your Child", hi: "अपने बच्चे का समर्थन" },
      points: [
        { en: "Encourage daily reading — newspapers, storybooks, and NCERT texts", hi: "दैनिक पठन प्रोत्साहित करें" },
        { en: "Create a quiet 30-minute daily practice routine", hi: "30 मिनट का दैनिक अभ्यास समय" },
        { en: "Focus on effort and learning, not just rank", hi: "केवल रैंक नहीं, प्रयास और सीख पर ध्यान" },
      ],
    },
    {
      title: { en: "Exam Day Tips", hi: "परीक्षा दिवस सुझाव" },
      points: [
        { en: "Ensure proper rest and a healthy breakfast", hi: "पर्याप्त विश्राम और स्वस्थ नाश्ता" },
        { en: "Carry admit card, school ID, and required stationery", hi: "प्रवेश पत्र, ID और stationery लाएँ" },
        { en: "Teach OMR filling technique before exam day", hi: "परीक्षा से पहले OMR भरने की तकनीक सिखाएँ" },
      ],
    },
  ],
  schoolGuide: [
    {
      title: { en: "Registration Process", hi: "पंजीकरण प्रक्रिया" },
      points: [
        { en: "Register the school on the TEJAS Olympiad website", hi: "TEJAS ओलंपियाड वेबसाइट पर विद्यालय पंजीकरण करें" },
        { en: "Submit the student list by class (3–10) and stream with accurate details", hi: "कक्षा (3–10) और स्ट्रीम के अनुसार छात्र सूची जमा करें" },
        { en: "Coordinate exam dates within the announced window", hi: "घोषित अवधि में परीक्षा तिथि समन्वय" },
      ],
    },
    {
      title: { en: "Benefits for Schools", hi: "विद्यालयों के लिए लाभ" },
      points: [
        { en: "Data-driven academic insights from Olympiad performance", hi: "ओलंपियाड प्रदर्शन से डेटा-संचालित अंतर्दृष्टि" },
        { en: "Multi-level recognition and motivation system", hi: "बहु-स्तरीय मान्यता प्रणाली" },
        { en: "Visibility at Shiksha Mahakumbh national platform", hi: "शिक्षा महाकुंभ राष्ट्रीय मंच पर दृश्यता" },
      ],
    },
  ],
  calendar: [
    {
      label: { en: "1st DHE English Olympiad (Past)", hi: "प्रथम DHE अंग्रेज़ी ओलंपियाड" },
      date: "2025-10-13",
      status: "completed",
    },
    {
      label: { en: "Overall Toppers Felicitation — SMK 5.0", hi: "समग्र शीर्ष achievers — SMK 5.0" },
      date: "2025-11-01",
      status: "completed",
    },
    {
      label: { en: "School-wise Felicitation — CSIR CSIO", hi: "विद्यालयवार सम्मान" },
      date: "2026-02-13",
      status: "completed",
    },
    {
      label: { en: "TEJAS English — registration opens", hi: "पंजीकरण प्रारंभ" },
      date: "2026-11-03",
      status: "upcoming",
    },
    {
      label: { en: "TEJAS English — registration closes", hi: "पंजीकरण समाप्ति" },
      date: REGISTRATION_CLOSES_ON,
      status: "upcoming",
    },
    {
      label: { en: "TEJAS English Olympiad — examination", hi: "परीक्षा" },
      date: "2026-12-10",
      status: "upcoming",
    },
  ],
  hallOfFameHighlights: [
    { name: "Kanav Goyal", school: "Wisdom World School, Kurukshetra", level: { en: "Level D — 1st", hi: "स्तर D — प्रथम" }, year: 2025 },
    { name: "Nidhi", school: "Sharda Sarvhitkari School, Chandigarh", level: { en: "Level E — 1st", hi: "स्तर E — प्रथम" }, year: 2025 },
    { name: "Kasak Thakur", school: "Kundan International School, Chandigarh", level: { en: "Level B — 1st", hi: "स्तर B — प्रथम" }, year: 2025 },
    { name: "Nashra", school: "St. Vivekanand Millennium School, Pinjore", level: { en: "Level A — 1st", hi: "स्तर A — प्रथम" }, year: 2025 },
  ],
  skillsDeveloped: [
    { en: "Vocabulary building and contextual usage", hi: "शब्दावली निर्माण" },
    { en: "Reading comprehension and inference", hi: "पठन बोध और निष्कर्ष" },
    { en: "Grammar accuracy and sentence structure", hi: "व्याकरण शुद्धता" },
    { en: "Creative and analytical writing", hi: "रचनात्मक और विश्लेषणात्मक लेखन" },
    { en: "OMR-based exam discipline and time management", hi: "OMR अनुशासन और समय प्रबंधन" },
  ],
  learningOutcomes: [
    { en: "Strengthen linguistic fundamentals from an early age", hi: "प्रारंभिक आयु से भाषा की मजबूत नींव" },
    { en: "Build confidence for global communication while rooted in Bharatiya values", hi: "भारतीय मूल्यों में निहित वैश्विक संचार आत्मविश्वास" },
    { en: "Develop competitive spirit and exam readiness", hi: "प्रतियोगी भावना और परीक्षा तैयारी" },
  ],
  careerPathways: [
    { en: "Journalism, media, and content creation", hi: "पत्रकारिता, मीडिया और content creation" },
    { en: "Law, civil services, and public policy", hi: "विधि, civil services और public policy" },
    { en: "Teaching, translation, and language research", hi: "शिक्षण, अनुवाद और भाषा अनुसंधान" },
    { en: "International relations and diplomacy", hi: "अंतर्राष्ट्रीय संबंध और diplomacy" },
  ],
  sampleQuestions: [
    {
      question: { en: "Choose the synonym of 'Benevolent': (a) Kind (b) Cruel (c) Silent (d) Swift", hi: "Benevolent का पर्यायवाची चुनें" },
      hint: { en: "Level D — Vocabulary", hi: "स्तर D — शब्दावली" },
    },
    {
      question: { en: "Read: 'The early bird catches the worm.' What does this proverb mean?", hi: "यह कहावत क्या अर्थ देती है?" },
      hint: { en: "Level C — Comprehension", hi: "स्तर C — बोध" },
    },
    {
      question: { en: "Identify the error: 'She don't like apples.'", hi: "त्रुटि पहचानें" },
      hint: { en: "Level E — Grammar", hi: "स्तर E — व्याकरण" },
    },
  ],
};
