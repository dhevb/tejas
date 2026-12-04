import {
  correctionCapacityUnits,
  correctionConsumedUnits,
  isCorrectionReference,
} from "@/lib/portal/stream-correction-reference";

export type CorrectionEntitlement = {
  id: string;
  bookId: string;
  status: string;
  amountInr: number;
  /** Authoritative verified payment capacity; absent legacy/local rows use amountInr. */
  paymentCapacityInr?: number;
  transactionReference: string | null;
  note: string | null;
};

export type StreamCorrectionPlan =
  | {
      ok: true;
      targetBookId: string;
      source: CorrectionEntitlement;
      capacityUnits: number;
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
  const capacityInr = source.paymentCapacityInr ?? source.amountInr;
  const capacityUnits = correctionCapacityUnits(capacityInr);
  if (capacityUnits < 1) {
    return { ok: false, error: "The selected payment has less than ₹49 verified capacity." };
  }
  const consumedUnitsBefore = correctionConsumedUnits(source, input.entitlements);
  if (consumedUnitsBefore > capacityUnits) {
    return { ok: false, error: "The selected payment's correction capacity is already over-allocated." };
  }
  const consumedUnitsAfter = input.keepOriginal ? consumedUnitsBefore + 1 : consumedUnitsBefore;
  if (consumedUnitsAfter > capacityUnits) {
    return {
      ok: false,
      error: `Keeping the original book needs another payment unit. This ₹${capacityInr} payment has no remaining correction capacity; choose move mode instead.`,
    };
  }
  return {
    ok: true,
    targetBookId: input.targetBookId,
    source,
    capacityUnits,
    consumedUnitsBefore,
    consumedUnitsAfter,
  };
}
