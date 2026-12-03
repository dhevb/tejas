import { clientKey, noStore, rateLimit, sameOrigin } from "@/lib/registration/http";
import { decideScreenshotPayment, type PaymentDecision } from "@/lib/registration/payment-decision";
import { readPaymentConfig } from "@/lib/registration/payment";
import { detectReceipt } from "@/lib/registration/receipt";
import { referenceIsValid } from "@/lib/registration/reference";
import { readPaymentSubmission } from "@/lib/registration/school";
import { MAX_RECEIPT_BYTES } from "@/lib/registration/schema";
import { extractPaymentScreenshotAsync } from "@/lib/registration/screenshot-ocr";
import { attachReceipt, readRegistration, toPublicSummary, transactionSeenBefore } from "@/lib/registration/store";
import { claimUtr, noteUtr, releaseUtr, utrOwner, utrRegistryUnavailableMessage } from "@/lib/registration/utr-claim";

export const runtime = "nodejs";
export const maxDuration = 60;

function blockAutoApproval(decision: PaymentDecision, reason: string): PaymentDecision {
  return {
    outcome: "exception",
    approvalMethod: "pending_exception",
    reason,
    verificationLabel: "screenshot_ocr_exception",
    checks: { ...decision.checks, confidence: decision.checks.confidence },
  };
}

export async function POST(request: Request, context: { params: Promise<{ reference: string }> }) {
  if (!sameOrigin(request)) return noStore({ ok: false, formErrors: ["Open this page on the TEJAS website and try again."] }, 403);
  const client = clientKey(request);
  if (!client) return noStore({ ok: false, formErrors: ["Request could not be rate-limited safely."] }, 503);
  if (!rateLimit(`receipt:${client}`, 8, 60 * 60 * 1000)) return noStore({ ok: false, formErrors: ["Too many attempts. Wait and try again."] }, 429);
  const { reference } = await context.params;
  if (!referenceIsValid(reference)) return noStore({ ok: false, formErrors: ["Registration not found."] }, 404);
  const payment = await readPaymentConfig();
  if (!payment.activated) {
    return noStore({ ok: false, formErrors: ["Payment-proof submission is not open yet. Keep the registration reference and the transaction details until the secure payment system is operational."] }, 400);
  }
  const record = await readRegistration(reference);
  if (!record) return noStore({ ok: false, formErrors: ["Registration not found."] }, 404);
  if (record.payment.status === "confirmed" || record.payment.status === "reported" || record.payment.status === "refund_pending") {
    return noStore({ ok: false, formErrors: ["A payment update is already on file for this reference."] }, 409);
  }
  const form = await request.formData();
  const amountDue = record.fee.amountDue ?? record.fee.payableToTejas;
  const paid = readPaymentSubmission(form, amountDue);
  const receiptFile = form.get("receipt");
  if (!paid.value || !(receiptFile instanceof File)) {
    return noStore({ ok: false, fieldErrors: paid.errors, formErrors: ["Enter the payment details and upload the proof. Both the screenshot and the UTR are required."] }, 400);
  }
  if (await transactionSeenBefore(paid.value.transactionReference)) {
    return noStore({ ok: false, formErrors: ["This transaction reference is already recorded."] }, 409);
  }
  if (receiptFile.size > MAX_RECEIPT_BYTES) return noStore({ ok: false, formErrors: ["The receipt is larger than 5 MB."] }, 413);
  const bytes = Buffer.from(await receiptFile.arrayBuffer());
  const ext = detectReceipt(bytes, receiptFile.name);
  if (!ext) return noStore({ ok: false, formErrors: ["Upload the receipt as a JPG, PNG, or PDF."] }, 400);
  if (ext === "pdf") {
    return noStore({ ok: false, formErrors: ["Upload a JPG or PNG payment screenshot. PDF proofs cannot be read automatically and are not accepted here."] }, 400);
  }

  const channel = record.channel === "individual-registration" ? "individual-registration" : "school-registration";
  const owner = utrOwner(channel, reference);
  const claimed = await claimUtr(paid.value.transactionReference, channel, owner);
  if (!claimed.ok && claimed.error === "duplicate") {
    return noStore({ ok: false, formErrors: ["This UTR is already used for another payment."] }, 409);
  }
  if (!claimed.ok && claimed.error === "invalid") {
    return noStore({ ok: false, formErrors: ["Enter a valid UTR / transaction reference."] }, 400);
  }
  const uniquenessOk = claimed.ok;

  try {
    const ocr = await extractPaymentScreenshotAsync(bytes);
    let decision = decideScreenshotPayment({
      enteredUtr: paid.value.transactionReference,
      extractedUtr: ocr.utr,
      extractedBeneficiary: ocr.beneficiary,
      extractedAmount: ocr.amountInr,
      paymentStatus: ocr.paymentStatus,
      expectedAmount: amountDue,
      ocrConfidence: ocr.confidence,
      purpose: "registration",
      utrAlreadyUsed: false,
      ocrSource: ocr.source,
    });
    if (!uniquenessOk) {
      decision = blockAutoApproval(decision, utrRegistryUnavailableMessage());
    }

    // Policy (Master Audit §4): screenshot OCR is advisory only. It never
    // confirms a payment by itself — every submission, matched or not, is
    // queued as "reported" until an authorised staff member verifies it.
    // The OCR decision is stored with the record for the reviewer.
    const updated = await attachReceipt(reference, paid.value.transactionReference, bytes, ext, {
      mode: paid.value.mode,
      paidOn: paid.value.paidOn,
      payerName: paid.value.payerName,
      status: "reported",
      enteredUtr: paid.value.transactionReference,
      extractedUtr: ocr.utr,
      approvalMethod: decision.approvalMethod,
      verificationLabel: decision.verificationLabel,
      beneficiaryMatch: decision.checks.beneficiary,
      amountMatch: decision.checks.amount === "match",
      reviewNote: decision.reason,
    });
    if (!updated) {
      if (uniquenessOk) await releaseUtr(paid.value.transactionReference, owner);
      return noStore({ ok: false, formErrors: ["The receipt could not be saved."] }, 409);
    }

    if (uniquenessOk) {
      await noteUtr(paid.value.transactionReference, owner, {
        extractedUtr: ocr.utr,
        reviewReason: decision.reason,
        proofExt: ext,
        amountDue,
        paymentStatus: updated.payment.status,
        approvalMethod: decision.approvalMethod,
      });
    }

    return noStore({
      ok: true,
      registration: toPublicSummary(updated),
      paymentDecision: {
        outcome: decision.outcome,
        approvalMethod: decision.approvalMethod,
        reason: decision.reason,
        verificationLabel: decision.verificationLabel,
        utrClaim: uniquenessOk ? "claimed" : "unavailable",
      },
    });
  } catch {
    if (uniquenessOk) await releaseUtr(paid.value.transactionReference, owner);
    console.error("payment proof save failed");
    return noStore({ ok: false, formErrors: ["The payment proof could not be saved. The payment was not marked as verified."] }, 503);
  }
}
