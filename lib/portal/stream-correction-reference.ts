const CORRECTION_PREFIX = "CORR-";
const SOURCE_NOTE_KEY = "sourceEntitlementId=";

export type CorrectionReferenceEntitlement = {
  id: string;
  status: string;
  amountInr: number;
  transactionReference: string | null;
  note?: string | null;
};

/** Correction grants are internal allocation references, never bank UTRs. */
export function isCorrectionReference(reference: string | null | undefined): boolean {
  return typeof reference === "string" && reference.startsWith(CORRECTION_PREFIX);
}

export function buildCorrectionReference(grantId: string): string {
  const compact = grantId.replaceAll("-", "");
  if (!/^[0-9a-f]{32}$/i.test(compact)) {
    throw new Error("A UUID grant id is required to build a correction reference.");
  }
  return `${CORRECTION_PREFIX}${compact.toLowerCase()}`;
}

export function maskPaymentReference(reference: string | null | undefined): string {
  if (!reference) return "—";
  return `${reference.slice(0, 4)}••••`;
}

export function correctionCapacityUnits(amountInr: number): number {
  return Math.max(1, Math.floor(amountInr / 49));
}

export function correctionSourceNote(sourceEntitlementId: string): string {
  return `${SOURCE_NOTE_KEY}${sourceEntitlementId}`;
}

export function correctionGrantCitesSource(note: string | null | undefined, sourceEntitlementId: string): boolean {
  return typeof note === "string" && note.includes(correctionSourceNote(sourceEntitlementId));
}

export function correctionConsumedUnits(
  source: CorrectionReferenceEntitlement,
  entitlements: CorrectionReferenceEntitlement[],
): number {
  const sourceUnit = source.status === "verified" ? 1 : 0;
  const correctionUnits = entitlements.filter(
    (item) =>
      item.status === "verified" &&
      isCorrectionReference(item.transactionReference) &&
      correctionGrantCitesSource(item.note, source.id),
  ).length;
  return sourceUnit + correctionUnits;
}

/** Strip control characters, trim whitespace, and cap persisted audit text. */
export function sanitizeCorrectionReason(reason: string): string {
  return reason.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").trim().slice(0, 500);
}
