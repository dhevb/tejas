import { randomUUID } from "node:crypto";
import { loadCatalog } from "@/lib/portal/catalog.server";
import {
  decideOpenAttemptInsertConflict,
  interpretExpireOpenPatch,
  pickCanonicalOpenAttempt,
  timeValidOpenAttempts,
} from "@/lib/portal/attempt-open-integrity";
import { isContentQaStudent, retakesAllowedFor } from "@/lib/portal/content-qa";
import { collectAllPages } from "@/lib/portal/staff-paid-export";
import { planStreamCorrection } from "@/lib/portal/staff-stream-correction";
import { deriveQualityFlags } from "@/lib/portal/staff-quality";
import {
  booksForContentQa,
  contentChecked,
  decideAccess,
  publicationOf,
  quoteFee,
  quoteFeesForStreams,
  scoreAnswers,
  testsForBook,
  toPublicQuestion,
  uniqueStreamIds,
  type PublicationStatus,
} from "@/lib/portal/model";
import {
  enrolledStreamIds,
  isBookPaidByStreamEntitlement,
  isMockTestPaidByStreamEntitlement,
  libraryBooks,
  paidStreamIds,
} from "@/lib/portal/entitlement-access";
import { hashPassword, passwordMatches } from "@/lib/portal/session";
import {
  findRedeemableReset,
  hashResetToken,
  maskMobile,
  newResetToken,
  RESET_TOKEN_TTL_MINUTES,
} from "@/lib/portal/staff-password-reset";

const DUMMY_PASSWORD_SALT = "0".repeat(32);
const DUMMY_PASSWORD_HASH = hashPassword("tejas-timing-equalisation", DUMMY_PASSWORD_SALT).hash;
import { PortalUnavailable, schemaMissing, supabaseRest } from "@/lib/portal/supabase-rest";
import { streamById, type StreamId } from "@/lib/registration/schema";
import type { Attempt, AuditEvent, DashboardPurchaseOption, PaymentState, PortalStudent, PublicStudent } from "@/lib/portal/store";

function rows(json: unknown): Record<string, unknown>[] {
  if (!Array.isArray(json)) return [];
  return json.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object");
}

function asText(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function publicStudent(student: PortalStudent): PublicStudent {
  return {
    id: student.id,
    fullName: student.fullName,
    parentName: student.parentName,
    mobile: student.mobile,
    email: student.email,
    schoolName: student.schoolName,
    streamId: student.streamId,
    streamName: streamById(student.streamId).name,
    classLevel: student.classLevel,
    contentQa: isContentQaStudent(student),
  };
}

function studentFrom(row: Record<string, unknown>): PortalStudent | null {
  const streamId = row.stream_id;
  if (streamId !== "english" && streamId !== "mathematics" && streamId !== "technology") return null;
  if (typeof row.id !== "string" || typeof row.full_name !== "string" || typeof row.email !== "string") return null;
  if (typeof row.class_level !== "number") return null;
  return {
    id: row.id,
    createdAt: asText(row.created_at) ?? new Date().toISOString(),
    fullName: row.full_name,
    parentName: asText(row.parent_name) ?? "",
    mobile: asText(row.mobile) ?? "",
    email: row.email,
    schoolName: asText(row.school_name) ?? "",
    passwordHash: typeof row.password_hash === "string" ? row.password_hash : "",
    passwordSalt: asText(row.password_salt) ?? "",
    streamId,
    classLevel: row.class_level,
    sessionVersion: typeof row.session_version === "number" ? row.session_version : 1,
  };
}

async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
  const result = await supabaseRest(`/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(args),
  });
  if (schemaMissing(result.status, result.json) || (result.status === 404 && result.json && typeof result.json === "object" && (result.json as { code?: string }).code === "PGRST202")) {
    throw new PortalUnavailable("The student portal tables are not ready.");
  }
  if (result.status >= 400) {
    const code = result.json && typeof result.json === "object" && "code" in result.json ? String((result.json as { code?: string }).code) : "";
    const error = new Error(code || "database");
    (error as Error & { status?: number; code?: string }).status = result.status;
    (error as Error & { code?: string }).code = code;
    throw error;
  }
  return result.json;
}

function messageFor(error: unknown, fallback: string): string {
  if (error instanceof PortalUnavailable) return error.message;
  const code = error && typeof error === "object" && "code" in error ? String((error as { code?: string }).code) : "";
  if (code === "23505") return "An account with this email already exists.";
  if (code === "23514") return "Select a class offered for this stream.";
  return fallback;
}

export async function remoteRegister(input: {
  fullName: string;
  parentName: string;
  mobile: string;
  email: string;
  schoolName: string;
  password: string;
  streamId: StreamId;
  classLevel: number;
}): Promise<{ ok: true; student: PublicStudent } | { ok: false; error: string }> {
  const password = hashPassword(input.password);
  const quote = quoteFee(loadCatalog(), input.streamId, input.classLevel);
  try {
    const id = await rpc("tejas_learn_register_student", {
      p_full_name: input.fullName,
      p_parent_name: input.parentName,
      p_mobile: input.mobile,
      p_email: input.email,
      p_school_name: input.schoolName,
      p_password_hash: password.hash,
      p_password_salt: password.salt,
      p_stream_id: input.streamId,
      p_class_level: input.classLevel,
      p_book_id: quote.status === "payable" ? quote.bookId : null,
      p_amount: quote.status === "payable" ? quote.amountInr : 0,
      p_included: quote.status === "payable" ? quote.includedMockTests : 0,
    });
    if (typeof id !== "string") return { ok: false, error: "The account could not be created." };
    const student = await remoteReadStudent(id);
    if (!student) return { ok: false, error: "The account could not be created." };
    return { ok: true, student: publicStudent(student) };
  } catch (error) {
    return { ok: false, error: messageFor(error, "The account could not be created.") };
  }
}

export async function remoteAuthenticate(email: string, password: string): Promise<{ ok: true; student: PublicStudent } | { ok: false; error: string; unavailable?: boolean }> {
  try {
    const result = await supabaseRest(`/rest/v1/tejas_learn_students?email=eq.${encodeURIComponent(email)}&select=id,full_name,parent_name,mobile,email,school_name,password_hash,password_salt,stream_id,class_level,session_version,created_at`, { method: "GET" });
    if (schemaMissing(result.status, result.json)) return { ok: false, error: "The student portal tables are not ready.", unavailable: true };
    if (result.status !== 200) return { ok: false, error: "The student portal database is not available.", unavailable: true };
    const student = studentFrom(rows(result.json)[0] ?? {});
    if (!student) {
      // Timing equalisation: unknown emails pay the same scrypt cost.
      passwordMatches(password, DUMMY_PASSWORD_SALT, DUMMY_PASSWORD_HASH);
      return { ok: false, error: "The email or password was not accepted." };
    }
    if (!passwordMatches(password, student.passwordSalt, student.passwordHash)) return { ok: false, error: "The email or password was not accepted." };
    return { ok: true, student: publicStudent(student) };
  } catch (error) {
    if (error instanceof PortalUnavailable) return { ok: false, error: error.message, unavailable: true };
    return { ok: false, error: "The student portal database is not available.", unavailable: true };
  }
}

export async function remoteReadStudent(id: string): Promise<PortalStudent | null> {
  const result = await supabaseRest(`/rest/v1/tejas_learn_students?id=eq.${encodeURIComponent(id)}&select=id,full_name,parent_name,mobile,email,school_name,password_hash,password_salt,stream_id,class_level,session_version,created_at`, { method: "GET" });
  if (schemaMissing(result.status, result.json)) throw new PortalUnavailable("The student portal tables are not ready.");
  if (result.status !== 200) throw new PortalUnavailable();
  return studentFrom(rows(result.json)[0] ?? {});
}

export async function remoteRotateSession(studentId: string): Promise<number | null> {
  try {
    const version = await rpc("tejas_learn_rotate_session", { p_student: studentId });
    return typeof version === "number" ? version : null;
  } catch (error) {
    if (error instanceof PortalUnavailable) throw error;
    return null;
  }
}

export async function remoteUpdateProfile(studentId: string, patch: Record<string, unknown>): Promise<{ ok: true; student: PublicStudent } | { ok: false; error: string }> {
  const result = await supabaseRest(`/rest/v1/tejas_learn_students?id=eq.${encodeURIComponent(studentId)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", prefer: "return=representation" },
    body: JSON.stringify(patch),
  });
  if (result.status !== 200) return { ok: false, error: "The account could not be updated." };
  const student = studentFrom(rows(result.json)[0] ?? {});
  if (!student) return { ok: false, error: "Account not found." };
  return { ok: true, student: publicStudent(student) };
}

