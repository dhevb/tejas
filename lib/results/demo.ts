/**
 * P8 results-readiness: static, synthetic-only demo data and helpers.
 *
 * SAFETY CONTRACT (see docs/TEJAS-P8-RESULTS-READINESS-DESIGN.md):
 *  - Nothing in this module reads a database, an API, a file upload, or any real student record.
 *  - Every person, school and code below is invented. Names are obviously fictional.
 *  - The public verification shape deliberately has NO marks, NO rank, NO date of birth,
 *    and no contact details. Do not add them (tests assert this).
 *  - Real verification code format, tie rule, lookup method and signatories are
 *    owner decisions (D7) that are still BLOCKED. Nothing here decides them.
 */
import { RESULT_ANNOUNCEMENT_ON, RESULT_PAGE_SENTENCE } from "@/content/current-cycle";

export const RESULTS_OPEN_LABEL = "12 January 2027";
export const RESULTS_OPEN_SHORT = "12 Jan 2027";
export const RESULTS_OPEN_ISO = RESULT_ANNOUNCEMENT_ON;
export const RESULTS_DECLARATION_SENTENCE = RESULT_PAGE_SENTENCE;

export const AWARD_KINDS = ["participation", "merit", "medal"] as const;
export type AwardKind = (typeof AWARD_KINDS)[number];

export const MEDAL_TIERS = ["gold", "silver", "bronze"] as const;
export type MedalTier = (typeof MEDAL_TIERS)[number];

export const DEMO_STREAMS = ["TEJAS English", "TEJAS Mathematics", "TEJAS Future Tech"] as const;
export type DemoStream = (typeof DEMO_STREAMS)[number];

/**
 * The ONLY fields a public verification page may show.
 * Marks, rank, DOB, parent details, mobile and email are intentionally absent from this type.
 */
export interface PublicVerificationRecord {
  studentName: string;
  classLabel: string;
  stream: DemoStream;
  schoolName: string;
  awardKind: AwardKind;
  /** Only meaningful when awardKind === "medal". */
  medalTier?: MedalTier;
  edition: string;
  /** Always true for records from this module. */
  synthetic: true;
}

export const FORBIDDEN_PUBLIC_FIELDS = [
  "marks",
  "score",
  "rank",
  "dob",
  "dateOfBirth",
  "date_of_birth",
  "parentName",
  "parentMobile",
  "parentEmail",
  "mobile",
  "email",
  "pan",
] as const;

export const DEMO_CODE_PREFIX = "DEMO-";

/** Demo codes are `DEMO-` + 4 uppercase letters/digits. NOT the real code format (undecided, D7). */
const DEMO_CODE_PATTERN = /^DEMO-[A-Z0-9]{4}$/;

const DEMO_RECORDS: Record<string, PublicVerificationRecord> = {
  "DEMO-PART": {
    studentName: "Sample Student A",
    classLabel: "Class 7",
    stream: "TEJAS English",
    schoolName: "Demo Public School, Sample City",
    awardKind: "participation",
    edition: "TEJAS Olympiad 2026–27",
    synthetic: true,
  },
  "DEMO-MRIT": {
    studentName: "Sample Student B",
    classLabel: "Class 9",
    stream: "TEJAS Mathematics",
    schoolName: "Specimen Vidyalaya, Example Town",
    awardKind: "merit",
    edition: "TEJAS Olympiad 2026–27",
    synthetic: true,
  },
  "DEMO-GOLD": {
    studentName: "Sample Student C",
    classLabel: "Class 10",
    stream: "TEJAS Future Tech",
    schoolName: "Illustration Senior Secondary School, Placeholder Nagar",
    awardKind: "medal",
    medalTier: "gold",
    edition: "TEJAS Olympiad 2026–27",
    synthetic: true,
  },
};

/** Class ranges used only to keep synthetic demos inside published eligibility. */
const DEMO_STREAM_CLASSES: Record<DemoStream, { min: number; max: number }> = {
  "TEJAS English": { min: 3, max: 10 },
  "TEJAS Mathematics": { min: 3, max: 10 },
  "TEJAS Future Tech": { min: 6, max: 10 },
};

export function classNumberFromLabel(label: string): number | null {
  const match = label.match(/Class\s+(\d{1,2})/i);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isInteger(n) ? n : null;
}

export function demoRecordIsEligible(record: PublicVerificationRecord): boolean {
  const classNumber = classNumberFromLabel(record.classLabel);
  if (classNumber == null) return false;
  const range = DEMO_STREAM_CLASSES[record.stream];
  return classNumber >= range.min && classNumber <= range.max;
}

export const DEMO_CODES = Object.keys(DEMO_RECORDS);

/** Strip anything unexpected and cap length. Output is only used for pattern checks, never for a lookup. */
export function normaliseCode(raw: string): string {
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  return decoded.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 32);
}

export function isDemoCode(raw: string): boolean {
  return DEMO_CODE_PATTERN.test(normaliseCode(raw));
}

/**
 * Design-preview gate. Synthetic demo records are only rendered when the owner/dev sets
 * NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW=1. In production that flag must remain unset.
 */
export function isDesignPreviewEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW === "1";
}

export type VerifyOutcome =
  | { state: "not-open"; code: string }
  | { state: "demo"; code: string; record: PublicVerificationRecord }
  | { state: "demo-unknown"; code: string };

/**
 * Pure, static resolution. No I/O. Real codes can never resolve here:
 *  - preview flag off  -> always "not-open" (nothing is looked up, nothing is revealed)
 *  - preview flag on   -> only the hard-coded DEMO-* records resolve; anything else is "demo-unknown"
 */
export function resolveVerification(
  rawCode: string,
  env: Record<string, string | undefined> = process.env,
): VerifyOutcome {
  const code = normaliseCode(rawCode);
  if (!isDesignPreviewEnabled(env)) return { state: "not-open", code: "" };
  if (DEMO_CODE_PATTERN.test(code) && DEMO_RECORDS[code]) {
    return { state: "demo", code, record: DEMO_RECORDS[code] };
  }
  return { state: "demo-unknown", code: DEMO_CODE_PATTERN.test(code) ? code : "" };
}

export function getDemoRecord(code: string): PublicVerificationRecord | undefined {
  return DEMO_RECORDS[normaliseCode(code)];
}

export const AWARD_LABELS: Record<AwardKind, string> = {
  participation: "Certificate of Participation",
  merit: "Certificate of Merit",
  medal: "Medal Certificate",
};

export const MEDAL_LABELS: Record<MedalTier, string> = {
  gold: "Gold Medal",
  silver: "Silver Medal",
  bronze: "Bronze Medal",
};

export function awardLabel(record: Pick<PublicVerificationRecord, "awardKind" | "medalTier">): string {
  if (record.awardKind === "medal" && record.medalTier) return MEDAL_LABELS[record.medalTier];
  return AWARD_LABELS[record.awardKind];
}
