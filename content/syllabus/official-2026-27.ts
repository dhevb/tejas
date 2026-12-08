/**
 * Official TEJAS Olympiad 2026–27 syllabus content.
 * Marks and duration: owner-approved 30 Nov 2026 display table.
 * Source DOCX kept under public/syllabus/ (and originals); public downloads are PDF only.
 * Do not invent MCQ/HOTS/Assertion–Reason counts or negative-marking rules.
 */

export type SyllabusExamBand = {
  classesLabel: string;
  marks: number;
  omrFillingTimeMinutes: number;
  answeringTimeMinutes: number;
  totalDurationMinutes: number;
};

export type SyllabusChapterRow = {
  classLabel: string;
  chapters: string;
  totalChapters: number;
  grammarOrBook?: string;
  practice?: string;
};

export type OfficialSyllabus = {
  id: "english" | "mathematics" | "technology";
  title: string;
  titleHi: string;
  classRange: string;
  classRangeHi: string;
  intro: string;
  introHi: string;
  examBands: SyllabusExamBand[];
  chapterRows: SyllabusChapterRow[];
  generalInstructions: string[];
  generalInstructionsHi: string[];
  downloadHref: string;
  downloadLabel: string;
  sourceFile: string;
};

/** Owner-approved duration for every applicable stream. */
export const SYLLABUS_EXAM_DURATION = {
  omrFillingTimeMinutes: 10,
  answeringTimeMinutes: 50,
  totalDurationMinutes: 60,
} as const;

function durationBand(classesLabel: string, marks: number): SyllabusExamBand {
  return {
    classesLabel,
    marks,
    ...SYLLABUS_EXAM_DURATION,
  };
}