export async function remoteCorrect(input: {
  actor: string;
  studentId: string;
  streamId: StreamId;
  classLevel: number;
  bookId: string | null;
  amountInr: number;
  includedMockTests: number;
  reason: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await rpc("tejas_learn_correct_registration", {
      p_student: input.studentId,
      p_stream: input.streamId,
      p_class: input.classLevel,
      p_book: input.bookId,
      p_amount: input.amountInr,
      p_included: input.includedMockTests,
      p_actor: input.actor,
      p_reason: input.reason,
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageFor(error, "The correction could not be saved.") };
  }
}

export async function remoteCorrectStudentEmail(input: {
  actor: string;
  studentId: string;
  newEmail: string;
  reason: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await rpc("tejas_learn_correct_email", {
      p_student: input.studentId,
      p_email: input.newEmail,
      p_actor: input.actor,
      p_reason: input.reason,
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageFor(error, "The email correction could not be saved.") };
  }
}

export async function remoteReportPayment(studentId: string, bookId: string, reference: string, amountInr: number): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await rpc("tejas_learn_report_payment", { p_student: studentId, p_book: bookId, p_reference: reference, p_amount: amountInr });
    return { ok: true };
  } catch {
    return { ok: false, error: "The payment reference could not be saved." };
  }
}

export async function remoteReviewPayment(input: { actor: string; studentId: string; bookId: string; decision: "verified" | "rejected"; note: string }): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await rpc("tejas_learn_review_payment", {
      p_student: input.studentId,
      p_book: input.bookId,
      p_decision: input.decision,
      p_actor: input.actor,
      p_note: input.note,
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "No reported payment exists for this e-book." };
  }
}

export async function remoteSetPublication(input: { actor: string; kind: "book" | "test"; id: string; status: PublicationStatus; reason: string }): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await rpc("tejas_learn_set_publication", {
      p_kind: input.kind,
      p_item: input.id,
      p_status: input.status,
      p_actor: input.actor,
      p_reason: input.reason,
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageFor(error, "The publication status could not be saved.") };
  }
}

export async function remotePublicationMap(): Promise<{ books: Record<string, PublicationStatus>; tests: Record<string, PublicationStatus> }> {
  const result = await supabaseRest("/rest/v1/tejas_learn_publication?select=kind,item_id,publication_status", { method: "GET" });
  if (schemaMissing(result.status, result.json)) return { books: {}, tests: {} };
  if (result.status !== 200) throw new PortalUnavailable();
  const books: Record<string, PublicationStatus> = {};
  const tests: Record<string, PublicationStatus> = {};
  for (const row of rows(result.json)) {
    const status = row.publication_status === "published" ? "published" : "awaiting_approval";
    if (row.kind === "book" && typeof row.item_id === "string") books[row.item_id] = status;
    if (row.kind === "test" && typeof row.item_id === "string") tests[row.item_id] = status;
  }
  return { books, tests };
}

export async function remoteEntitlementRows(studentId: string): Promise<{ bookId: string; status: string }[]> {
  const result = await supabaseRest(`/rest/v1/tejas_learn_entitlements?student_id=eq.${encodeURIComponent(studentId)}&select=book_id,status`, { method: "GET" });
  if (result.status !== 200) throw new PortalUnavailable();
  return rows(result.json)
    .map((row) => ({
      bookId: typeof row.book_id === "string" ? row.book_id : "",
      status: typeof row.status === "string" ? row.status : "",
    }))
    .filter((row) => row.bookId);
}

/** Active (non-superseded) entitlement detail for one book — used for remote UTR idempotency checks. */
export async function remoteEntitlementDetail(
  studentId: string,
  bookId: string,
): Promise<{ status: string; transactionReference: string | null } | null> {
  const result = await supabaseRest(
    `/rest/v1/tejas_learn_entitlements?student_id=eq.${encodeURIComponent(studentId)}&book_id=eq.${encodeURIComponent(bookId)}&status=neq.superseded&select=status,transaction_reference&limit=1`,
    { method: "GET" },
  );
  if (result.status !== 200) throw new PortalUnavailable();
  const row = rows(result.json)[0];
  if (!row) return null;
  return {
    status: typeof row.status === "string" ? row.status : "",
    transactionReference:
      typeof row.transaction_reference === "string" ? row.transaction_reference : null,
  };
}

/** True when the student holds any verified entitlement (drives the paid-account correction guard). */
export async function remoteHasVerifiedEntitlement(studentId: string): Promise<boolean> {
  const result = await supabaseRest(
    `/rest/v1/tejas_learn_entitlements?student_id=eq.${encodeURIComponent(studentId)}&status=eq.verified&select=id&limit=1`,
    { method: "GET" },
  );
  if (result.status !== 200) throw new PortalUnavailable();
  return rows(result.json).length > 0;
}

/**
 * Payment-safe stream correction (Master Audit Req C), remote store.
 * Same rules as the file store via the shared planner; the source payment
 * row keeps its UTR and amount — only its status may move to superseded
 * when the Owner explicitly chose not to retain the original stream.
 */
