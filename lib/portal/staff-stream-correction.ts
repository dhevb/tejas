import {
  correctionConsumedUnits,
  isCorrectionReference,
  moveCapacityError,
  ownerVerifiedMoveCapacity,
} from "@/lib/portal/stream-correction-reference";

export type CorrectionEntitlement = {
  id: string;
  bookId: string;
  status: string;
  amountInr: number;
  /** Authoritative verified payment capacity; absent legacy/local rows use amountInr. */
  paymentCapacityInr?: number | null;
  paymentCapacityVerifiedBy?: string | null;
  paymentCapacityVerifiedAt?: string | null;
  paymentCapacityReason?: string | null;
  correctionSourceEntitlementId?: string | null;
  transactionReference: string | null;
  note: string | null;
};

export type StreamCorrectionPlan =
  | {
      ok: true;
      targetBookId: string;
      source: CorrectionEntitlement;
      capacityUnits: 1;
      closedRemainderInr: 0 | 49;
      consumedUnitsBefore: number;
      consumedUnitsAfter: number;
    }
  | { ok: false; error: string };

export function planStreamCorrection(input: {
  targetBookId: string | null;
  entitlements: CorrectionEntitlement[];
  sourceEntitlementId: string;
  keepOriginal: boolean;
}): StreamCorrectionPlan {
  if (input.keepOriginal !== false) {
    return { ok: false, error: "Retain mode is disabled. Stream corrections must move the verified payment." };
  }
  if (!input.targetBookId) {
    return { ok: false, error: "That stream is not offered for this student's class." };
  }
  const target = input.entitlements.find((item) => item.bookId === input.targetBookId);
  if (target) {
    if (target.status === "verified") {
      return { ok: false, error: "The student already has verified access to this book. No correction grant is needed." };
    }
    return {
      ok: false,
      error: "A payment for this book already exists but is not verified. Verify it in the Payments queue instead of issuing a correction grant.",
    };
  }
  if (!input.sourceEntitlementId) {
    return { ok: false, error: "Choose the verified payment that authorizes this correction." };
  }
  const source = input.entitlements.find((item) => item.id === input.sourceEntitlementId);
  if (!source) {
    return { ok: false, error: "The selected source payment does not belong to this student." };
  }
  if (source.status !== "verified") {
    return { ok: false, error: "The selected source payment is not verified." };
  }
  if (isCorrectionReference(source.transactionReference)) {
    return {
      ok: false,
      error: "A correction grant cannot be reused as the source for another correction.",
    };
  }
  if (!source.transactionReference) {
    return { ok: false, error: "The selected source has no verified payment reference." };
  }
  const decision = ownerVerifiedMoveCapacity(source);
  if (!decision.ok) return { ok: false, error: moveCapacityError(decision.reason) };
  const consumedUnitsBefore = correctionConsumedUnits(source, input.entitlements);
  if (consumedUnitsBefore !== 1) {
    return {
      ok: false,
      error: "The selected payment has already been allocated by a correction and cannot be moved again.",
    };
  }
  const consumedUnitsAfter = 1;
  return {
    ok: true,
    targetBookId: input.targetBookId,
    source,
    capacityUnits: decision.capacityUnits,
    closedRemainderInr: decision.closedRemainderInr,
    consumedUnitsBefore,
    consumedUnitsAfter,
  };
}
