/**
 * Payment-safe stream correction planning (Master Audit Req C).
 *
 * The legacy correction superseded every entitlement and created a fresh
 * *unpaid* one ("Earlier payment does not transfer"), so a student who had
 * already paid lost access after a stream fix. This planner enforces the
 * safe rules instead:
 *
 *  - A correction never creates or alters a payment. It allocates an
 *    existing *verified* payment to the correct stream's book.
 *  - The original stream is retained unless the Owner explicitly chooses
 *    otherwise; only the source payment's own entitlement is ever moved.
 *  - A book the student already has active access to is never granted twice.
 *  - A ₹98 verified row is a combined payment: it may cover a second stream,
 *    but the second stream is chosen by the Owner — never inferred.
 */

export type CorrectionEntitlement = {
  bookId: string;
  status: string;
  amountInr: number;
  transactionReference: string | null;
};

export type StreamCorrectionPlan =
  | {
      ok: true;
      targetBookId: string;
      source: CorrectionEntitlement;
      /** True when the source payment is a single combined ₹98 (or larger) transfer. */
      sourceIsCombined: boolean;
    }
  | { ok: false; error: string };

export function planStreamCorrection(input: {
  targetBookId: string | null;
  entitlements: CorrectionEntitlement[];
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
  const verified = input.entitlements.filter((item) => item.status === "verified");
  if (verified.length === 0) {
    return {
      ok: false,
      error: "No verified payment exists on this account, so there is nothing to re-allocate. Verify a payment first.",
    };
  }
  // Prefer a combined (₹98+) payment as the source: it was paid to cover
  // more than one stream. Otherwise allocate the most recent verified row —
  // callers pass entitlements in creation order, so take the last one.
  const source = verified.find((item) => item.amountInr > 49) ?? verified[verified.length - 1];
  return {
    ok: true,
    targetBookId: input.targetBookId,
    source,
    sourceIsCombined: source.amountInr > 49,
  };
}