export async function remoteApplyStreamCorrection(input: {
  actor: string;
  studentId: string;
  fromStream: string;
  fromClass: number;
  toStream: string;
  toClass: number;
  targetBookId: string | null;
  includedMockTests: number;
  keepOriginal: boolean;
  reason: string;
}): Promise<{ ok: true; grantedBookId: string; sourceBookId: string } | { ok: false; error: string }> {
  const entitlements = await supabaseRest(
    `/rest/v1/tejas_learn_entitlements?student_id=eq.${encodeURIComponent(input.studentId)}&status=neq.superseded&select=id,book_id,status,amount_inr,transaction_reference,note&order=created_at.asc`,
    { method: "GET" },
  );
  if (entitlements.status !== 200) return { ok: false, error: "The correction could not be prepared." };
  const activeRows = rows(entitlements.json);
  const plan = planStreamCorrection({
    targetBookId: input.targetBookId,
    entitlements: activeRows.map((row) => ({
      bookId: String(row.book_id),
      status: String(row.status),
      amountInr: typeof row.amount_inr === "number" ? row.amount_inr : 0,
      transactionReference: asText(row.transaction_reference),
    })),
  });
  if (!plan.ok) return { ok: false, error: plan.error };
  const sourceRow = activeRows.find((row) => String(row.book_id) === plan.source.bookId && String(row.status) === "verified");
  const inserted = await supabaseRest("/rest/v1/tejas_learn_entitlements", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({
      student_id: input.studentId,
      book_id: plan.targetBookId,
      amount_inr: 49,
      included_mock_tests: input.includedMockTests,
      mock_test_amount_inr: 0,
      status: "verified",
      transaction_reference: null,
      verified_by: input.actor,
      verified_at: new Date().toISOString(),
      note: `Owner stream correction: covered by the verified payment on ${plan.source.bookId}${plan.sourceIsCombined ? " (combined payment above ₹49)" : ""}. Not a new payment.`,
    }),
  });
  if (inserted.status !== 201 && inserted.status !== 200) return { ok: false, error: "The correction could not be saved." };
  if (!input.keepOriginal && sourceRow) {
    const previousNote = asText(sourceRow.note) ?? "";
    const superseded = await supabaseRest(`/rest/v1/tejas_learn_entitlements?id=eq.${encodeURIComponent(String(sourceRow.id))}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify({
        status: "superseded",
        note: `${previousNote ? `${previousNote} ` : ""}Re-allocated by Owner stream correction to ${plan.targetBookId}; payment history preserved.`,
      }),
    });
    if (superseded.status !== 200 && superseded.status !== 204) return { ok: false, error: "The correction could not be saved." };
  }
  const studentPatch = await supabaseRest(`/rest/v1/tejas_learn_students?id=eq.${encodeURIComponent(input.studentId)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({ stream_id: input.toStream, class_level: input.toClass }),
  });
  if (studentPatch.status !== 200 && studentPatch.status !== 204) return { ok: false, error: "The correction could not be saved." };
  const audit = await supabaseRest("/rest/v1/tejas_learn_audit", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({
      actor: input.actor,
      action_name: "correct-stream",
      student_id: input.studentId,
      reason: input.reason,
      before_state: { streamId: input.fromStream, classLevel: input.fromClass },
      after_state: {
        streamId: input.toStream,
        classLevel: input.toClass,
        grantedBookId: plan.targetBookId,
        sourceBookId: plan.source.bookId,
        sourceIsCombined: plan.sourceIsCombined,
        keepOriginal: input.keepOriginal,
      },
    }),
  });
  if (audit.status !== 201 && audit.status !== 200) return { ok: false, error: "The correction could not be recorded." };
  return { ok: true, grantedBookId: plan.targetBookId, sourceBookId: plan.source.bookId };
}

/** Create unpaid entitlement rows for additional streams (service-role). No-op when a non-superseded row already exists. */
export async function remoteEnsureUnpaidEntitlements(
  studentId: string,
  lines: { bookId: string; amountInr: number; includedMockTests: number }[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (lines.length === 0) return { ok: true };
  const existing = await remoteEntitlementRows(studentId);
  const active = new Set(existing.filter((row) => row.status !== "superseded").map((row) => row.bookId));
  for (const line of lines) {
    if (active.has(line.bookId)) continue;
    const inserted = await supabaseRest("/rest/v1/tejas_learn_entitlements", {
      method: "POST",
      headers: { "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify({
        student_id: studentId,
        book_id: line.bookId,
        amount_inr: line.amountInr,
        included_mock_tests: line.includedMockTests,
        mock_test_amount_inr: 0,
        status: "unpaid",
      }),
    });
    if (inserted.status !== 201 && inserted.status !== 200) {
      return { ok: false, error: "Additional stream entitlements could not be prepared." };
    }
  }
  return { ok: true };
}

export async function remoteAccessFor(student: PortalStudent, bookId: string, testId?: string | null) {
  const catalog = loadCatalog();
  const publication = await remotePublicationMap();
  const contentQa = isContentQaStudent(student);
  const entitlementRows = await remoteEntitlementRows(student.id);
  const bookPublished = publicationOf(catalog.books.find((book) => book.id === bookId)?.publicationStatus ?? "awaiting_approval", publication.books[bookId]) === "published";
  const testPublished = testId
    ? publicationOf(catalog.tests.find((test) => test.id === testId)?.publicationStatus ?? "awaiting_approval", publication.tests[testId]) === "published"
    : false;
  const paid = contentQa || isBookPaidByStreamEntitlement(catalog, student.classLevel, bookId, entitlementRows);
  const mocksPaid = contentQa || isMockTestPaidByStreamEntitlement(catalog, student.classLevel, bookId, entitlementRows);
  return decideAccess({
    catalog,
    streamId: student.streamId,
    classLevel: student.classLevel,
    bookId,
    testId,
    bookPublished,
    testPublished,
    paid,
    mocksPaid,
    entitledStreamIds: contentQa
      ? uniqueStreamIds(["english", "mathematics", "technology"])
      : enrolledStreamIds(catalog, student.streamId, entitlementRows),
    contentQa,
  });
}

type AttemptRow = {
  id: string;
  studentId: string;
  testId: string;
  bookId: string;
  status: Attempt["status"];
  score: number | null;
  maxScore: number;
  answers: Record<string, string>;
  startedAt: string;
  submittedAt: string | null;
  expiresAt: string;
};

function attemptFrom(row: Record<string, unknown>): AttemptRow | null {
  if (typeof row.id !== "string" || typeof row.student_id !== "string" || typeof row.test_id !== "string") return null;
  const status = row.status === "open" || row.status === "submitted" || row.status === "expired" ? row.status : null;
  if (!status) return null;
  const answers = row.answers && typeof row.answers === "object" && !Array.isArray(row.answers) ? row.answers as Record<string, string> : {};
  return {
    id: row.id,
    studentId: row.student_id,
    testId: row.test_id,
    bookId: asText(row.book_id) ?? "",
    status,
    score: typeof row.score === "number" ? row.score : null,
    maxScore: typeof row.max_score === "number" ? row.max_score : 0,
    answers,
    startedAt: asText(row.started_at) ?? new Date().toISOString(),
    submittedAt: asText(row.submitted_at),
    expiresAt: asText(row.expires_at) ?? new Date().toISOString(),
  };
}

