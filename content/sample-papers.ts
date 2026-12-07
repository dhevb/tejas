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
};

export type SamplePaperSubject = {
  id: SamplePaperSubjectId;
  label: string;
  description: string;
  classRange: string;
  arrangement: string;
  classes: readonly number[];
};

const ENGLISH = "English Olympiad";
const MATHEMATICS = "Mathematics Olympiad";
const FUTURE_TECH = "Future Tech Olympiad";

function paper(
  subject: SamplePaperSubjectId,
  subjectLabel: string,
  classes: readonly number[],
  classLabel: string,
  filename: string,
  bytes: number,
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
  };
}

export const SAMPLE_PAPERS: readonly SamplePaper[] = [
  paper("english", ENGLISH, [3], "Class 3", "english-class-3-sample-paper.pdf", 1599545),
  paper("english", ENGLISH, [4], "Class 4", "english-class-4-sample-paper.pdf", 1600165),
  paper("english", ENGLISH, [5], "Class 5", "english-class-5-sample-paper.pdf", 1600282),
  paper("english", ENGLISH, [6], "Class 6", "english-class-6-sample-paper.pdf", 1601301),
  paper("english", ENGLISH, [7], "Class 7", "english-class-7-sample-paper.pdf", 1604213),
  paper("english", ENGLISH, [8], "Class 8", "english-class-8-sample-paper.pdf", 1604031),
  paper("english", ENGLISH, [9], "Class 9", "english-class-9-sample-paper.pdf", 1606596),
  paper("english", ENGLISH, [10], "Class 10", "english-class-10-sample-paper.pdf", 1607369),
  paper("mathematics", MATHEMATICS, [3], "Class 3", "mathematics-class-3-sample-paper.pdf", 1598444),
  paper("mathematics", MATHEMATICS, [4], "Class 4", "mathematics-class-4-sample-paper.pdf", 1598678),
  paper("mathematics", MATHEMATICS, [5], "Class 5", "mathematics-class-5-sample-paper.pdf", 1598604),
  paper("mathematics", MATHEMATICS, [6], "Class 6", "mathematics-class-6-sample-paper.pdf", 1618783),
  paper("mathematics", MATHEMATICS, [7], "Class 7", "mathematics-class-7-sample-paper.pdf", 1882372),
  paper("mathematics", MATHEMATICS, [8], "Class 8", "mathematics-class-8-sample-paper.pdf", 1605299),
  paper("mathematics", MATHEMATICS, [9], "Class 9", "mathematics-class-9-sample-paper.pdf", 1608386),
  paper("mathematics", MATHEMATICS, [10], "Class 10", "mathematics-class-10-sample-paper.pdf", 1710307),
  paper("future-tech", FUTURE_TECH, [6, 7, 8], "Classes 6–8", "future-tech-classes-6-8-sample-paper.pdf", 1605466),
  paper("future-tech", FUTURE_TECH, [9, 10], "Classes 9–10", "future-tech-classes-9-10-sample-paper.pdf", 1606075),
];

export const SAMPLE_PAPER_SUBJECTS: readonly SamplePaperSubject[] = [
  {
    id: "english",
    label: ENGLISH,
    description: "Reading, vocabulary, grammar, and short writing tasks for one class.",
    classRange: "Classes 3–10",
    arrangement: "One PDF for each class.",
    classes: [3, 4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "mathematics",
    label: MATHEMATICS,
    description: "Number sense, geometry, patterns, and reasoning for one class.",
    classRange: "Classes 3–10",
    arrangement: "One PDF for each class.",
    classes: [3, 4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "future-tech",
    label: FUTURE_TECH,
    description: "Digital literacy and computational thinking, shared across a class group.",
    classRange: "Classes 6–10",
    arrangement: "One common PDF for Classes 6–8 and one common PDF for Classes 9–10.",
    classes: [6, 7, 8, 9, 10],
  },
];

const NOTICE_BLOCKED_PREFIXES = [
  "/learn/login",
  "/learn/register",
  "/learn/pay",
  "/learn/staff",
  "/schools/register",
  "/sample-papers",
] as const;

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
  return !NOTICE_BLOCKED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
