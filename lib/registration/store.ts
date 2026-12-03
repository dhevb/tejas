import { createHash } from "node:crypto";
import { access, chmod, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import path from "node:path";
import { paymentProofsAccepted } from "@/lib/registration/durable";
import { presentFee, type FeeBreakdown } from "@/lib/registration/fee";
import { maskPan } from "@/lib/registration/fields";
import { panHolderLabel } from "@/lib/registration/school";
import type { SchoolForm } from "@/lib/registration/school";
import { streamById } from "@/lib/registration/schema";
import type { StudentRecord } from "@/lib/registration/sheet";
import { parseIndiaAddress, locationLabel } from "@/lib/registration/india-address";
import {
  addPaymentBucket,
  classMetricsForRegistration,
  ensureStandardClassRows,
  countStreamRegistrations,
  countUniqueSchoolNames,
  countUniqueStudents,
  driveSyncLabel,
  driveSyncStatusForRegistration,
  emptyPaymentBuckets,
  finalizeClassBreakdown,
  mergeClassMetricIntoBreakdown,
  olympiadPlacementsForStudents,
  studentIdentityKey,
  type ClassBreakdownRow,
  type ClassMetric,
  type DriveSyncStatus,
  type OlympiadPlacement,
} from "@/lib/registration/staff-metrics";
import {
  attachReceipt as attachRemoteReceipt,
  configured as remoteConfigured,
  findIdempotent as findRemoteIdempotent,
  insertRegistration,
  listRegistrations,
  panSeen,
  readReceipt as readRemoteReceipt,
  readRegistration as readRemoteRegistration,
  readUpload as readRemoteUpload,
  receiptExists as remoteReceiptExists,
  storeIdempotency as storeRemoteIdempotency,
  transactionSeen,
  updatePayment as updateRemotePayment,
  uploadExists as remoteUploadExists,
} from "@/lib/registration/database";
import { dataDir } from "@/lib/registration/paths";
import { referenceIsValid } from "@/lib/registration/reference";
import { openBytes, sealBytes } from "@/lib/registration/seal";

export type PaymentStatus = "pending_instructions" | "awaiting_payment" | "reported" | "confirmed" | "rejected" | "refund_pending";

export type PaymentEvent = {
  at: string;
  status: PaymentStatus;
  note: string | null;
  actor?: string;
};

export type RegistrationRecord = {
  reference: string;
  createdAt: string;
  school: SchoolForm;
  students: StudentRecord[];
  fee: FeeBreakdown;
  channel?: "school-registration" | "individual-registration";
  payment: {
    status: PaymentStatus;
    transactionReference: string | null;
    reviewNote: string | null;
    mode?: string | null;
    paidOn?: string | null;
    payerName?: string | null;
    history?: PaymentEvent[];
    enteredUtr?: string | null;
    extractedUtr?: string | null;
    approvalMethod?: "screenshot_ocr_match" | "pending_exception" | "staff" | null;
    verificationLabel?: "screenshot_ocr_match" | "screenshot_ocr_exception" | null;
    beneficiaryMatch?: string | null;
    amountMatch?: boolean | null;
  };
  uploadExt: "xlsx" | "xls" | "csv";
  receiptExt: "pdf" | "jpg" | "png" | "webp" | null;
};

export type PublicSummary = {
  reference: string;
  schoolName: string;
  studentCount: number;
  studentStreamRegistrations: number;
  totalStudentFees: number;
  payableToTejas: number;
  schoolShare: number;
  registrationSchoolShare: number;
  registrationPayable: number;
  bookSchoolShare: number;
  bookPayable: number;
  grossTotal: number;
  printedBookAmount: number;
  ebookAmount: number;
  amountDue: number;
  schoolShareApproved: boolean;
  paymentStatus: PaymentStatus;
  paymentLabel: string;
  nextStep: string;
  emailSent: false;
};

const STATUS_LABEL: Record<PaymentStatus, string> = {
  pending_instructions: "Payment Pending",
  awaiting_payment: "Payment Pending",
  reported: "Proof Submitted / Verification Awaiting",
  confirmed: "Payment Verified / Amount Received",
  rejected: "Rejected / Not Received",
  refund_pending: "Refund/Adjustment Pending",
};

const NEXT_STEP: Record<PaymentStatus, string> = {
  pending_instructions:
    "The official account details are on the registration page. Payment-proof submission is not open yet. Keep this reference. This submission does not confirm payment. No confirmation email has been sent.",
  awaiting_payment:
    "This registration is saved. It is not a payment receipt. When you pay the amount payable to TEJAS Olympiad through the official instructions, you can add the transaction reference on this page. No confirmation email has been sent.",
  reported:
    "Payment proof received. Payment verification is pending. Registration will be confirmed after verification. Uploading proof does not by itself confirm payment. No confirmation email has been sent.",
  confirmed: "TEJAS Olympiad has confirmed the payment against this reference. No confirmation email has been sent.",
  rejected: "The reported payment was not accepted. Use the contact on this website before transferring any further amount. No confirmation email has been sent.",
  refund_pending: "A refund or adjustment is pending. This is not a new payment confirmation. No confirmation email has been sent.",
};

function nextStepFor(record: RegistrationRecord): string {
  if ((record.payment.status === "pending_instructions" || record.payment.status === "awaiting_payment") && paymentProofsAccepted()) {
    return "This registration is saved. It is not a payment receipt. Transfer the net amount payable to TEJAS to the official account, then upload the proof on this page. The school retains its share. Uploading the proof does not confirm the payment. No confirmation email has been sent.";
  }
  return NEXT_STEP[record.payment.status];
}

export function toPublicSummary(record: RegistrationRecord): PublicSummary {
  const fee = presentFee(record.fee);
  return {
    reference: record.reference,
    schoolName: record.school.schoolName,
    studentCount: record.students.length,
    studentStreamRegistrations: fee.studentStreamRegistrations,
    totalStudentFees: fee.totalStudentFees,
    payableToTejas: fee.registrationPayable,
    schoolShare: fee.schoolShare,
    registrationSchoolShare: fee.registrationSchoolShare,
    registrationPayable: fee.registrationPayable,
    bookSchoolShare: fee.bookSchoolShare,
    bookPayable: fee.bookPayable,
    grossTotal: fee.grossTotal,
    printedBookAmount: fee.printedBookAmount,
    ebookAmount: fee.ebookAmount,
    amountDue: fee.amountDue,
    schoolShareApproved: record.fee.schoolShareApproved === true,
    paymentStatus: record.payment.status,
    paymentLabel: STATUS_LABEL[record.payment.status],
    nextStep: nextStepFor(record),
    emailSent: false,
  };
}

function regDir(reference: string) {
  if (!referenceIsValid(reference)) throw new Error("Invalid reference.");
  return path.join(dataDir(), "registrations", reference);
}

async function writePrivate(file: string, bytes: Buffer) {
  await writeFile(file, bytes, { mode: 0o600 });
  await chmod(file, 0o600);
}

export async function saveRegistration(input: {
  reference: string;
  school: SchoolForm;
  students: StudentRecord[];
  fee: FeeBreakdown;
  status: PaymentStatus;
  transactionReference: string | null;
  paymentMode?: string | null;
  paidOn?: string | null;
  payerName?: string | null;
  upload: Buffer;
  uploadExt: RegistrationRecord["uploadExt"];
  receipt: Buffer | null;
  receiptExt: RegistrationRecord["receiptExt"];
  idempotencyKey?: string;
  payloadHash?: string;
  channel?: RegistrationRecord["channel"];
}): Promise<RegistrationRecord> {
  const record: RegistrationRecord = {
    reference: input.reference,
    createdAt: new Date().toISOString(),
    channel: input.channel ?? "school-registration",
    school: input.school,
    students: input.students,
    fee: input.fee,
    payment: {
      status: input.status,
      transactionReference: input.transactionReference,
      reviewNote: null,
      mode: input.paymentMode ?? null,
      paidOn: input.paidOn ?? null,
      payerName: input.payerName ?? null,
      history: [{ at: new Date().toISOString(), status: input.status, note: input.status === "reported" ? "Payment Submitted" : "Payment Pending" }],
    },
    uploadExt: input.uploadExt,
    receiptExt: input.receipt ? input.receiptExt : null,
  };
  if (remoteConfigured()) {
    await insertRegistration(
      record,
      { upload: input.upload, receipt: input.receipt },
      input.idempotencyKey && input.payloadHash ? { key: input.idempotencyKey, hash: input.payloadHash } : undefined,
    );
    console.info(`registration stored ${input.reference} students=${input.students.length} streams=${input.fee.studentStreamRegistrations} durable=yes`);
    return record;
  }
  if (process.env.VERCEL === "1") {
    throw new Error("Registration storage is not configured.");
  }
  const dir = regDir(input.reference);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await chmod(path.dirname(dir), 0o700).catch(() => undefined);
  await writePrivate(path.join(dir, "record.json"), sealBytes(Buffer.from(JSON.stringify(record))));
  await writePrivate(path.join(dir, `upload.${input.uploadExt}`), sealBytes(input.upload));
  if (input.receipt && input.receiptExt) {
    await writePrivate(path.join(dir, `receipt.${input.receiptExt}`), sealBytes(input.receipt));
  }
  if (input.idempotencyKey && input.payloadHash) await storeIdempotency(input.idempotencyKey, input.reference, input.payloadHash);
  console.info(`registration stored ${input.reference} students=${input.students.length} streams=${input.fee.studentStreamRegistrations} durable=no`);
  return record;
}

export async function readRegistration(reference: string): Promise<RegistrationRecord | null> {
  if (!referenceIsValid(reference)) return null;
  if (remoteConfigured()) return readRemoteRegistration(reference);
  try {
    const raw = await readFile(path.join(regDir(reference), "record.json"));
    const parsed = JSON.parse(openBytes(raw).toString("utf8")) as RegistrationRecord;
    if (parsed.reference !== reference) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function readUpload(reference: string): Promise<{ filename: string; bytes: Buffer } | null> {
  const record = await readRegistration(reference);
  if (!record) return null;
  if (remoteConfigured()) {
    const bytes = await readRemoteUpload(reference, record.uploadExt);
    return bytes ? { filename: `tejas-upload-${reference}.${record.uploadExt}`, bytes } : null;
  }
  try {
    const bytes = openBytes(await readFile(path.join(regDir(reference), `upload.${record.uploadExt}`)));
    return { filename: `tejas-upload-${reference}.${record.uploadExt}`, bytes };
  } catch {
    return null;
  }
}

export async function readReceipt(reference: string): Promise<{ filename: string; bytes: Buffer; contentType: string } | null> {
  const record = await readRegistration(reference);
  if (!record?.receiptExt) return null;
  const types = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
  if (remoteConfigured()) {
    const bytes = await readRemoteReceipt(reference, record.receiptExt);
    return bytes ? { filename: `tejas-receipt-${reference}.${record.receiptExt}`, bytes, contentType: types[record.receiptExt] } : null;
  }
  try {
    const bytes = openBytes(await readFile(path.join(regDir(reference), `receipt.${record.receiptExt}`)));
    return { filename: `tejas-receipt-${reference}.${record.receiptExt}`, bytes, contentType: types[record.receiptExt] };
  } catch {
    return null;
  }
}

/** True when the student upload object/file exists — does not load file bytes. */
export async function uploadExists(reference: string): Promise<boolean> {
  const record = await readRegistration(reference);
  if (!record) return false;
  if (remoteConfigured()) return remoteUploadExists(reference, record.uploadExt);
  try {
    await access(path.join(regDir(reference), `upload.${record.uploadExt}`), fsConstants.R_OK);
    return true;
  } catch {
    return false;
  }
}

/** True when a payment-proof file exists for this registration — does not load file bytes. */
export async function receiptExists(reference: string): Promise<boolean> {
  const record = await readRegistration(reference);
  if (!record?.receiptExt) return false;
  if (remoteConfigured()) return remoteReceiptExists(reference, record.receiptExt);
  try {
    await access(path.join(regDir(reference), `receipt.${record.receiptExt}`), fsConstants.R_OK);
    return true;
  } catch {
    return false;
  }
}

export async function updatePayment(reference: string, status: PaymentStatus, reviewNote: string | null, actor = "staff"): Promise<RegistrationRecord | null> {
  const record = await readRegistration(reference);
  if (!record) return null;
  if (record.payment.status === status) return record;
  const next: RegistrationRecord = {
    ...record,
    payment: {
      ...record.payment,
      status,
      reviewNote,
      history: [...(record.payment.history ?? []), { at: new Date().toISOString(), status, note: reviewNote, actor }],
    },
  };
  if (remoteConfigured()) {
    const saved = await updateRemotePayment(reference, next, actor);
    if (saved === "missing") return null;
    if (saved === "unchanged") return readRegistration(reference);
    console.info(`payment status ${reference} ${status} durable=yes`);
    return next;
  }
  if (process.env.VERCEL === "1") throw new Error("Registration storage is not configured.");
  await writePrivate(path.join(regDir(reference), "record.json"), sealBytes(Buffer.from(JSON.stringify(next))));
  console.info(`payment status ${reference} ${status} durable=no`);
  return next;
}

export async function attachReceipt(
  reference: string,
  transactionReference: string,
  receipt: Buffer,
  receiptExt: NonNullable<RegistrationRecord["receiptExt"]>,
  meta: {
    mode: string;
    paidOn: string;
    payerName: string;
    status?: PaymentStatus;
    enteredUtr?: string | null;
    extractedUtr?: string | null;
    approvalMethod?: RegistrationRecord["payment"]["approvalMethod"];
    verificationLabel?: RegistrationRecord["payment"]["verificationLabel"];
    beneficiaryMatch?: string | null;
    amountMatch?: boolean | null;
    reviewNote?: string | null;
  },
): Promise<RegistrationRecord | null> {
  const record = await readRegistration(reference);
  if (!record) return null;
  if (record.payment.status === "confirmed" || record.payment.status === "reported" || record.payment.status === "refund_pending") return null;
  const nextStatus = meta.status ?? "reported";
  record.payment.status = nextStatus;
  record.payment.transactionReference = transactionReference;
  record.payment.mode = meta.mode;
  record.payment.paidOn = meta.paidOn;
  record.payment.payerName = meta.payerName;
  record.payment.enteredUtr = meta.enteredUtr ?? transactionReference;
  record.payment.extractedUtr = meta.extractedUtr ?? null;
  record.payment.approvalMethod = meta.approvalMethod ?? null;
  record.payment.verificationLabel = meta.verificationLabel ?? null;
  record.payment.beneficiaryMatch = meta.beneficiaryMatch ?? null;
  record.payment.amountMatch = meta.amountMatch ?? null;
  record.payment.reviewNote = meta.reviewNote ?? record.payment.reviewNote;
  const purpose = "Registration fee";
  record.payment.history = [
    ...(record.payment.history ?? []),
    {
      at: new Date().toISOString(),
      status: nextStatus,
      note: meta.approvalMethod === "screenshot_ocr_match"
        ? `${purpose}; screenshot OCR matched the entered details — queued for staff verification (not bank-statement confirmation)`
        : purpose,
      actor: "school",
    },
  ];
  record.receiptExt = receiptExt;
  if (remoteConfigured()) {
    await attachRemoteReceipt(reference, record, receipt);
    console.info(`payment ${nextStatus} ${reference} durable=yes`);
    return record;
  }
  if (process.env.VERCEL === "1") throw new Error("Registration storage is not configured.");
  await writePrivate(path.join(regDir(reference), "record.json"), sealBytes(Buffer.from(JSON.stringify(record))));
  await writePrivate(path.join(regDir(reference), `receipt.${receiptExt}`), sealBytes(receipt));
  console.info(`payment ${nextStatus} ${reference} durable=no`);
  return record;
}

export async function listStoredRegistrations(): Promise<RegistrationRecord[]> {
  if (remoteConfigured()) return listRegistrations();
  const root = path.join(dataDir(), "registrations");
  let names: string[] = [];
  try {
    names = await readdir(root);
  } catch {
    return [];
  }
  const records: RegistrationRecord[] = [];
  for (const name of names) {
    if (!referenceIsValid(name)) continue;
    const record = await readRegistration(name);
    if (record) records.push(record);
  }
  return records;
}

export async function panSeenBefore(pan: string): Promise<boolean> {
  if (remoteConfigured()) return panSeen(pan);
  const records = await listStoredRegistrations();
  return records.some((record) => record.school.pan === pan);
}

export async function transactionSeenBefore(reference: string): Promise<boolean> {
  const needle = reference.trim().toUpperCase();
  if (!needle) return false;
  if (remoteConfigured()) return transactionSeen(needle);
  const records = await listStoredRegistrations();
  return records.some((record) => (record.payment.transactionReference ?? "").trim().toUpperCase() === needle);
}

export type StaffRow = PublicSummary & {
  channel: RegistrationRecord["channel"];
  coordinatorName: string;
  coordinatorEmail: string;
  coordinatorMobile: string;
  coordinatorDesignation: string;
  principalName: string;
  principalMobile: string;
  principalEmail: string;
  maskedPan: string;
  panHolderLabel: string;
  panDuplicate: boolean;
  createdAt: string;
  printedBooks: number;
  ebookAccess: number;
  transactionReference: string | null;
  paymentMode: string | null;
  uniqueStudentCount: number;
  englishCount: number;
  mathematicsCount: number;
  technologyCount: number;
  driveSyncStatus: DriveSyncStatus;
  driveSyncLabel: string;
  approvalMethod: RegistrationRecord["payment"]["approvalMethod"];
  /** Original school address — never rewritten by geo parsing. */
  schoolAddress: string;
  /** Derived from address only; empty stored school.state/district are not used. */
  derivedState: string | null;
  derivedDistrict: string | null;
  stateKey: string;
  districtKey: string;
  locationLabel: string;
  locationIdentified: boolean;
  locationNotes: string[];
  classMetrics: ClassMetric[];
  /** Compact hashed placements for Owner stream×class unique-student matrix. */
  olympiadPlacements: OlympiadPlacement[];
  lastUpdatedAt: string;
};

export type StaffOverview = {
  schools: number;
  uniqueSchools: number;
  schoolRegistrations: number;
  individualRegistrations: number;
  students: number;
  uniqueStudents: number;
  studentStreams: number;
  englishEntries: number;
  mathematicsEntries: number;
  technologyEntries: number;
  amountDue: number;
  grossCollected: number;
  schoolShare: number;
  /** Confirmed TEJAS remittance (saved amountDue) only — never pending/reported/rejected. */
  amountReceived: number;
  /** Confirmed saved grossTotal only. */
  confirmedGrossReceived: number;
  /** Confirmed saved schoolShare only. */
  confirmedSchoolShare: number;
  pendingPayable: number;
  pendingGross: number;
  awaitingPaymentCount: number;
  awaitingPaymentAmount: number;
  awaitingPaymentGross: number;
  reportedCount: number;
  reportedAmount: number;
  reportedGross: number;
  confirmedCount: number;
  rejectedCount: number;
  rejectedPayable: number;
  rejectedGross: number;
  refundPendingCount: number;
  refundPendingAmount: number;
  refundPendingGross: number;
  /** @deprecated use rejectedCount; kept for older clients */
  rejectedOrRefund: number;
  bookGross: number;
  bookSchoolShare: number;
  bookPayable: number;
  classCounts: Record<string, number>;
  streamCounts: Record<string, number>;
  classBreakdown: ClassBreakdownRow[];
  printedBooks: number;
  ebookAccess: number;
  payments: Record<PaymentStatus, number>;
};

export async function staffSnapshot(): Promise<{ registrations: StaffRow[]; overview: StaffOverview }> {
  const records = await listStoredRegistrations();
  const payments: Record<PaymentStatus, number> = {
    pending_instructions: 0,
    awaiting_payment: 0,
    reported: 0,
    confirmed: 0,
    rejected: 0,
    refund_pending: 0,
  };
  const classCounts: Record<string, number> = {};
  const streamCounts: Record<string, number> = {};
  let students = 0;
  let uniqueStudents = 0;
  let studentStreams = 0;
  let englishEntries = 0;
  let mathematicsEntries = 0;
  let technologyEntries = 0;
  let amountDue = 0;
  let grossCollected = 0;
  let schoolShare = 0;
  let bookGross = 0; // printed-book historical aggregates only
  let bookSchoolShare = 0;
  let bookPayable = 0;
  let printedBooks = 0;
  let ebookAccess = 0;
  let schoolRegistrations = 0;
  let individualRegistrations = 0;
  const registrations: StaffRow[] = [];
  const buckets = emptyPaymentBuckets();
  const classBreakdownMap = new Map<string, ClassBreakdownRow>();
  for (const record of records) {
    const fee = presentFee(record.fee);
    const streamParts = countStreamRegistrations(record.students);
    const unique = countUniqueStudents(record.students);
    const driveSyncStatus = driveSyncStatusForRegistration(record.reference);
    const channel = record.channel ?? "school-registration";
    const classMetrics = classMetricsForRegistration(record.students, {
      tejas: fee.amountDue,
      gross: fee.grossTotal,
      schoolShare: fee.schoolShare,
    });
    const history = record.payment.history ?? [];
    const lastUpdatedAt = history.length > 0 ? history[history.length - 1]!.at : record.createdAt;
    if (channel === "individual-registration") individualRegistrations += 1;
    else schoolRegistrations += 1;
    payments[record.payment.status] += 1;
    students += record.students.length;
    uniqueStudents += unique.unique;
    studentStreams += fee.studentStreamRegistrations;
    englishEntries += streamParts.english;
    mathematicsEntries += streamParts.mathematics;
    technologyEntries += streamParts.technology;
    amountDue += fee.amountDue;
    grossCollected += fee.grossTotal;
    schoolShare += fee.schoolShare;
    bookGross += fee.printedBookAmount;
    bookSchoolShare += fee.bookSchoolShare;
    bookPayable += fee.bookPayable;
    addPaymentBucket(buckets, record.payment.status, {
      tejas: fee.amountDue,
      gross: fee.grossTotal,
      schoolShare: fee.schoolShare,
    });
    for (const metric of classMetrics) {
      mergeClassMetricIntoBreakdown(classBreakdownMap, metric, record.payment.status);
    }
    const books = record.school.printedBooks === "yes" ? record.school.bookQuantity ?? 0 : 0;
    const ebooks = record.school.ebookAccess === "yes" ? record.students.length : 0;
    printedBooks += books;
    ebookAccess += ebooks;
    for (const student of record.students) {
      const classLabel = student.classLabel || String(student.classNumber);
      classCounts[classLabel] = (classCounts[classLabel] ?? 0) + 1;
      for (const stream of student.streams) {
        const name = streamById(stream).name;
        streamCounts[name] = (streamCounts[name] ?? 0) + 1;
      }
    }
    const location = parseIndiaAddress(record.school.schoolAddress);
    registrations.push({
      ...toPublicSummary(record),
      channel,
      coordinatorName: record.school.coordinatorName,
      coordinatorEmail: record.school.coordinatorEmail,
      coordinatorMobile: record.school.coordinatorMobile,
      coordinatorDesignation: record.school.coordinatorDesignation,
      principalName: record.school.principalName,
      principalMobile: record.school.principalMobile,
      principalEmail: record.school.principalEmail,
      maskedPan: record.school.pan ? maskPan(record.school.pan) : "",
      panHolderLabel: panHolderLabel(record.school.panHolder),
      panDuplicate: record.school.panDuplicate === true,
      createdAt: record.createdAt,
      printedBooks: books,
      ebookAccess: ebooks,
      transactionReference: record.payment.transactionReference,
      paymentMode: record.payment.mode ?? null,
      uniqueStudentCount: unique.unique,
      englishCount: streamParts.english,
      mathematicsCount: streamParts.mathematics,
      technologyCount: streamParts.technology,
      driveSyncStatus,
      driveSyncLabel: driveSyncLabel(driveSyncStatus),
      approvalMethod: record.payment.approvalMethod ?? null,
      schoolAddress: record.school.schoolAddress,
      derivedState: location.state,
      derivedDistrict: location.district,
      stateKey: location.stateKey,
      districtKey: location.districtKey,
      locationLabel: locationLabel(location),
      locationIdentified: location.fullyIdentified,
      locationNotes: location.notes,
      classMetrics,
      olympiadPlacements: olympiadPlacementsForStudents(record.students, (student) =>
        createHash("sha256").update(studentIdentityKey(student)).digest("hex").slice(0, 24),
      ),
      lastUpdatedAt,
    });
  }
  registrations.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const uniqueSchools = countUniqueSchoolNames(registrations);
  return {
    registrations,
    overview: {
      schools: records.length,
      uniqueSchools,
      schoolRegistrations,
      individualRegistrations,
      students,
      uniqueStudents,
      studentStreams,
      englishEntries,
      mathematicsEntries,
      technologyEntries,
      amountDue,
      grossCollected,
      schoolShare,
      amountReceived: buckets.confirmedAmount,
      confirmedGrossReceived: buckets.confirmedGross,
      confirmedSchoolShare: buckets.confirmedSchoolShare,
      pendingPayable: buckets.pendingPayable,
      pendingGross: buckets.pendingGross,
      awaitingPaymentCount: buckets.awaitingCount,
      awaitingPaymentAmount: buckets.awaitingAmount,
      awaitingPaymentGross: buckets.awaitingGross,
      reportedCount: buckets.reportedCount,
      reportedAmount: buckets.reportedAmount,
      reportedGross: buckets.reportedGross,
      confirmedCount: buckets.confirmedCount,
      rejectedCount: buckets.rejectedCount,
      rejectedPayable: buckets.rejectedAmount,
      rejectedGross: buckets.rejectedGross,
      refundPendingCount: buckets.refundPendingCount,
      refundPendingAmount: buckets.refundPendingAmount,
      refundPendingGross: buckets.refundPendingGross,
      rejectedOrRefund: buckets.rejectedCount + buckets.refundPendingCount,
      bookGross,
      bookSchoolShare,
      bookPayable,
      classCounts,
      streamCounts,
      classBreakdown: ensureStandardClassRows(finalizeClassBreakdown(classBreakdownMap)),
      printedBooks,
      ebookAccess,
      payments,
    },
  };
}

type IdemRow = { key: string; reference: string; hash: string; at: number };

function idemPath() {
  return path.join(dataDir(), "idempotency.json");
}

export function payloadHash(parts: Buffer[]): string {
  const hash = createHash("sha256");
  parts.forEach((part) => hash.update(part));
  return hash.digest("hex");
}

export async function findIdempotent(key: string, hash: string): Promise<string | "conflict" | null> {
  if (remoteConfigured()) return findRemoteIdempotent(key, hash);
  const rows = await readIdem();
  const found = rows.find((row) => row.key === key);
  if (!found) return null;
  if (found.hash !== hash) return "conflict";
  return found.reference;
}

export async function storeIdempotency(key: string, reference: string, hash: string) {
  if (remoteConfigured()) {
    await storeRemoteIdempotency(key, reference, hash);
    return;
  }
  const rows = (await readIdem()).filter((row) => row.at > Date.now() - 24 * 60 * 60 * 1000 && row.key !== key);
  rows.push({ key, reference, hash, at: Date.now() });
  await mkdir(dataDir(), { recursive: true, mode: 0o700 });
  await writePrivate(idemPath(), Buffer.from(JSON.stringify(rows.slice(-500))));
}

async function readIdem(): Promise<IdemRow[]> {
  try {
    const parsed = JSON.parse((await readFile(idemPath())).toString("utf8")) as IdemRow[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function statusLabel(status: PaymentStatus): string {
  return STATUS_LABEL[status];
}