export async function remoteDashboard(student: PortalStudent) {
  const catalog = loadCatalog();
  const publication = await remotePublicationMap();
  const entitlements = await supabaseRest(`/rest/v1/tejas_learn_entitlements?student_id=eq.${encodeURIComponent(student.id)}&select=book_id,status,amount_inr`, { method: "GET" });
  const attempts = await supabaseRest(`/rest/v1/tejas_learn_attempts?student_id=eq.${encodeURIComponent(student.id)}&select=id,test_id,status,score,max_score,submitted_at`, { method: "GET" });
  if (entitlements.status !== 200 || attempts.status !== 200) throw new PortalUnavailable();
  const contentQa = isContentQaStudent(student);
  const quote = quoteFee(catalog, student.streamId, student.classLevel);
  const entitlementRows = rows(entitlements.json);
  const statusRows = entitlementRows.map((item) => ({
    bookId: typeof item.book_id === "string" ? item.book_id : "",
    status: typeof item.status === "string" ? item.status : "",
  })).filter((item) => item.bookId);
  const enrolled = enrolledStreamIds(catalog, student.streamId, statusRows);
  const paidStreams = contentQa ? uniqueStreamIds(["english", "mathematics", "technology"]) : paidStreamIds(catalog, student.classLevel, statusRows);
  const attemptRows = rows(attempts.json);
  const visibleBooks = contentQa ? booksForContentQa(catalog) : libraryBooks(catalog, student.streamId, student.classLevel, statusRows);
  const books = visibleBooks.map((book) => {
    const payable = quoteFee(catalog, book.streamId, student.classLevel);
    const chargeBookId = payable.status === "payable" ? payable.bookId : book.id;
    const entitlement = entitlementRows.find((item) => item.book_id === chargeBookId && item.status !== "superseded");
    const bookStatus = publicationOf(book.publicationStatus, publication.books[book.id]);
    const paidBook = contentQa || isBookPaidByStreamEntitlement(catalog, student.classLevel, book.id, statusRows);
    const mocksPaid = contentQa || isMockTestPaidByStreamEntitlement(catalog, student.classLevel, book.id, statusRows);
    const rawStatus = entitlement?.status;
    const paymentStatus: PaymentState | "none" = contentQa || paidBook
      ? "verified"
      : rawStatus === "unpaid" || rawStatus === "reported" || rawStatus === "verified" || rawStatus === "rejected" || rawStatus === "superseded"
        ? rawStatus
        : "none";
    const syllabusCompanion = book.id !== chargeBookId;
    return {
      id: book.id,
      title: book.title,
      streamId: book.streamId,
      streamName: book.streamName,
      bookNumber: book.bookNumber,
      assignedClasses: book.assignedClasses,
      publicationStatus: bookStatus,
      paymentStatus,
      amountInr: syllabusCompanion ? 0 : typeof entitlement?.amount_inr === "number" ? entitlement.amount_inr : (payable.status === "payable" ? payable.amountInr : 0),
      includedMockTests: testsForBook(catalog, book.id).length,
      canRead: bookStatus === "published" && paidBook,
      syllabusCompanion,
      tests: testsForBook(catalog, book.id).map((test) => {
        const testStatus = publicationOf(test.publicationStatus, publication.tests[test.id]);
        const mine = attemptRows.filter((item) => item.test_id === test.id && item.status === "submitted");
        const latest = mine.at(-1);
        return {
          id: test.id,
          number: test.number,
          title: test.title,
          paperCode: test.paperCode,
          questionCount: test.questionCount,
          publicationStatus: testStatus,
          canStart: bookStatus === "published" && testStatus === "published" && mocksPaid && contentChecked(test),
          latestScore: typeof latest?.score === "number" ? latest.score : null,
          latestMax: typeof latest?.max_score === "number" ? latest.max_score : null,
          attempts: mine.length,
        };
      }),
    };
  });
  const purchaseOptions: DashboardPurchaseOption[] = uniqueStreamIds(["english", "mathematics", "technology"]).map((streamId) => {
    const streamQuote = quoteFee(catalog, streamId, student.classLevel);
    const streamName = streamById(streamId).name;
    if (streamQuote.status !== "payable") {
      return {
        streamId,
        streamName,
        bookId: "",
        bookTitle: "",
        amountInr: 0,
        includedMockTests: 0,
        status: "unavailable" as const,
        reason: streamQuote.status === "fee_not_approved" ? streamQuote.reason : "No e-book for this class.",
      };
    }
    const entitlement = entitlementRows.find((item) => item.book_id === streamQuote.bookId && item.status !== "superseded");
    const book = catalog.books.find((item) => item.id === streamQuote.bookId);
    if (paidStreams.includes(streamId)) {
      return {
        streamId,
        streamName,
        bookId: streamQuote.bookId,
        bookTitle: book?.title ?? streamQuote.bookId,
        amountInr: streamQuote.amountInr,
        includedMockTests: streamQuote.includedMockTests,
        status: "purchased" as const,
      };
    }
    const pending = entitlement?.status === "reported";
    return {
      streamId,
      streamName,
      bookId: streamQuote.bookId,
      bookTitle: book?.title ?? streamQuote.bookId,
      amountInr: streamQuote.amountInr,
      includedMockTests: streamQuote.includedMockTests,
      status: pending ? "pending" as const : "available" as const,
    };
  });
  const unpaidStreams = purchaseOptions.filter((item) => item.status === "available" || item.status === "pending").map((item) => item.streamId);
  const purchaseQuote = unpaidStreams.length > 0 ? quoteFeesForStreams(catalog, unpaidStreams, student.classLevel) : null;
  return {
    student: publicStudent(student),
    quote,
    purchaseQuote: purchaseQuote?.status === "payable" ? purchaseQuote : null,
    enrolledStreams: enrolled,
    paidStreams,
    purchaseOptions,
    books,
    history: attemptRows.map((item) => ({
      id: String(item.id),
      testId: String(item.test_id),
      status: item.status as Attempt["status"],
      score: typeof item.score === "number" ? item.score : null,
      maxScore: typeof item.max_score === "number" ? item.max_score : 0,
      submittedAt: asText(item.submitted_at),
    })),
  };
}

/** @deprecated Use retakesAllowedFor(student) — global flag alone must not be the QA path. */
export function retakesAllowed(): boolean {
  return process.env.TEJAS_PORTAL_RETAKES === "allow";
}

async function expireRemoteOpenAttempt(studentId: string, attemptId: string): Promise<"expired" | "already_closed" | "failed"> {
  const result = await supabaseRest(
    `/rest/v1/tejas_learn_attempts?id=eq.${encodeURIComponent(attemptId)}&student_id=eq.${encodeURIComponent(studentId)}&status=eq.open`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json", prefer: "return=representation" },
      body: JSON.stringify({ status: "expired" }),
    },
  );
  return interpretExpireOpenPatch(result.status, result.json);
}

async function loadAttemptsForTest(studentId: string, testId: string): Promise<AttemptRow[]> {
  const existing = await supabaseRest(
    `/rest/v1/tejas_learn_attempts?student_id=eq.${encodeURIComponent(studentId)}&test_id=eq.${encodeURIComponent(testId)}&select=id,student_id,test_id,book_id,status,score,max_score,answers,started_at,submitted_at,expires_at`,
    { method: "GET" },
  );
  if (existing.status !== 200) throw new PortalUnavailable();
  return rows(existing.json).map(attemptFrom).filter((item): item is AttemptRow => item !== null);
}

/**
 * Best-effort: after insert, collapse multiple time-valid opens to one canonical row.
 * Does not replace a DB unique partial index for true atomicity.
 */
