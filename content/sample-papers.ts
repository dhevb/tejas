export type SamplePaperSubjectId = "english" | "mathematics" | "future-tech";

export type SamplePaper = {
  id: string;
  subject: SamplePaperSubjectId;
  subjectLabel: string;
  classLabel: string;
  classes: readonly number[];
  filename: string;
  href: string;
  bytes: number;
  questions: number;
};

export type SamplePaperSubject = {
  id: SamplePaperSubjectId;
  label: string;
  description: string;
  questionBands: string;
  marking: string;
  classRange: string;
  arrangement: string;
  classes: readonly number[];
};

const ENGLISH = "English Olympiad";
const MATHEMATICS = "Mathematics Olympiad";
const FUTURE_TECH = "Future Tech Olympiad";

const MARKING = "Each correct answer carries 1 mark. There is no negative marking.";

function paper(
  subject: SamplePaperSubjectId,
  subjectLabel: string,
  classes: readonly number[],
  classLabel: string,
  filename: string,
  bytes: number,
  questions: number,
): SamplePaper {
  return {
    id: `${subject}-${classes.join("-")}`,
    subject,
    subjectLabel,
    classLabel,
    classes,
    filename,
    href: `/sample-papers/${subject}/${filename}`,
    bytes,
    questions,
  };
}

export const SAMPLE_PAPERS: readonly SamplePaper[] = [
  paper("english", ENGLISH, [3], "Class 3", "english-class-3-sample-paper.pdf", 1599545, 40),
  paper("english", ENGLISH, [4], "Class 4", "english-class-4-sample-paper.pdf", 1600165, 40),
  paper("english", ENGLISH, [5], "Class 5", "english-class-5-sample-paper.pdf", 1600282, 40),
  paper("english", ENGLISH, [6], "Class 6", "english-class-6-sample-paper.pdf", 1601301, 45),
  paper("english", ENGLISH, [7], "Class 7", "english-class-7-sample-paper.pdf", 1604213, 45),
  paper("english", ENGLISH, [8], "Class 8", "english-class-8-sample-paper.pdf", 1604031, 45),
  paper("english", ENGLISH, [9], "Class 9", "english-class-9-sample-paper.pdf", 1606596, 50),
  paper("english", ENGLISH, [10], "Class 10", "english-class-10-sample-paper.pdf", 1607369, 50),
  paper("mathematics", MATHEMATICS, [3], "Class 3", "mathematics-class-3-sample-paper.pdf", 1598444, 40),
  paper("mathematics", MATHEMATICS, [4], "Class 4", "mathematics-class-4-sample-paper.pdf", 1598678, 40),
  paper("mathematics", MATHEMATICS, [5], "Class 5", "mathematics-class-5-sample-paper.pdf", 1598604, 40),
  paper("mathematics", MATHEMATICS, [6], "Class 6", "mathematics-class-6-sample-paper.pdf", 1618783, 50),
  paper("mathematics", MATHEMATICS, [7], "Class 7", "mathematics-class-7-sample-paper.pdf", 1882372, 50),
  paper("mathematics", MATHEMATICS, [8], "Class 8", "mathematics-class-8-sample-paper.pdf", 1605299, 50),
  paper("mathematics", MATHEMATICS, [9], "Class 9", "mathematics-class-9-sample-paper.pdf", 1608386, 50),
  paper("mathematics", MATHEMATICS, [10], "Class 10", "mathematics-class-10-sample-paper.pdf", 1710307, 50),
  paper("future-tech", FUTURE_TECH, [6, 7, 8], "Classes 6–8", "future-tech-classes-6-8-sample-paper.pdf", 1605466, 40),
  paper("future-tech", FUTURE_TECH, [9, 10], "Classes 9–10", "future-tech-classes-9-10-sample-paper.pdf", 1606075, 50),
];

export const SAMPLE_PAPER_SUBJECTS: readonly SamplePaperSubject[] = [
  {
    id: "english",
    label: ENGLISH,
    description: "Reading, grammar, and vocabulary multiple-choice questions for one class.",
    questionBands: "Classes 3–5 have 40 questions. Classes 6–8 have 45 questions. Classes 9–10 have 50 questions.",
    marking: MARKING,
    classRange: "Classes 3–10",
    arrangement: "One PDF for each class.",
    classes: [3, 4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "mathematics",
    label: MATHEMATICS,
    description: "Multiple-choice mathematics questions for one class.",
    questionBands: "Classes 3–5 have 40 questions. Classes 6–10 have 50 questions.",
    marking: MARKING,
    classRange: "Classes 3–10",
    arrangement: "One PDF for each class.",
    classes: [3, 4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "future-tech",
    label: FUTURE_TECH,
    description: "Multiple-choice IoT questions shared by a class group. The Classes 6–8 paper covers IoT and Arduino. The Classes 9–10 paper covers IoT, Arduino, ESP32, and Raspberry Pi.",
    questionBands: "Classes 6–8 have 40 questions. Classes 9–10 have 50 questions.",
    marking: MARKING,
    classRange: "Classes 6–10",
    arrangement: "One common PDF for Classes 6–8 and one common PDF for Classes 9–10.",
    classes: [6, 7, 8, 9, 10],
  },
];

const NOTICE_BLOCKED_PREFIXES = ["/schools/register", "/sample-papers"] as const;

export function papersForSubject(subject: SamplePaperSubjectId): readonly SamplePaper[] {
  return SAMPLE_PAPERS.filter((item) => item.subject === subject);
}

export function resolveSamplePaper(subject: SamplePaperSubjectId, classNumber: number): SamplePaper | undefined {
  return SAMPLE_PAPERS.find((item) => item.subject === subject && item.classes.includes(classNumber));
}

export function formatSamplePaperSize(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function samplePaperNoticeAllowed(pathname: string): boolean {
  if (pathname === "/learn" || pathname.startsWith("/learn/")) return false;
  return !NOTICE_BLOCKED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