export const officialSyllabi: OfficialSyllabus[] = [
  {
    id: "english",
    title: "TEJAS English Olympiad 2026–27",
    titleHi: "TEJAS अंग्रेज़ी ओलंपियाड 2026–27",
    classRange: "Classes 3–10",
    classRangeHi: "कक्षा 3–10",
    intro:
      "The English Olympiad is held for Classes 3–10. Questions come from the chapters listed in the table of contents of the TEJAS English Olympiad book of each class: the grammar chapters and the practice chapters (Go for Practice, Word Power, Competency Diagnosis).",
    introHi:
      "अंग्रेज़ी ओलंपियाड कक्षा 3–10 के लिए है। प्रश्न प्रत्येक कक्षा की TEJAS अंग्रेज़ी पुस्तक की विषय-सूची के अध्यायों से आते हैं।",
    examBands: [
      durationBand("Classes 3–5", 40),
      durationBand("Classes 6–8", 45),
      durationBand("Classes 9–10", 50),
    ],
    chapterRows: [
      {
        classLabel: "3",
        totalChapters: 19,
        grammarOrBook:
          "A Note on English Grammar; Nouns; Pronouns; Verbs; Subject-Verb Agreement; Adjectives; Adverbs; Prepositions; Articles; Punctuation (10)",
        practice:
          "Go for Practice: Kinds of Sentences; Kinds of Nouns; Word Power (Antonyms & Synonyms, One-Word Substitution); Verbs; Adjectives; Adverbs; Preposition; Articles; Comprehension (9)",
        chapters: "Grammar 10 + Practice 9",
      },
      {
        classLabel: "4",
        totalChapters: 23,
        grammarOrBook:
          "A Note on English Grammar; Nouns; Pronouns; Verbs; Subject-Verb Agreement; Adjectives; Adverbs; Prepositions; Conjunctions; Punctuation (10)",
        practice:
          "Go for Practice: Nouns; Pronouns; Verbs; Adverbs; Conjunctions; Prepositions; Idioms; Phrases; Word Power; Punctuation; Jumbled Sentences; Tenses; Comprehension (13)",
        chapters: "Grammar 10 + Practice 13",
      },
      {
        classLabel: "5",
        totalChapters: 22,
        grammarOrBook:
          "A Note on English Grammar; Nouns; Pronouns; Verbs; Subject-Verb Agreement; Adjectives; Adverbs; Prepositions; Conjunctions; Punctuation; Modals (11)",
        practice:
          "Go for Practice: Nouns; Pronouns; Verbs; Adjective; Kinds of Sentences; Tenses; Conjunctions; Prepositions; Modals; Question Tags; Comprehension (11)",
        chapters: "Grammar 11 + Practice 11",
      },
      {
        classLabel: "6",
        totalChapters: 19,
        grammarOrBook:
          "A Note on English Grammar; Nouns; Pronouns; Verbs; Subject-Verb Agreement; Adjectives; Adverbs; Prepositions; Conjunctions; Articles (10)",
        practice:
          "Go for Practice: Nouns; Pronouns; Verbs; Adjectives; Adverbs; Prepositions; Conjunctions; Articles; Word Power (9)",
        chapters: "Grammar 10 + Practice 9",
      },
      {
        classLabel: "7",
        totalChapters: 22,
        grammarOrBook:
          "Nouns; Pronouns; Articles; Adjectives; Verbs vs Tenses; Auxiliary Verbs; Active-Passive Voice; Adverbs; Prepositions; Conjunctions; Phrasal Verbs (11)",
        practice:
          "Competency Diagnosis: Nouns; Pronouns; Articles; Adjectives; Tenses and Conditionals; Active-Passive Voice; Adverbs; Prepositions; Conjunctions; Word Power; Comprehension (11)",
        chapters: "Grammar 11 + Practice 11",
      },
      {
        classLabel: "8",
        totalChapters: 25,
        grammarOrBook:
          "Nouns; Pronouns; Articles; Adjectives; Adverbs; Verb vs Tenses; Active-Passive Voice; Narration (Direct-Indirect Speech); Infinitives and Gerunds (9)",
        practice:
          "Word Power (7) + Competency Diagnosis (9): Synonyms; Antonyms; One Word Substitution; Idioms and Phrases; Homophones; Prefixes and Suffixes; Spelling Correction; Nouns; Pronouns; Articles; Adjectives; Adverbs; Subject-Verb Agreement; Active-Passive Voice; Narration; Comprehension",
        chapters: "Grammar 9 + Word Power 7 + Competency 9",
      },
      {
        classLabel: "9",
        totalChapters: 22,
        grammarOrBook:
          "Nouns; Pronouns; Articles; Adjectives; Verbs vs Tenses; Active-Passive Voice; Adverbs; Infinitives & Gerunds; Narration (Direct-Indirect Speech); Phrasal Verbs (10)",
        practice:
          "Competency Diagnosis: Nouns; Pronouns; Articles; Adjectives; Verbs; Tenses; Active-Passive Voice; Adverbs; Infinitives & Gerunds; Narration; Phrasal Verbs; Word Power (12)",
        chapters: "Grammar 10 + Practice 12",
      },
      {
        classLabel: "10",
        totalChapters: 25,
        grammarOrBook:
          "Articles; Clauses; Active-Passive Voice; Figures of Speech; Verbs vs Tenses; Auxiliary Verbs; Comparatives and Superlatives; Infinitives & Gerunds; Modals; Conjunctions; Phrasal Verbs; Narration (Direct-Indirect Speech) (12)",
        practice:
          "Competency Diagnosis: Articles; Clauses; Active-Passive Voice; Figures of Speech; Transformation of Sentences; Sentence Correction; Conjunctions; Non-Finite Verbs; Modals; Narration; Word Power; Idioms and Proverbs; Comprehension (13)",
        chapters: "Grammar 12 + Practice 13",
      },
    ],
    generalInstructions: [
      "All questions are compulsory. Mark answers on the OMR answer sheet with a blue or black ball-point pen.",
      "Each question has four options; only one is correct.",
      "OMR Filling: 10 minutes. Answering: 50 minutes. Total Duration: 60 minutes.",
      "Calculators, mobile phones and other electronic devices are not allowed.",
      "Students should prepare from the TEJAS Olympiad Preparation Book of their class; sample papers are available for practice.",
    ],
    generalInstructionsHi: [
      "सभी प्रश्न अनिवार्य हैं। OMR पर नीले या काले बॉल-पॉइंट पेन से उत्तर चिह्नित करें।",
      "प्रत्येक प्रश्न के चार विकल्प हैं; केवल एक सही है।",
      "पठन समय: 10 मिनट। उत्तर समय: 50 मिनट। कुल अवधि: 60 मिनट।",
      "कैलकुलेटर, मोबाइल फोन और अन्य इलेक्ट्रॉनिक उपकरण वर्जित हैं।",
      "विद्यार्थी अपनी कक्षा की TEJAS ओलंपियाड तैयारी पुस्तक से तैयारी करें।",
    ],
    downloadHref: "/syllabus/TEJAS_English_Olympiad_2026-27_Syllabus.pdf",
    downloadLabel: "Download official English syllabus (PDF)",
    sourceFile: "TEJAS_English_Olympiad_2026-27_Syllabus.docx",
  },
  {
    id: "mathematics",
    title: "TEJAS Mathematics Olympiad 2026–27",
    titleHi: "TEJAS गणित ओलंपियाड 2026–27",
    classRange: "Classes 3–10",
    classRangeHi: "कक्षा 3–10",
    intro:
      "The Mathematics Olympiad is held for Classes 3–10. Questions come from the chapters listed in the table of contents of the TEJAS Mathematics Olympiad book of each class.",
    introHi:
      "गणित ओलंपियाड कक्षा 3–10 के लिए है। प्रश्न प्रत्येक कक्षा की TEJAS गणित पुस्तक की विषय-सूची से आते हैं।",
    examBands: [
      durationBand("Classes 3–5", 40),
      durationBand("Classes 6–10", 50),
    ],
    chapterRows: [
      {
        classLabel: "3",
        totalChapters: 10,
        chapters:
          "Number Sense and Numeration; Addition and Subtraction; Multiplication and Division; Fraction; Time, Calendar and Direction; Money; Measurement; Geometrical Shapes; Temperature; Patterns",
      },
      {
        classLabel: "4",
        totalChapters: 11,
        chapters:
          "Number System; Addition & Subtraction; Multiplication & Division; Multiples & Factors; HCF & LCM; Fractions; Decimals; Measures of Length, Mass and Capacity; Time & Calendar; Money, Profit and Loss; Perimeter & Area",
      },
      {
        classLabel: "5",
        totalChapters: 11,
        chapters:
          "Numbers up to 10 Crore; HCF and LCM; Unitary Method and Profit and Loss; Percentage; Decimals and Operations on Decimals; Measures of Length, Mass and Capacity; Time; Temperature; Basic Geometrical Concepts; Perimeter and Area; Volume",
      },
      {
        classLabel: "6",
        totalChapters: 8,
        chapters:
          "Patterns in Mathematics; Lines and Angles; Number Play; Prime Time; Perimeter and Area; Fraction; Symmetry; The Other Side of Zero",
      },
      {
        classLabel: "7",
        totalChapters: 13,
        chapters:
          "Large Numbers Around Us; Arithmetic Expressions; A Peek Beyond the Point; Expressions Using Letter-Numbers; Parallel and Intersecting Lines; Number Play; A Tale of Three Intersecting Lines; Geometric Twins; Operations with Integers; Finding Common Ground; Another Peek Beyond the Point; Connecting the Dots; Finding the Unknown",
      },
      {
        classLabel: "8",
        totalChapters: 12,
        chapters:
          "A Square and A Cube; Power Play; Quadrilaterals; Number Play; We Distribute, Yet Things Multiply; Proportional Reasoning I; Fractions in Disguise; The Baudhayana-Pythagoras Theorem; Proportional Reasoning II; Tales by Dots and Lines; Algebra Play; Area",
      },
      {
        classLabel: "9",
        totalChapters: 15,
        chapters:
          "Coordinate Geometry; Polynomials; Number System; Introduction to Euclid's Geometry; Lines and Angles; Sequences and Progressions; Triangles: Congruence Theorems; Measuring Space: Perimeter and Area; Exploring Algebraic Identities; 4-Gons (Quadrilaterals); Circles; Linear Equations in Two Variables; Surface Area and Volume; Statistics; Probability",
      },
      {
        classLabel: "10",
        totalChapters: 14,
        chapters:
          "Real Numbers; Polynomials; Pair of Linear Equations in Two Variables; Quadratic Equation; Arithmetic Progression; Triangles; Coordinate Geometry; Trigonometry; Applications of Trigonometry (Introduction); Circles (Introduction); Area Related to Circles; Surface Area & Volume; Statistics; Introduction to Probability",
      },
    ],
    generalInstructions: [
      "All questions are compulsory. Mark answers on the OMR answer sheet with a blue or black ball-point pen.",
      "Each question has four options; only one is correct.",
      "OMR Filling: 10 minutes. Answering: 50 minutes. Total Duration: 60 minutes.",
      "Calculators, mobile phones and other electronic devices are not allowed.",
      "Students should prepare from the TEJAS Olympiad Preparation Book of their class; sample papers are available for practice.",
    ],
    generalInstructionsHi: [
      "सभी प्रश्न अनिवार्य हैं। OMR पर नीले या काले बॉल-पॉइंट पेन से उत्तर चिह्नित करें।",
      "प्रत्येक प्रश्न के चार विकल्प हैं; केवल एक सही है।",
      "पठन समय: 10 मिनट। उत्तर समय: 50 मिनट। कुल अवधि: 60 मिनट।",
      "कैलकुलेटर, मोबाइल फोन और अन्य इलेक्ट्रॉनिक उपकरण वर्जित हैं।",
      "विद्यार्थी अपनी कक्षा की TEJAS ओलंपियाड तैयारी पुस्तक से तैयारी करें।",
    ],
    downloadHref: "/syllabus/TEJAS_Mathematics_Olympiad_2026-27_Syllabus.pdf",
    downloadLabel: "Download official Mathematics syllabus (PDF)",
    sourceFile: "TEJAS_Mathematics_Olympiad_2026-27_Syllabus.docx",
  },
  {
    id: "technology",
    title: "TEJAS Future Tech Olympiad 2026–27",
    titleHi: "TEJAS फ्यूचर टेक ओलंपियाड 2026–27",
    classRange: "Classes 6–10 (Junior 6–8 · Senior 9–10)",
    classRangeHi: "कक्षा 6–10 (जूनियर 6–8 · सीनियर 9–10)",
    intro:
      "The Future Tech (Internet of Things) Olympiad is held for Classes 6–10 in two groups. The Junior Group (Classes 6–8) prepares from Book 1. The Senior Group (Classes 9–10) prepares from both Book 1 and Book 2, including their Practice Questions chapters. Book 1 covers IoT foundations and Arduino; Book 2 covers IoT with ESP32 and Raspberry Pi.",
    introHi:
      "फ्यूचर टेक (IoT) ओलंपियाड कक्षा 6–10 के लिए दो समूहों में है। जूनियर समूह (कक्षा 6–8) पुस्तक 1 से तैयारी करता है। सीनियर समूह (कक्षा 9–10) पुस्तक 1 और पुस्तक 2 दोनों से तैयारी करता है। पुस्तक 1 में IoT की मूल बातें और Arduino हैं; पुस्तक 2 में ESP32 और Raspberry Pi हैं।",
    examBands: [
      durationBand("Future Tech — Junior (Classes 6–8)", 40),
      durationBand("Future Tech — Senior (Classes 9–10)", 50),
    ],
    chapterRows: [
      {
        classLabel: "Junior Group (Classes 6–8)",
        totalChapters: 4,
        grammarOrBook: "TEJAS Future Tech Book 1",
        chapters:
          "1. Understanding IoT; 2. Main Components of an IoT System; 3. IoT with Arduino; 4. Practice Questions (IoT Basics, Arduino)",
      },
      {
        classLabel: "Senior Group (Classes 9–10)",
        totalChapters: 7,
        grammarOrBook: "TEJAS Future Tech Book 1 and Book 2",
        chapters: "Book 1: 1. Understanding IoT; 2. Main Components of an IoT System; 3. IoT with Arduino; 4. Practice Questions (IoT Basics, Arduino). Book 2: 1. IoT with ESP32; 2. IoT with Raspberry Pi; 3. Practice Questions (ESP32, Raspberry Pi)",
      },
    ],
    generalInstructions: [
      "All questions are compulsory. Mark answers on the OMR answer sheet with a blue or black ball-point pen.",
      "Each question has four options; only one is correct.",
      "OMR Filling: 10 minutes. Answering: 50 minutes. Total Duration: 60 minutes.",
      "Calculators, mobile phones and other electronic devices are not allowed.",
      "Students should prepare from the TEJAS Olympiad Preparation Book of their class; sample papers are available for practice.",
    ],
    generalInstructionsHi: [
      "सभी प्रश्न अनिवार्य हैं। OMR पर नीले या काले बॉल-पॉइंट पेन से उत्तर चिह्नित करें।",
      "प्रत्येक प्रश्न के चार विकल्प हैं; केवल एक सही है।",
      "पठन समय: 10 मिनट। उत्तर समय: 50 मिनट। कुल अवधि: 60 मिनट।",
      "कैलकुलेटर, मोबाइल फोन और अन्य इलेक्ट्रॉनिक उपकरण वर्जित हैं।",
      "विद्यार्थी अपनी कक्षा की TEJAS ओलंपियाड तैयारी पुस्तक से तैयारी करें।",
    ],
    downloadHref: "/syllabus/TEJAS_Future_Tech_Olympiad_2026-27_Syllabus.pdf",
    downloadLabel: "Download official Future Tech syllabus (PDF)",
    sourceFile: "TEJAS_Future_Tech_Olympiad_2026-27_Syllabus.docx",
  },
];

export function syllabusById(id: string): OfficialSyllabus | undefined {
  return officialSyllabi.find((item) => item.id === id);
}
