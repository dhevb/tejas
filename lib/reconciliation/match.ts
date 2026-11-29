import { utrKey } from "@/lib/registration/utr-claim";
import type {
  AppNotInBank,
  BankEntry,
  BankNotInApp,
  MatchedPair,
  ParsedBankEntry,
  PaymentReconRow,
  ReconciliationFilters,
  ReconciliationResult,
  StatementParse,
} from "@/lib/reconciliation/types";

/**
 * Pure matching of app payments against bank credits by UTR + amount.
 * Never mutates payment status (it has no access to any store).
 */

function paise(rupees: number): number {
  return Math.round(rupees * 100);
}

function rupees(amountPaise: number): string {
  return `₹${(amountPaise / 100).toFixed(2)}`;
}

function publicBank(entry: ParsedBankEntry): BankEntry {
  return {
    rowNumber: entry.rowNumber,
    date: entry.date,
    utr: entry.utr,
    narration: entry.narration,
    amountPaise: entry.amountPaise,
  };
}

function appKeys(row: PaymentReconRow): string[] {
  const keys: string[] = [];
  for (const value of [row.enteredUtr, row.ocrUtr]) {
    const key = value ? utrKey(value) : "";
    if (key.length >= 6 && !keys.includes(key)) keys.push(key);
  }
  return keys;
}

function bankInRange(entry: ParsedBankEntry, filters: ReconciliationFilters): boolean {
  if (!entry.date) return true;
  if (filters.from && entry.date < filters.from) return false;
  if (filters.to && entry.date > filters.to) return false;
  return true;
}

export function reconcile(
  appRows: PaymentReconRow[],
  statement: StatementParse,
  filters: ReconciliationFilters = {},
): ReconciliationResult {
  const bankEntries = statement.entries.filter((entry) => bankInRange(entry, filters));
  const byToken = new Map<string, number[]>();
  bankEntries.forEach((entry, index) => {
    for (const token of entry.tokens) {
      const list = byToken.get(token) ?? [];
      list.push(index);
      byToken.set(token, list);
    }
  });

  const consumed = new Set<number>();
  const matched: MatchedPair[] = [];
  const inAppNotInBank: AppNotInBank[] = [];
  let withoutUtr = 0;
  let compared = 0;
  const appByKey = new Map<string, PaymentReconRow[]>();

  for (const row of appRows) {
    const keys = appKeys(row);
    if (keys.length === 0) {
      withoutUtr += 1;
      continue;
    }
    compared += 1;
    for (const key of keys) appByKey.set(key, [...(appByKey.get(key) ?? []), row]);

    const hits: number[] = [];
    for (const key of keys) {
      for (const index of byToken.get(key) ?? []) if (!hits.includes(index)) hits.push(index);
    }
    const open = hits.filter((index) => !consumed.has(index));

    if (row.expectedAmount == null) {
      inAppNotInBank.push({ app: row, note: "No expected amount is recorded, so the amount cannot be matched." });
      continue;
    }
    const expected = paise(row.expectedAmount);
    const exact = open.find((index) => bankEntries[index]!.amountPaise === expected);
    if (exact !== undefined) {
      consumed.add(exact);
      matched.push({ app: row, bank: publicBank(bankEntries[exact]!) });
      continue;
    }
    if (open.length > 0) {
      const first = bankEntries[open[0]!]!;
      inAppNotInBank.push({
        app: row,
        note: `UTR found in bank statement row ${first.rowNumber} but the amount is ${rupees(first.amountPaise)}, expected ${rupees(expected)}.`,
      });
    } else if (hits.length > 0) {
      inAppNotInBank.push({ app: row, note: "UTR was already matched to another payment in this statement (possible duplicate UTR)." });
    } else {
      inAppNotInBank.push({ app: row, note: "UTR not found in the bank statement." });
    }
  }

  const inBankNotInApp: BankNotInApp[] = [];
  bankEntries.forEach((entry, index) => {
    if (consumed.has(index)) return;
    let note = "No payment in the app has this UTR.";
    for (const token of entry.tokens) {
      const rows = appByKey.get(token);
      if (!rows?.length) continue;
      const first = rows[0]!;
      note =
        first.expectedAmount != null && paise(first.expectedAmount) !== entry.amountPaise
          ? `UTR matches app payment ${first.reference} but the amount differs (app expected ${rupees(paise(first.expectedAmount))}).`
          : `UTR matches app payment ${first.reference}, which is already matched to another bank credit (possible duplicate credit).`;
      break;
    }
    inBankNotInApp.push({ bank: publicBank(entry), note });
  });

  return {
    matched,
    inAppNotInBank,
    inBankNotInApp,
    summary: {
      appRowsCompared: compared,
      appRowsWithoutUtr: withoutUtr,
      bankCredits: bankEntries.length,
      matched: matched.length,
      inAppNotInBank: inAppNotInBank.length,
      inBankNotInApp: inBankNotInApp.length,
      skippedDebits: statement.skippedDebits,
    },
  };
}