async function reconcileRemoteOpenAttempts(
  studentId: string,
  testId: string,
  preferredId: string,
): Promise<{ ok: true; attempt: AttemptRow } | { ok: false; error: string }> {
  const attempts = await loadAttemptsForTest(studentId, testId);
  const valid = timeValidOpenAttempts(attempts);
  const canonical = pickCanonicalOpenAttempt(valid);
  if (!canonical) return { ok: false, error: "This mock test could not be started." };
  for (const extra of valid.filter((item) => item.id !== canonical.id)) {
    const expired = await expireRemoteOpenAttempt(studentId, extra.id);
    if (expired === "failed") {
      return { ok: false, error: "This mock test could not be started." };
    }
  }
  // Prefer returning the canonical survivor (may differ from preferredId after a race).
  void preferredId;
  return { ok: true, attempt: canonical };
}

export async function remoteStartAttempt(student: PortalStudent, testId: string) {
  const catalog = loadCatalog();
  const test = catalog.tests.find((item) => item.id === testId);
  if (!test) return { ok: false as const, error: "This mock test is not available.", reason: "unknown" };
  const decision = await remoteAccessFor(student, test.bookId, test.id);
  if (!decision.ok) return { ok: false as const, error: "This mock test is not available for this account.", reason: decision.reason };
  const attempts = await loadAttemptsForTest(student.id, test.id);
  const validOpen = timeValidOpenAttempts(attempts);
  const existingOpen = pickCanonicalOpenAttempt(validOpen);
  if (existingOpen) {
    // Heal pre-existing duplicates before handing the attempt to the client.
    if (validOpen.length > 1) {
      const healed = await reconcileRemoteOpenAttempts(student.id, test.id, existingOpen.id);
      if (!healed.ok) return { ok: false as const, error: healed.error };
      return {
        ok: true as const,
        attemptId: healed.attempt.id,
        expiresAt: healed.attempt.expiresAt,
        questions: test.questions.map(toPublicQuestion),
        timeMinutes: test.timeMinutes,
      };
    }
    return {
      ok: true as const,
      attemptId: existingOpen.id,
      expiresAt: existingOpen.expiresAt,
      questions: test.questions.map(toPublicQuestion),
      timeMinutes: test.timeMinutes,
    };
  }
  if (!retakesAllowedFor(student)) {
    // Owner-approved retakes (Phase C): each audit grant permits one more
    // attempt. Stale opens below are expired first, so they count as closed.
    const staleOpens = attempts.filter((item) => item.status === "open" && !validOpen.some((open) => open.id === item.id)).length;
    const closedAttempts = attempts.filter((item) => item.status === "submitted" || item.status === "expired").length + staleOpens;
    const grants = await remoteRetakeGrants(student.id);
    const { retakeAllowedByGrants } = await import("@/lib/portal/staff-students");
    if (!retakeAllowedByGrants({ closedAttempts, grants, testId: test.id })) {
      return { ok: false as const, error: "Another attempt is not open. A retake has not been approved." };
    }
  }
  // Close stale (timer-elapsed) open rows before inserting a new attempt.
  for (const stale of attempts.filter((item) => item.status === "open")) {
    const expired = await expireRemoteOpenAttempt(student.id, stale.id);
    if (expired === "failed") {
      return { ok: false as const, error: "This mock test could not be started." };
    }
  }
  const now = Date.now();
  const id = randomUUID();
  const expiresAt = new Date(now + test.timeMinutes * 60 * 1000).toISOString();
  const inserted = await supabaseRest("/rest/v1/tejas_learn_attempts", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({
      id,
      student_id: student.id,
      test_id: test.id,
      book_id: test.bookId,
      status: "open",
      max_score: test.questions.length,
      answers: {},
      started_at: new Date(now).toISOString(),
      expires_at: expiresAt,
    }),
  });
  if (inserted.status !== 201 && inserted.status !== 200) {
    // Losing race against tejas_learn_attempts_one_open (23505): adopt canonical open.
    const afterConflict = await loadAttemptsForTest(student.id, test.id);
    if (decideOpenAttemptInsertConflict(inserted.status, inserted.json, afterConflict) === "reuse") {
      const healed = await reconcileRemoteOpenAttempts(student.id, test.id, id);
      if (!healed.ok) return { ok: false as const, error: healed.error };
      return {
        ok: true as const,
        attemptId: healed.attempt.id,
        expiresAt: healed.attempt.expiresAt,
        questions: test.questions.map(toPublicQuestion),
        timeMinutes: test.timeMinutes,
      };
    }
    return { ok: false as const, error: "This mock test could not be started." };
  }
  const reconciled = await reconcileRemoteOpenAttempts(student.id, test.id, id);
  if (!reconciled.ok) return { ok: false as const, error: reconciled.error };
  return {
    ok: true as const,
    attemptId: reconciled.attempt.id,
    expiresAt: reconciled.attempt.expiresAt,
    questions: test.questions.map(toPublicQuestion),
    timeMinutes: test.timeMinutes,
  };
}

