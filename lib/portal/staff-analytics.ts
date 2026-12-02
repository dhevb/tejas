/**
 * Phase D — academic analytics aggregation (pure).
 *
 * Operates on normalised attempt inputs so the file and Supabase stores (and
 * tests) share one implementation. QA/content-test attempts are always
 * counted separately and never inflate learner averages.
 */

export type AnalyticsAttemptInput = {
  studentId: string;
  studentName: string;
  classLevel: number;
  qa: boolean;
  testId: string;
  bookId: string;
  status: "open" | "submitted" | "expired";
  score: number | null;
  maxScore: number;
  answers: Record<string, string>;
  startedAt: string;
  submittedAt: string | null;
};

export type AnalyticsTestInfo = {
  testId: string;
  title: string;
  bookId: string;
  questions: { number: number; correct: string }[];
};

function pct(score: number, maxScore: number): number | null {
  if (maxScore <= 0) return null;
  return Math.round((score / maxScore) * 1000) / 10;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export type AnalyticsSummary = {
  totalAttempts: number;
  submitted: number;
  expired: number;
  uniqueStudents: number;
  learnerSubmitted: number;
  learnerAveragePct: number | null;
  qaAttempts: number;
  qaSubmitted: number;
};

export function summariseAttempts(attempts: AnalyticsAttemptInput[]): AnalyticsSummary {
  const submitted = attempts.filter((attempt) => attempt.status === "submitted");
  const learnerScores = submitted
    .filter((attempt) => !attempt.qa && attempt.score !== null)
    .map((attempt) => pct(attempt.score as number, attempt.maxScore))
    .filter((value): value is number => value !== null);
  return {
    totalAttempts: attempts.length,
    submitted: submitted.length,
    expired: attempts.filter((attempt) => attempt.status === "expired").length,
    uniqueStudents: new Set(attempts.map((attempt) => attempt.studentId)).size,
    learnerSubmitted: submitted.filter((attempt) => !attempt.qa).length,
    learnerAveragePct: average(learnerScores),
    qaAttempts: attempts.filter((attempt) => attempt.qa).length,
    qaSubmitted: submitted.filter((attempt) => attempt.qa).length,
  };
}

export type TestReportRow = {
  testId: string;
  attempts: number;
  submitted: number;
  uniqueStudents: number;
  averageScorePct: number | null;
  qaSubmitted: number;
};

export function testReports(attempts: AnalyticsAttemptInput[]): TestReportRow[] {
  const byTest = new Map<string, TestReportRow & { scores: number[]; students: Set<string> }>();
  for (const attempt of attempts) {
    const row =
      byTest.get(attempt.testId) ??
      { testId: attempt.testId, attempts: 0, submitted: 0, uniqueStudents: 0, averageScorePct: null, qaSubmitted: 0, scores: [], students: new Set<string>() };
    row.attempts += 1;
    row.students.add(attempt.studentId);
    if (attempt.status === "submitted") {
      row.submitted += 1;
      if (attempt.qa) row.qaSubmitted += 1;
      else if (attempt.score !== null) {
        const value = pct(attempt.score, attempt.maxScore);
        if (value !== null) row.scores.push(value);
      }
    }
    byTest.set(attempt.testId, row);
  }
  return [...byTest.values()]
    .map(({ scores, students, ...row }) => ({ ...row, uniqueStudents: students.size, averageScorePct: average(scores) }))
    .sort((a, b) => b.submitted - a.submitted || b.attempts - a.attempts || a.testId.localeCompare(b.testId));
}

export type QuestionErrorRow = {
  number: number;
  attempted: number;
  correct: number;
  wrong: number;
  blank: number;
  errorRatePct: number;
};

/** Question-level error analysis over submitted, non-QA attempts of one test. */
export function questionErrors(
  attempts: AnalyticsAttemptInput[],
  test: AnalyticsTestInfo,
): QuestionErrorRow[] {
  const submitted = attempts.filter(
    (attempt) => attempt.testId === test.testId && attempt.status === "submitted" && !attempt.qa,
  );
  return test.questions
    .map((question) => {
      let correct = 0;
      let wrong = 0;
      let blank = 0;
      for (const attempt of submitted) {
        const chosen = attempt.answers[String(question.number)];
        if (chosen === undefined || chosen === null || chosen === "") blank += 1;
        else if (chosen === question.correct) correct += 1;
        else wrong += 1;
      }
      const attempted = submitted.length;
      return {
        number: question.number,
        attempted,
        correct,
        wrong,
        blank,
        errorRatePct: attempted === 0 ? 0 : Math.round(((wrong + blank) / attempted) * 1000) / 10,
      };
    })
    .sort((a, b) => b.errorRatePct - a.errorRatePct || a.number - b.number);
}

export type ClassReportRow = {
  classLevel: number;
  students: number;
  attempts: number;
  submitted: number;
  averageScorePct: number | null;
};

export function classReports(attempts: AnalyticsAttemptInput[]): ClassReportRow[] {
  const byClass = new Map<number, ClassReportRow & { scores: number[]; studentSet: Set<string> }>();
  for (const attempt of attempts) {
    if (attempt.qa) continue;
    const row =
      byClass.get(attempt.classLevel) ??
      { classLevel: attempt.classLevel, students: 0, attempts: 0, submitted: 0, averageScorePct: null, scores: [], studentSet: new Set<string>() };
    row.attempts += 1;
    row.studentSet.add(attempt.studentId);
    if (attempt.status === "submitted" && attempt.score !== null) {
      row.submitted += 1;
      const value = pct(attempt.score, attempt.maxScore);
      if (value !== null) row.scores.push(value);
    }
    byClass.set(attempt.classLevel, row);
  }
  return [...byClass.values()]
    .map(({ scores, studentSet, ...row }) => ({ ...row, students: studentSet.size, averageScorePct: average(scores) }))
    .sort((a, b) => a.classLevel - b.classLevel);
}

export type StudentReportRow = {
  studentId: string;
  studentName: string;
  classLevel: number;
  qa: boolean;
  attempts: number;
  submitted: number;
  averageScorePct: number | null;
  lastActivity: string | null;
};

export function studentReports(attempts: AnalyticsAttemptInput[]): StudentReportRow[] {
  const byStudent = new Map<string, StudentReportRow & { scores: number[] }>();
  for (const attempt of attempts) {
    const row =
      byStudent.get(attempt.studentId) ??
      {
        studentId: attempt.studentId,
        studentName: attempt.studentName,
        classLevel: attempt.classLevel,
        qa: attempt.qa,
        attempts: 0,
        submitted: 0,
        averageScorePct: null,
        lastActivity: null,
        scores: [],
      };
    row.attempts += 1;
    const activity = attempt.submittedAt ?? attempt.startedAt;
    if (activity && (row.lastActivity === null || activity > row.lastActivity)) row.lastActivity = activity;
    if (attempt.status === "submitted") {
      row.submitted += 1;
      if (attempt.score !== null) {
        const value = pct(attempt.score, attempt.maxScore);
        if (value !== null) row.scores.push(value);
      }
    }
    byStudent.set(attempt.studentId, row);
  }
  return [...byStudent.values()]
    .map(({ scores, ...row }) => ({ ...row, averageScorePct: average(scores) }))
    .sort((a, b) => b.submitted - a.submitted || a.studentName.localeCompare(b.studentName));
}

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function analyticsCsv(
  report: "tests" | "questions" | "classes" | "students",
  data: {
    tests?: (TestReportRow & { title: string })[];
    questions?: (QuestionErrorRow & { testId: string })[];
    classes?: ClassReportRow[];
    students?: StudentReportRow[];
  },
): string {
  if (report === "tests") {
    const lines = ["test_id,title,attempts,submitted,unique_students,average_score_pct,qa_submitted"];
    for (const row of data.tests ?? []) lines.push([row.testId, row.title, row.attempts, row.submitted, row.uniqueStudents, row.averageScorePct ?? "", row.qaSubmitted].map(csvCell).join(","));
    return lines.join("\n") + "\n";
  }
  if (report === "questions") {
    const lines = ["test_id,question_number,submitted_attempts,correct,wrong,blank,error_rate_pct"];
    for (const row of data.questions ?? []) lines.push([row.testId, row.number, row.attempted, row.correct, row.wrong, row.blank, row.errorRatePct].map(csvCell).join(","));
    return lines.join("\n") + "\n";
  }
  if (report === "classes") {
    const lines = ["class,students,attempts,submitted,average_score_pct"];
    for (const row of data.classes ?? []) lines.push([row.classLevel, row.students, row.attempts, row.submitted, row.averageScorePct ?? ""].map(csvCell).join(","));
    return lines.join("\n") + "\n";
  }
  const lines = ["student_id,student_name,class,qa_account,attempts,submitted,average_score_pct,last_activity"];
  for (const row of data.students ?? []) lines.push([row.studentId, row.studentName, row.classLevel, row.qa ? "yes" : "no", row.attempts, row.submitted, row.averageScorePct ?? "", row.lastActivity ?? ""].map(csvCell).join(","));
  return lines.join("\n") + "\n";
}
