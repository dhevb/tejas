/**
 * Bank reconciliation types (P7). Read-only: nothing here mutates payment status.
 * No PAN, bank account numbers or secrets are part of any type in this module.
 */

export const RECONCILIATION_CHANNELS = ["school", "individual", "ebook"] as const;
export type ReconciliationChannel = (typeof RECONCILIATION_CHANNELS)[number];

export function isReconciliationChannel(value: unknown): value is ReconciliationChannel {
  return typeof value === "string" && (RECONCILIATION_CHANNELS as readonly string[]).includes(value);
}

/** One payment as recorded by the app (never includes proof files, PAN or bank details). */
export type PaymentReconRow = {
  /** ISO-8601 instant when the payment was reported (falls back to creation time). Empty if unknown. */
  at: string;
  channel: ReconciliationChannel;
  /** School/individual registration reference, or e-book student id. */
  reference: string;
  payer: string;
  enteredUtr: string;
  ocrUtr: string;
  /** Amount in rupees the payer was expected to transfer. */
  expectedAmount: number | null;
  /** The OCR amount figure is not persisted; only the stored match flag is available. */
  ocrAmount: "" | "matched expected" | "did not match expected";
  beneficiaryMatch: string;
  approvalMethod: string;
  status: string;
};

export type ReconciliationFilters = {
  /** Inclusive YYYY-MM-DD in India Standard Time. */
  from?: string;
  /** Inclusive YYYY-MM-DD in India Standard Time. */
  to?: string;
  channel?: ReconciliationChannel | "all";
};

/** A credit line from an uploaded bank statement, reduced to what matching and review need. */
export type BankEntry = {
  /** 1-based spreadsheet row number, for the owner to find the line in their file. */
  rowNumber: number;
  /** YYYY-MM-DD when the statement date could be parsed. */
  date: string | null;
  /** Reference/UTR column value as shown in the statement (may be empty). */
  utr: string;
  /**
   * Safe generic label only — never raw bank narration (may contain account/mobile/PAN).
   * Matching tokens stay internal on ParsedBankEntry and are never exported.
   */
  label: string;
  amountPaise: number;
};

/** Internal parsed form: BankEntry plus candidate tokens used for matching. Never returned to clients. */
export type ParsedBankEntry = BankEntry & { tokens: string[]; /** Raw narration kept only for tokenisation; never exported. */ rawNarration?: string };

export type StatementParse = {
  entries: ParsedBankEntry[];
  skippedDebits: number;
  skippedBlank: number;
  headerRow: number;
  warnings: string[];
};

export type MatchedPair = { app: PaymentReconRow; bank: BankEntry };
export type AppNotInBank = { app: PaymentReconRow; note: string };
export type BankNotInApp = { bank: BankEntry; note: string };

export type ReconciliationResult = {
  matched: MatchedPair[];
  inAppNotInBank: AppNotInBank[];
  inBankNotInApp: BankNotInApp[];
  summary: {
    appRowsCompared: number;
    appRowsWithoutUtr: number;
    bankCredits: number;
    matched: number;
    inAppNotInBank: number;
    inBankNotInApp: number;
    skippedDebits: number;
  };
};
