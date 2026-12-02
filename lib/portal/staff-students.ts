/**
 * Student-operations helpers (Learning Staff remediation Phase C).
 * Pure shaping for the Owner student detail view, Owner-approved retakes and
 * duplicate-candidate detection. No storage access and no mutation here:
 * duplicate candidates are review-only and are never merged or deleted.
 */

export type RetakeGrant = {
  testId: string;
  at: string;
  actor: string;
  reason: string;
};

/**
 * A student may open a fresh attempt when their closed attempts for the test
 * do not exceed the Owner-approved retake grants for that test. The first
 * attempt never needs a grant. Global/content-QA retake allowances are
 * handled by the caller and stay unchanged.
 */
export function retakeAllowedByGrants(input: {
  closedAttempts: number;
  grants: RetakeGrant[];
  testId: string;
}): boolean {
  const grantsForTest = input.grants.filter((grant) => grant.testId === input.testId).length;
  return input.closedAttempts <= grantsForTest;
}

export type DuplicateStudentInput = {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  classLevel: number;
};

export type DuplicateCandidateGroup = {
  reason: "same_email" | "same_mobile" | "same_name_class";
  key: string;
  studentIds: string[];
};

function normalise(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Review-only duplicate candidates: identical email, identical mobile, or
 * identical name+class. Returned groups contain at least two students.
 * Nothing here merges, deletes, or edits any record.
 */
export function duplicateCandidates(students: DuplicateStudentInput[]): DuplicateCandidateGroup[] {
  const groups: DuplicateCandidateGroup[] = [];
  const collect = (reason: DuplicateCandidateGroup["reason"], keyOf: (s: DuplicateStudentInput) => string) => {
    const byKey = new Map<string, string[]>();
    for (const student of students) {
      const key = keyOf(student);
      if (!key) continue;
      const list = byKey.get(key) ?? [];
      list.push(student.id);
      byKey.set(key, list);
    }
    for (const [key, ids] of byKey) {
      if (ids.length > 1) groups.push({ reason, key, studentIds: [...new Set(ids)] });
    }
  };
  collect("same_email", (s) => normalise(s.email));
  collect("same_mobile", (s) => s.mobile.replace(/\D/g, "").slice(-10));
  collect("same_name_class", (s) => `${normalise(s.fullName)}::${s.classLevel}`);
  return groups;
}
