import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import {
  analyticsCsv,
  classReports,
  questionErrors,
  studentReports,
  summariseAttempts,
  testReports,
  type AnalyticsAttemptInput,
  type AnalyticsTestInfo,
} from "@/lib/portal/staff-analytics";
import {
  portalPersistence,
  readStudent,
  registerStudent,
  reportPayment,
  reviewPayment,
  setPublication,
  staffAnalyticsData,
  startAttempt,
  submitAttempt,
} from "@/lib/portal/store";

const TEST_INFO: AnalyticsTestInfo = {
  testId: "t1",
  title: "Test One",
  bookId: "b1",
  questions: [
    { number: 1, correct: "A" },
    { number: 2, correct: "B" },
    { number: 3, correct: "C" },
  ],
};

function attempt(partial: Partial<AnalyticsAttemptInput>): AnalyticsAttemptInput {
  return {
    studentId: "s1",
    studentName: "Learner One",
    classLevel: 6,
    qa: false,
    testId: "t1",
    bookId: "b1",
    status: "submitted",
    score: 2,
    maxScore: 3,
    answers: { "1": "A", "2": "B", "3": "A" },
    startedAt: "2026-12-01T00:00:00.000Z",
    submittedAt: "2026-12-01T00:10:00.000Z",
    ...partial,
  };
}

test("summary separates QA attempts from learner averages", () => {
  const attempts = [
    attempt({}),
    attempt({ studentId: "s2", studentName: "Qa Account", qa: true, score: 3 }),
    attempt({ studentId: "s3", studentName: "Learner Two", status: "expired", score: null }),
  ];
  const summary = summariseAttempts(attempts);
  assert.equal(summary.totalAttempts, 3);
  assert.equal(summary.submitted, 2);
  assert.equal(summary.expired, 1);
  assert.equal(summary.learnerSubmitted, 1);
  assert.equal(summary.learnerAveragePct, 66.7);
  assert.equal(summary.qaAttempts, 1);
  assert.equal(summary.qaSubmitted, 1);
});

test("test and class reports aggregate learners only", () => {
  const attempts = [
    attempt({}),
    attempt({ studentId: "s2", studentName: "Learner Two", score: 3, answers: { "1": "A", "2": "B", "3": "C" } }),
    attempt({ studentId: "s9", studentName: "Qa", qa: true, score: 0, classLevel: 9 }),
  ];
  const [testRow] = testReports(attempts);
  assert.equal(testRow.attempts, 3);
  assert.equal(testRow.submitted, 3);
  assert.equal(testRow.qaSubmitted, 1);
  // Per-attempt percentages are rounded first: 2/3 -> 66.7, 3/3 -> 100; mean = 83.4.
  assert.equal(testRow.averageScorePct, 83.4);
  const classes = classReports(attempts);
  assert.equal(classes.length, 1);
  assert.equal(classes[0].classLevel, 6);
  assert.equal(classes[0].students, 2);
});

test("question errors rank blank and wrong answers, QA excluded", () => {
  const attempts = [
    attempt({}),
    attempt({ studentId: "s2", studentName: "Learner Two", answers: { "1": "A", "2": "A" } }),
    attempt({ studentId: "s9", studentName: "Qa", qa: true, answers: { "1": "B", "2": "B", "3": "B" } }),
  ];
  const rows = questionErrors(attempts, TEST_INFO);
  assert.equal(rows.length, 3);
  // Q3: one wrong (A), one blank -> 100% errors. Q2: one right, one wrong -> 50%. Q1: two right -> 0%.
  assert.deepEqual(
    rows.map((row) => [row.number, row.errorRatePct]),
    [
      [3, 100],
      [2, 50],
      [1, 0],
    ],
  );
  assert.equal(rows[0].blank, 1);
  assert.equal(rows[0].wrong, 1);
});

test("student reports track last activity and CSV escapes names", () => {
  const attempts = [
    attempt({ studentName: 'Learner, "One"' }),
    attempt({ status: "open", score: null, submittedAt: null, startedAt: "2026-12-02T00:00:00.000Z" }),
  ];
  const [row] = studentReports(attempts);
  assert.equal(row.attempts, 2);
  assert.equal(row.submitted, 1);
  assert.equal(row.lastActivity, "2026-12-02T00:00:00.000Z");
  const csv = analyticsCsv("students", { students: [row] });
  assert.match(csv, /"Learner, ""One"""/);
});

async function withPortalFile<T>(work: () => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-analytics-"));
  const previous = {
    store: process.env.TEJAS_PORTAL_STORE,
    dir: process.env.TEJAS_PORTAL_DATA_DIR,
    vercel: process.env.VERCEL,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  process.env.TEJAS_PORTAL_STORE = "file";
  process.env.TEJAS_PORTAL_DATA_DIR = dir;
  delete process.env.VERCEL;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    assert.equal(portalPersistence(), "file");
    return await work();
  } finally {
    await rm(dir, { recursive: true, force: true });
    if (previous.store === undefined) delete process.env.TEJAS_PORTAL_STORE;
    else process.env.TEJAS_PORTAL_STORE = previous.store;
    if (previous.dir === undefined) delete process.env.TEJAS_PORTAL_DATA_DIR;
    else process.env.TEJAS_PORTAL_DATA_DIR = previous.dir;
    if (previous.vercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous.vercel;
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
  }
}

test("file store analytics reflect a real submitted attempt", async () => {
  await withPortalFile(async () => {
    const created = await registerStudent({
      fullName: "Analytics Student",
      parentName: "Analytics Parent",
      mobile: "9812345701",
      email: "analytics@example.test",
      schoolName: "Analytics School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 5,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.equal((await reportPayment(created.student.id, "UTRANALYTICS01")).ok, true);
    assert.equal((await reviewPayment({ actor: "owner", studentId: created.student.id, bookId: "mat-class-05", decision: "verified", note: "Bank credit checked." })).ok, true);
    assert.equal((await setPublication({ actor: "owner", kind: "book", id: "mat-class-05", status: "published", reason: "Publish for analytics test." })).ok, true);
    assert.equal((await setPublication({ actor: "owner", kind: "test", id: "mat-c05-mt01", status: "published", reason: "Publish for analytics test." })).ok, true);
    const student = await readStudent(created.student.id);
    assert.ok(student);
    if (!student) return;
    const started = await startAttempt(student, "mat-c05-mt01");
    assert.equal(started.ok, true);
    if (!started.ok) return;
    const answers = Object.fromEntries(started.questions.map((question) => [String(question.number), "A"]));
    assert.equal((await submitAttempt(student, started.attemptId, answers)).ok, true);

    const { attempts, tests } = await staffAnalyticsData();
    assert.equal(attempts.length, 1);
    assert.equal(attempts[0].qa, false);
    const summary = summariseAttempts(attempts);
    assert.equal(summary.learnerSubmitted, 1);
    const info = tests.find((item) => item.testId === "mat-c05-mt01");
    assert.ok(info);
    if (!info) return;
    const errors = questionErrors(attempts, info);
    assert.equal(errors.length, info.questions.length);
    assert.equal(errors.reduce((sum, row) => sum + row.correct + row.wrong + row.blank, 0), info.questions.length);
  });
});
