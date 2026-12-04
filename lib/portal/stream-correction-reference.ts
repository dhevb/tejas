const CORRECTION_PREFIX = "CORR-";
const SOURCE_NOTE_KEY = "sourceEntitlementId=";

export type CorrectionReferenceEntitlement = {
  id: string;
  status: string;
  amountInr: number;
  correctionSourceEntitlementId?: string | null;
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
  const trimmed = reference.trim();
  if (isCorrectionReference(trimmed)) return "CORR-••••";
  if (trimmed.length <= 4) return "••••";
  return `••••${trimmed.slice(-4)}`;
}

export function correctionCapacityUnits(amountInr: number): number {
  // Phase 65 is move-only: a verified source can authorize exactly one move.
  // Higher historical payment metadata never creates retain capacity.
  return Number.isFinite(amountInr) && amountInr >= 49 ? 1 : 0;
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
      (
        item.correctionSourceEntitlementId === source.id
        || (
          item.correctionSourceEntitlementId == null
          && correctionGrantCitesSource(item.note, source.id)
        )
      ),
  ).length;
  return sourceUnit + correctionUnits;
}

/** Strip control characters, trim whitespace, and cap persisted audit text. */
export function sanitizeCorrectionReason(reason: string): string {
  return reason.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").trim().slice(0, 500);
}