export async function remoteSubmitAttempt(student: PortalStudent, attemptId: string, answers: Record<string, string>) {
  const found = await supabaseRest(`/rest/v1/tejas_learn_attempts?id=eq.${encodeURIComponent(attemptId)}&student_id=eq.${encodeURIComponent(student.id)}&select=id,student_id,test_id,book_id,status,score,max_score,answers,started_at,submitted_at,expires_at`, { method: "GET" });
  if (found.status !== 200) throw new PortalUnavailable();
  const attempt = attemptFrom(rows(found.json)[0] ?? {});
  if (!attempt) return { ok: false as const, error: "This attempt was not found." };
  if (attempt.status !== "open") return { ok: false as const, error: "This attempt is already closed." };
  if (Date.now() > new Date(attempt.expiresAt).getTime()) {
    await supabaseRest(`/rest/v1/tejas_learn_attempts?id=eq.${encodeURIComponent(attempt.id)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify({ status: "expired" }),
    });
    return { ok: false as const, error: "The time allowed for this attempt has ended." };
  }
  const decision = await remoteAccessFor(student, attempt.bookId, attempt.testId);
  if (!decision.ok || !decision.test) return { ok: false as const, error: "This mock test is not available for this account." };
  const cleaned: Record<string, string> = {};
  for (const question of decision.test.questions) {
    const value = answers[String(question.number)];
    if (value === "A" || value === "B" || value === "C" || value === "D") cleaned[String(question.number)] = value;
  }
  const scored = scoreAnswers(decision.test, cleaned);
  const saved = await supabaseRest(`/rest/v1/tejas_learn_attempts?id=eq.${encodeURIComponent(attempt.id)}&status=eq.open`, {
    method: "PATCH",
    headers: { "content-type": "application/json", prefer: "return=representation" },
    body: JSON.stringify({ answers: cleaned, score: scored.score, max_score: scored.maxScore, submitted_at: new Date().toISOString(), status: "submitted" }),
  });
  if (saved.status !== 200 || !rows(saved.json).length) return { ok: false as const, error: "This attempt is already closed." };
  return { ok: true as const, attemptId: attempt.id, score: scored.score, maxScore: scored.maxScore };
}

export async function remoteReadOwnAttempt(studentId: string, attemptId: string) {
  const found = await supabaseRest(`/rest/v1/tejas_learn_attempts?id=eq.${encodeURIComponent(attemptId)}&student_id=eq.${encodeURIComponent(studentId)}&select=id,student_id,test_id,book_id,status,score,max_score,answers,started_at,submitted_at,expires_at`, { method: "GET" });
  if (found.status !== 200) throw new PortalUnavailable();
  const attempt = attemptFrom(rows(found.json)[0] ?? {});
  if (!attempt || attempt.status !== "submitted") return null;
  const test = loadCatalog().tests.find((item) => item.id === attempt.testId);
  if (!test) return null;
  const scored = scoreAnswers(test, attempt.answers);
  const full: Attempt = { ...attempt, answers: attempt.answers };
  return {
    attempt: full,
    questions: scored.detail,
    explanations: test.questions.map((question) => ({ number: question.number, explanation: question.explanation, chapter: question.chapter })),
  };
}

export async function remoteStaffOverview() {
  const catalog = loadCatalog();
  const publication = await remotePublicationMap();
  const students = await supabaseRest("/rest/v1/tejas_learn_students?select=id,full_name,parent_name,mobile,email,school_name,stream_id,class_level,session_version,created_at", { method: "GET" });
  const entitlements = await supabaseRest("/rest/v1/tejas_learn_entitlements?select=student_id,book_id,status,amount_inr", { method: "GET" });
  const audit = await supabaseRest("/rest/v1/tejas_learn_audit?select=id,created_at,actor,action_name,student_id,reason,before_state,after_state&order=created_at.desc&limit=100", { method: "GET" });
  if (students.status !== 200 || entitlements.status !== 200 || audit.status !== 200) throw new PortalUnavailable();
  const rowsOut = [];
  for (const book of catalog.books) {
    rowsOut.push({
      stream: book.streamName,
      classes: book.assignedClasses.join(", "),
      book: `Book ${book.bookNumber}: ${book.title}`,
      mockTest: "E-book file",
      sourceFilename: book.sourceFilename,
      questionCount: null,
      answerKey: "Not a mock test",
      explanations: "Not a mock test",
      uploadStatus: "file-stored",
      reviewStatus: book.mappingStatus,
      publicationStatus: publicationOf(book.publicationStatus, publication.books[book.id]),
    });
    for (const test of testsForBook(catalog, book.id)) {
      rowsOut.push({
        stream: book.streamName,
        classes: test.assignedClasses.join(", "),
        book: `Book ${book.bookNumber}`,
        mockTest: `${test.title} (${test.paperCode})`,
        sourceFilename: test.sourceFilename,
        questionCount: test.questionCount,
        answerKey: test.answerKeyAvailable ? "Present" : "Missing",
        explanations: test.explanationAvailable ? "Present" : "Missing",
        uploadStatus: test.uploadStatus,
        reviewStatus: test.reviewStatus,
        publicationStatus: publicationOf(test.publicationStatus, publication.tests[test.id]),
      });
    }
  }
  const entitlementRows = rows(entitlements.json);
  return {
    rows: rowsOut,
    flags: [...catalog.flags, ...deriveQualityFlags(catalog)],
    students: rows(students.json).map((row) => studentFrom(row)).filter((item): item is PortalStudent => item !== null).map((student) => ({
      ...publicStudent(student),
      payment: entitlementRows.filter((item) => item.student_id === student.id).map((item) => ({
        bookId: String(item.book_id),
        status: item.status as PaymentState,
        amountInr: typeof item.amount_inr === "number" ? item.amount_inr : 0,
      })),
    })),
    audit: rows(audit.json).map((item) => ({
      id: String(item.id),
      at: asText(item.created_at) ?? "",
      actor: asText(item.actor) ?? "",
      action: asText(item.action_name) ?? "",
      studentId: asText(item.student_id),
      reason: asText(item.reason) ?? "",
      before: item.before_state ?? null,
      after: item.after_state ?? null,
    })) satisfies AuditEvent[],
  };
}

/** Newest-first audit events for the Phase E audit log (capped server-side). */
export async function remoteStaffAuditEvents(): Promise<AuditEvent[]> {
  const result = await supabaseRest(
    "/rest/v1/tejas_learn_audit?select=id,created_at,actor,action_name,student_id,reason,before_state,after_state&order=created_at.desc&limit=1000",
    { method: "GET" },
  );
  if (result.status !== 200) throw new PortalUnavailable();
  return rows(result.json).map((item) => ({
    id: String(item.id),
    at: asText(item.created_at) ?? "",
    actor: asText(item.actor) ?? "",
    action: asText(item.action_name) ?? "",
    studentId: asText(item.student_id),
    reason: asText(item.reason) ?? "",
    before: item.before_state ?? null,
    after: item.after_state ?? null,
  })) satisfies AuditEvent[];
}

/**
 * Owner payment-operations data (Phase B): every active entitlement with its
 * UTR/review fields, the owning student's minimal identity, and the shared
 * UTR registry (school fees + e-book) for cross-claim detection. Read-only.
 */
export async function remoteStaffPaymentsData(): Promise<{
  rows: import("@/lib/portal/staff-payments").StaffPaymentRow[];
  claims: import("@/lib/portal/staff-payments").UtrRegistryClaim[];
}> {
  const [entitlements, students, claims] = await Promise.all([
    supabaseRest("/rest/v1/tejas_learn_entitlements?select=student_id,book_id,status,amount_inr,transaction_reference,reported_at,verified_at,verified_by,note&status=neq.superseded&limit=5000", { method: "GET" }),
    supabaseRest("/rest/v1/tejas_learn_students?select=id,full_name,email,stream_id,class_level&limit=5000", { method: "GET" }),
    supabaseRest("/rest/v1/tejas_payment_utrs?select=utr_key,category,owner_reference&limit=5000", { method: "GET" }),
  ]);
  if (entitlements.status !== 200 || students.status !== 200) throw new PortalUnavailable();
  const studentById = new Map(
    rows(students.json).map((row) => [String(row.id), row]),
  );
  const paymentRows = rows(entitlements.json).flatMap((item) => {
    const student = studentById.get(String(item.student_id));
    if (!student) return [];
    const status = String(item.status);
    if (status !== "unpaid" && status !== "reported" && status !== "verified" && status !== "rejected") return [];
    return [{
      studentId: String(item.student_id),
      studentName: asText(student.full_name) ?? "",
      email: asText(student.email) ?? "",
      streamId: asText(student.stream_id) ?? "",
      classLevel: typeof student.class_level === "number" ? student.class_level : 0,
      bookId: String(item.book_id),
      status: status as "unpaid" | "reported" | "verified" | "rejected",
      amountInr: typeof item.amount_inr === "number" ? item.amount_inr : 0,
      transactionReference: asText(item.transaction_reference),
      reportedAt: asText(item.reported_at),
      verifiedAt: asText(item.verified_at),
      verifiedBy: asText(item.verified_by),
      note: asText(item.note),
    }];
  });
  return {
    rows: paymentRows,
    claims: claims.status === 200
      ? rows(claims.json).map((row) => ({
          utrKey: String(row.utr_key ?? ""),
          category: asText(row.category) ?? "",
          ownerReference: asText(row.owner_reference) ?? "",
        })).filter((claim) => claim.utrKey.length > 0)
      : [],
  };
}

/** Source rows (incl. school) for the Owner paid-students export (Master Audit Req A). */
/** Fetch every row of a table in stable id order — never silently cap an export/reconciliation source. */
async function fetchAllRows(path: string): Promise<Record<string, unknown>[]> {
  try {
    return await collectAllPages(async (offset, pageSize) => {
      const res = await supabaseRest(`${path}&order=id.asc&limit=${pageSize}&offset=${offset}`, { method: "GET" });
      if (res.status !== 200) throw new PortalUnavailable();
      return rows(res.json);
    });
  } catch (error) {
    if (error instanceof PortalUnavailable) throw error;
    throw new PortalUnavailable();
  }
}

export async function remoteStaffPaidExportRows(): Promise<import("@/lib/portal/staff-paid-export").PaidExportSourceRow[]> {
  const [entitlementRows, studentRows] = await Promise.all([
    fetchAllRows("/rest/v1/tejas_learn_entitlements?select=student_id,book_id,status,amount_inr,transaction_reference,reported_at,verified_at,verified_by&status=neq.superseded"),
    fetchAllRows("/rest/v1/tejas_learn_students?select=id,full_name,email,parent_name,mobile,school_name,stream_id,class_level,created_at"),
  ]);
  const studentById = new Map(studentRows.map((row) => [String(row.id), row]));
  return entitlementRows.flatMap((item) => {
    const student = studentById.get(String(item.student_id));
    if (!student) return [];
    const status = String(item.status);
    if (status !== "unpaid" && status !== "reported" && status !== "verified" && status !== "rejected") return [];
    return [{
      studentId: String(item.student_id),
      studentName: asText(student.full_name) ?? "",
      email: asText(student.email) ?? "",
      parentName: asText(student.parent_name),
      mobile: asText(student.mobile),
      schoolName: asText(student.school_name) ?? "",
      streamId: asText(student.stream_id) ?? "",
      classLevel: typeof student.class_level === "number" ? student.class_level : 0,
      registeredAt: asText(student.created_at),
      bookId: String(item.book_id),
      status: status as "unpaid" | "reported" | "verified" | "rejected",
      amountInr: typeof item.amount_inr === "number" ? item.amount_inr : 0,
      transactionReference: asText(item.transaction_reference),
      reportedAt: asText(item.reported_at),
      verifiedAt: asText(item.verified_at),
      verifiedBy: asText(item.verified_by),
    }];
  });
}

/** Reconciliation source rows (Master Audit Req D): active entitlements + student stream/class. */
export async function remoteStaffReconciliationRows(): Promise<import("@/lib/portal/staff-reconciliation").ReconEntitlement[]> {
  const [entitlementRows, studentRows] = await Promise.all([
    fetchAllRows("/rest/v1/tejas_learn_entitlements?select=student_id,book_id,status,amount_inr,transaction_reference,verified_by,note&status=neq.superseded"),
    fetchAllRows("/rest/v1/tejas_learn_students?select=id,full_name,email,stream_id,class_level"),
  ]);
  const studentById = new Map(studentRows.map((row) => [String(row.id), row]));
  return entitlementRows.flatMap((item) => {
    const student = studentById.get(String(item.student_id));
    if (!student) return [];
    return [{
      studentId: String(item.student_id),
      studentName: asText(student.full_name) ?? "",
      email: asText(student.email) ?? "",
      classLevel: typeof student.class_level === "number" ? student.class_level : 0,
      studentStreamId: asText(student.stream_id) ?? "",
      bookId: String(item.book_id),
      status: String(item.status),
      amountInr: typeof item.amount_inr === "number" ? item.amount_inr : 0,
      transactionReference: asText(item.transaction_reference),
      verifiedBy: asText(item.verified_by),
      note: asText(item.note),
    }];
  });
}

/** Owner-approved retake grants recorded as immutable audit events (Phase C). */
export async function remoteRetakeGrants(studentId: string): Promise<import("@/lib/portal/staff-students").RetakeGrant[]> {
  const result = await supabaseRest(
    `/rest/v1/tejas_learn_audit?student_id=eq.${encodeURIComponent(studentId)}&action_name=eq.approve-retake&select=id,created_at,actor,reason,after_state&order=created_at.asc&limit=200`,
    { method: "GET" },
  );
  if (result.status !== 200) throw new PortalUnavailable();
  return rows(result.json).flatMap((row) => {
    const after = (row.after_state ?? {}) as { testId?: unknown };
    if (typeof after.testId !== "string" || !after.testId) return [];
    return [{
      testId: after.testId,
      at: asText(row.created_at) ?? "",
      actor: asText(row.actor) ?? "",
      reason: asText(row.reason) ?? "",
    }];
  });
}

export async function remoteApproveRetake(input: {
  actor: string;
  studentId: string;
  testId: string;
  reason: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const reason = input.reason.trim();
  if (reason.length < 10) return { ok: false, error: "Record why this retake is approved (at least 10 characters)." };
  const student = await supabaseRest(`/rest/v1/tejas_learn_students?id=eq.${encodeURIComponent(input.studentId)}&select=id`, { method: "GET" });
  if (student.status !== 200) return { ok: false, error: "The retake could not be recorded." };
  if (!rows(student.json).length) return { ok: false, error: "Unknown student." };
  const inserted = await supabaseRest("/rest/v1/tejas_learn_audit", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({
      actor: input.actor,
      action_name: "approve-retake",
      student_id: input.studentId,
      reason,
      after_state: { testId: input.testId },
    }),
  });
  if (inserted.status !== 201 && inserted.status !== 200) {
    return { ok: false, error: "The retake could not be recorded." };
  }
  return { ok: true };
}

/** Append a staff audit event (remote). */
export async function remoteAppendStaffAuditEvent(input: {
  actor: string;
  action: string;
  studentId: string | null;
  reason: string;
  after: unknown;
}): Promise<void> {
  const inserted = await supabaseRest("/rest/v1/tejas_learn_audit", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({
      actor: input.actor,
      action_name: input.action,
      student_id: input.studentId,
      reason: input.reason,
      after_state: input.after ?? null,
    }),
  });
  if (inserted.status !== 201 && inserted.status !== 200) throw new PortalUnavailable();
}

/** Owner-issued password reset (Master Audit Req B): token hash lives in the audit trail; plaintext returned once. */
export async function remoteIssuePasswordReset(input: {
  actor: string;
  studentId: string;
  reason: string;
}): Promise<{ ok: true; token: string; expiresAt: string } | { ok: false; error: string }> {
  const student = await supabaseRest(`/rest/v1/tejas_learn_students?id=eq.${encodeURIComponent(input.studentId)}&select=id`, { method: "GET" });
  if (student.status !== 200) return { ok: false, error: "The reset could not be recorded." };
  if (!rows(student.json).length) return { ok: false, error: "Account not found." };
  const token = newResetToken();
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000).toISOString();
  const inserted = await supabaseRest("/rest/v1/tejas_learn_audit", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({
      actor: input.actor,
      action_name: "password-reset-issued",
      student_id: input.studentId,
      reason: input.reason,
      after_state: { tokenHash: hashResetToken(token), expiresAt },
    }),
  });
  if (inserted.status !== 201 && inserted.status !== 200) return { ok: false, error: "The reset could not be recorded." };
  return { ok: true, token, expiresAt };
}

/** Redeem a staff-issued reset token (remote). Rotates the session version so every existing session is signed out. */
export async function remoteRedeemPasswordReset(input: {
  tokenHash: string;
  newPassword: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  // Atomic redemption (Phase 12/13): the held migration's RPC performs the
  // whole redemption in one serialised transaction — two simultaneous
  // requests cannot both succeed; the second sees the first's committed
  // completion event and receives the generic rejection.
  //
  // FAIL-CLOSED (Phase 13, security over availability): if the RPC is not
  // deployed yet (or the database is unreachable), redemption refuses with
  // PortalUnavailable (HTTP 503). There is deliberately NO legacy
  // read-check-write fallback: that path reintroduced the simultaneous
  // double-redemption race. Consequence for release order: this code may
  // deploy before the migration, but no token can be redeemed until the
  // Owner applies the migration — issuing tokens first is harmless
  // (30-minute expiry) yet pointless, so apply the migration first.
  const next = hashPassword(input.newPassword);
  try {
    await rpc("tejas_learn_redeem_password_reset", {
      p_token_hash: input.tokenHash,
      p_password_hash: next.hash,
      p_password_salt: next.salt,
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof PortalUnavailable) throw error;
    return { ok: false, error: "This reset link is invalid or has expired." };
  }
}

/** Owner student detail (Phase C). Read-only. */
export async function remoteStaffStudentDetail(studentId: string) {
  const [studentRes, entitlements, attempts, audit] = await Promise.all([
    supabaseRest(`/rest/v1/tejas_learn_students?id=eq.${encodeURIComponent(studentId)}&select=id,full_name,email,mobile,stream_id,class_level,created_at`, { method: "GET" }),
    supabaseRest(`/rest/v1/tejas_learn_entitlements?student_id=eq.${encodeURIComponent(studentId)}&status=neq.superseded&select=book_id,status,amount_inr,transaction_reference,reported_at,verified_at,verified_by,note`, { method: "GET" }),
    supabaseRest(`/rest/v1/tejas_learn_attempts?student_id=eq.${encodeURIComponent(studentId)}&select=id,test_id,book_id,status,score,max_score,started_at,submitted_at&order=started_at.desc&limit=200`, { method: "GET" }),
    supabaseRest(`/rest/v1/tejas_learn_audit?student_id=eq.${encodeURIComponent(studentId)}&select=id,created_at,actor,action_name,reason&order=created_at.desc&limit=100`, { method: "GET" }),
  ]);
  if (studentRes.status !== 200 || entitlements.status !== 200 || attempts.status !== 200 || audit.status !== 200) {
    throw new PortalUnavailable();
  }
  const studentRow = rows(studentRes.json)[0];
  if (!studentRow) return null;
  const catalog = loadCatalog();
  const titleOf = (testId: string) => catalog.tests.find((test) => test.id === testId)?.title ?? testId;
  const streamId = asText(studentRow.stream_id) ?? "mathematics";
  const grants = await remoteRetakeGrants(studentId);
  return {
    student: {
      id: String(studentRow.id),
      fullName: asText(studentRow.full_name) ?? "",
      email: asText(studentRow.email) ?? "",
      streamId: streamId as import("@/lib/registration/schema").StreamId,
      streamName: streamById(streamId as import("@/lib/registration/schema").StreamId).name,
      classLevel: typeof studentRow.class_level === "number" ? studentRow.class_level : 0,
      createdAt: asText(studentRow.created_at) ?? "",
      contentQa: isContentQaStudent({ id: String(studentRow.id), email: asText(studentRow.email) ?? "" }),
      maskedMobile: maskMobile(asText(studentRow.mobile)),
    },
    entitlements: rows(entitlements.json).map((item) => ({
      studentId,
      studentName: asText(studentRow.full_name) ?? "",
      email: asText(studentRow.email) ?? "",
      streamId,
      classLevel: typeof studentRow.class_level === "number" ? studentRow.class_level : 0,
      bookId: String(item.book_id),
      status: String(item.status) as "unpaid" | "reported" | "verified" | "rejected",
      amountInr: typeof item.amount_inr === "number" ? item.amount_inr : 0,
      transactionReference: asText(item.transaction_reference),
      reportedAt: asText(item.reported_at),
      verifiedAt: asText(item.verified_at),
      verifiedBy: asText(item.verified_by),
      note: asText(item.note),
    })),
    attempts: rows(attempts.json).map((item) => ({
      id: String(item.id),
      testId: String(item.test_id),
      testTitle: titleOf(String(item.test_id)),
      bookId: asText(item.book_id) ?? "",
      status: String(item.status),
      score: typeof item.score === "number" ? item.score : null,
      maxScore: typeof item.max_score === "number" ? item.max_score : 0,
      startedAt: asText(item.started_at) ?? "",
      submittedAt: asText(item.submitted_at),
    })),
    retakeGrants: grants,
    audit: rows(audit.json).map((item) => ({
      id: String(item.id),
      at: asText(item.created_at) ?? "",
      actor: asText(item.actor) ?? "",
      action: asText(item.action_name) ?? "",
      reason: asText(item.reason) ?? "",
    })),
  };
}

/** Normalised attempt inputs for Phase D analytics (answers included; QA flagged). */
export async function remoteStaffAnalyticsAttempts(): Promise<import("@/lib/portal/staff-analytics").AnalyticsAttemptInput[]> {
  const [students, attempts] = await Promise.all([
    supabaseRest("/rest/v1/tejas_learn_students?select=id,full_name,email,class_level&limit=5000", { method: "GET" }),
    supabaseRest("/rest/v1/tejas_learn_attempts?select=id,student_id,test_id,book_id,status,score,max_score,answers,started_at,submitted_at&order=started_at.asc&limit=20000", { method: "GET" }),
  ]);
  if (students.status !== 200 || attempts.status !== 200) throw new PortalUnavailable();
  const byId = new Map(
    rows(students.json).map((row) => [
      String(row.id),
      {
        fullName: asText(row.full_name) ?? "",
        classLevel: typeof row.class_level === "number" ? row.class_level : 0,
        qa: isContentQaStudent({ id: String(row.id), email: asText(row.email) ?? "" }),
      },
    ]),
  );
  return rows(attempts.json).map((row) => {
    const student = byId.get(String(row.student_id));
    const status = asText(row.status);
    const answers =
      row.answers && typeof row.answers === "object" && !Array.isArray(row.answers)
        ? (row.answers as Record<string, string>)
        : {};
    return {
      studentId: String(row.student_id),
      studentName: student?.fullName ?? "Unknown student",
      classLevel: student?.classLevel ?? 0,
      qa: student?.qa ?? false,
      testId: asText(row.test_id) ?? "",
      bookId: asText(row.book_id) ?? "",
      status: status === "submitted" || status === "expired" ? status : "open",
      score: typeof row.score === "number" ? row.score : null,
      maxScore: typeof row.max_score === "number" ? row.max_score : 0,
      answers,
      startedAt: asText(row.started_at) ?? "",
      submittedAt: asText(row.submitted_at),
    };
  });
}

/** Minimal student list for server-side duplicate matching (Phase C). */
export async function remoteDuplicateCandidateStudents() {
  const result = await supabaseRest("/rest/v1/tejas_learn_students?select=id,full_name,email,mobile,class_level&limit=5000", { method: "GET" });
  if (result.status !== 200) throw new PortalUnavailable();
  return rows(result.json).map((row) => ({
    id: String(row.id),
    fullName: asText(row.full_name) ?? "",
    email: asText(row.email) ?? "",
    mobile: asText(row.mobile) ?? "",
    classLevel: typeof row.class_level === "number" ? row.class_level : 0,
  }));
}
