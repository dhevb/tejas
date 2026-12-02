import type { AuditEvent, PublicStudent } from "@/lib/portal/store";
import type { LearnStaffRole } from "@/lib/registration/learn-staff-auth";
import { learnStaffEnvironment, reviewerLoginEnabled } from "@/lib/registration/learn-staff-auth";

export type StaffOverviewStudent = {
  id: string;
  fullName: string;
  email: string;
  streamId: string;
  streamName: string;
  classLevel: number;
  payment: { bookId: string; status: string; amountInr: number }[];
};

export type StaffAuditEvent = {
  id: string;
  at: string;
  actor: string;
  action: string;
  studentId: string | null;
  reason: string;
};

/** Reviewer-safe audit fields only — no free-text reason, student ids, or before/after state. */
export type ReviewerStaffAuditEvent = {
  id: string;
  at: string;
  action: string;
};

export type StaffPaymentSummary = {
  verified: number;
  reported: number;
  unpaid: number;
};

const OWNER_FORBIDDEN_STUDENT_KEYS = ["mobile", "parentName", "schoolName", "contentQa"] as const;

const REVIEWER_AUDIT_ACTIONS = new Set(["set-publication"]);

const PII_STATE_KEYS = new Set([
  "mobile",
  "parentName",
  "parent_name",
  "schoolName",
  "school_name",
  "email",
  "password",
  "password_hash",
  "password_salt",
  "token",
  "pan",
]);

function paymentSummaryFromStudents(
  students: { payment: { status: string }[] }[],
): StaffPaymentSummary {
  let verified = 0;
  let reported = 0;
  let unpaid = 0;
  for (const student of students) {
    for (const item of student.payment) {
      if (item.status === "verified") verified += 1;
      else if (item.status === "reported") reported += 1;
      else if (item.status === "unpaid") unpaid += 1;
    }
  }
  return { verified, reported, unpaid };
}

export function toStaffOverviewStudent(
  student: PublicStudent & { payment: { bookId: string; status: string; amountInr: number }[] },
): StaffOverviewStudent {
  return {
    id: student.id,
    fullName: student.fullName,
    email: student.email,
    streamId: student.streamId,
    streamName: student.streamName,
    classLevel: student.classLevel,
    payment: student.payment.map((item) => ({
      bookId: item.bookId,
      status: item.status,
      amountInr: item.amountInr,
    })),
  };
}

function stripStatePii(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripStatePii);
  if (!value || typeof value !== "object") return value;
  const out: Record<string, unknown> = {};
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (PII_STATE_KEYS.has(key)) continue;
    out[key] = stripStatePii(nested);
  }
  return out;
}

export function presentStaffAudit(
  events: AuditEvent[],
  role: LearnStaffRole,
): StaffAuditEvent[] | ReviewerStaffAuditEvent[] {
  if (role === "owner") {
    return events.map((item) => ({
      id: item.id,
      at: item.at,
      actor: item.actor,
      action: item.action,
      studentId: item.studentId,
      reason: item.reason,
    }));
  }
  // Strict allowlist: id, at, action only. Never return reason, actor, studentId, or state blobs.
  return events
    .filter((item) => REVIEWER_AUDIT_ACTIONS.has(item.action))
    .map((item) => ({
      id: item.id,
      at: item.at,
      action: item.action,
    }));
}

/** True if a Reviewer audit payload leaks disallowed keys or sensitive substrings. */
export function reviewerAuditLeaksSensitive(
  events: unknown,
  probes: string[] = [],
): boolean {
  if (!Array.isArray(events)) return true;
  const allowed = new Set(["id", "at", "action"]);
  for (const item of events) {
    if (!item || typeof item !== "object") return true;
    const keys = Object.keys(item as object);
    if (keys.some((key) => !allowed.has(key))) return true;
    const blob = JSON.stringify(item);
    for (const probe of probes) {
      if (probe && blob.includes(probe)) return true;
    }
  }
  return false;
}

/** Assert Owner/Reviewer student payloads never include removed PII keys. */
export function assertNoForbiddenStaffStudentKeys(student: Record<string, unknown>): string[] {
  return OWNER_FORBIDDEN_STUDENT_KEYS.filter((key) => Object.prototype.hasOwnProperty.call(student, key));
}

export function presentStaffOverview(
  overview: {
    rows: unknown[];
    flags: unknown[];
    students: (PublicStudent & { payment: { bookId: string; status: string; amountInr: number }[] })[];
    audit: AuditEvent[];
  },
  role: LearnStaffRole,
) {
  const paymentSummary = paymentSummaryFromStudents(overview.students);
  const base = {
    environment: learnStaffEnvironment(),
    role,
    capabilities: {
      canMutatePublication: role === "owner",
      canMutatePayments: role === "owner",
      canMutateCorrections: role === "owner",
      canCreateReviewers: role === "owner",
      reviewerLoginEnabled: reviewerLoginEnabled(),
    },
    rows: overview.rows,
    flags: overview.flags,
    paymentSummary,
    audit: presentStaffAudit(overview.audit, role),
  };
  if (role === "reviewer") {
    return { ...base, students: [] as StaffOverviewStudent[] };
  }
  return {
    ...base,
    students: overview.students.map(toStaffOverviewStudent),
  };
}

/** Used by tests and defensive logging — never log student values. */
export function overviewHasForbiddenStudentPii(payload: { students?: unknown }): boolean {
  if (!Array.isArray(payload.students)) return false;
  for (const student of payload.students) {
    if (!student || typeof student !== "object") continue;
    if (assertNoForbiddenStaffStudentKeys(student as Record<string, unknown>).length > 0) return true;
  }
  return false;
}

export function redactAuditStateForLog(value: unknown): unknown {
  return stripStatePii(value);
}
