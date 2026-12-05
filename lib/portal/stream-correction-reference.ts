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

export type MoveCapacitySource = {
  amountInr: number;
  /** Stored capacity. Absent rows use amountInr, which the fee constraint keeps at ₹49. */
  paymentCapacityInr?: number | null;
  /** Existing SQL evidence columns. A client request cannot supply these. */
  paymentCapacityVerifiedBy?: string | null;
  paymentCapacityVerifiedAt?: string | null;
  paymentCapacityReason?: string | null;
};

export type MoveCapacityDecision =
  | { ok: true; capacityInr: 49 | 98; capacityUnits: 1; closedRemainderInr: 0 | 49 }
  | { ok: false; reason: "insufficient" | "ambiguous" };

/**
 * One move unit for an exact denomination. ₹98 is not two units.
 * Callers must still require Owner-verified metadata before accepting ₹98.
 */
export function correctionCapacityUnits(amountInr: number): number {
  return amountInr === 49 || amountInr === 98 ? 1 : 0;
}

function verifiedLabel(value: string | null | undefined, min: number, max: number): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length >= min && trimmed.length <= max;
}

/**
 * Same acceptance rule as the held move function.
 * ₹98 is one move only when the existing capacity columns record verifier, time and reason.
 */
export function ownerVerifiedMoveCapacity(source: MoveCapacitySource): MoveCapacityDecision {
  const capacity = source.paymentCapacityInr ?? source.amountInr;
  if (typeof capacity !== "number" || !Number.isFinite(capacity)) {
    return { ok: false, reason: "ambiguous" };
  }
  if (capacity < 49) return { ok: false, reason: "insufficient" };
  if (capacity === 49) {
    return { ok: true, capacityInr: 49, capacityUnits: 1, closedRemainderInr: 0 };
  }
  if (
    capacity === 98 &&
    verifiedLabel(source.paymentCapacityVerifiedBy, 1, 120) &&
    typeof source.paymentCapacityVerifiedAt === "string" &&
    source.paymentCapacityVerifiedAt.trim() !== "" &&
    verifiedLabel(source.paymentCapacityReason, 10, 500)
  ) {
    return { ok: true, capacityInr: 98, capacityUnits: 1, closedRemainderInr: 49 };
  }
  return { ok: false, reason: "ambiguous" };
}

export function moveCapacityError(reason: "insufficient" | "ambiguous"): string {
  if (reason === "insufficient") return "The selected payment has less than ₹49 verified capacity.";
  return "The selected payment capacity is ambiguous.";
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
