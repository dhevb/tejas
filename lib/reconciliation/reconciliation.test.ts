import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import * as XLSX from "xlsx";
import { csvCell, guardCell, parseCsv } from "@/lib/reconciliation/csv";
import {
  RECON_EXPORT_HEADERS,
  paymentsToReconciliationCsv,
  paymentsToReconciliationXlsx,
} from "@/lib/reconciliation/export";
import { reconcile } from "@/lib/reconciliation/match";
import {
  ebookEntitlementToReconRow,
  filterReconRows,
  formatIst,
  parseFilters,
  registrationToReconRow,
} from "@/lib/reconciliation/payment-rows";
import { reconciliationToCsv, reconciliationToXlsx } from "@/lib/reconciliation/report";
import {
  MAX_STATEMENT_BYTES,
  StatementError,
  parseAmountPaise,
  parseStatementFile,
  parseStatementTable,
} from "@/lib/reconciliation/statement";
import type { PaymentReconRow } from "@/lib/reconciliation/types";
import { registrationsToCsv } from "@/lib/registration/reports";
import type { RegistrationRecord } from "@/lib/registration/store";

const FIXTURES = path.join("lib", "reconciliation", "fixtures");
const fixture = (name: string) => readFileSync(path.join(FIXTURES, name));

function registration(overrides: {
  reference?: string;
  channel?: RegistrationRecord["channel"];
  schoolName?: string;
  pan?: string;
  payment?: Partial<RegistrationRecord["payment"]>;
  amountDue?: number;
  createdAt?: string;
}): RegistrationRecord {
  return {
    reference: overrides.reference ?? "TEJ-SYN-0001",
    createdAt: overrides.createdAt ?? "2026-11-01T04:00:00.000Z",
    channel: overrides.channel,
    school: { schoolName: overrides.schoolName ?? "Synthetic School", pan: overrides.pan ?? "ABCDE1234F" },
    students: [{ fullName: "Synthetic Student" }],
    fee: { totalStudentFees: 0, payableToTejas: 0, schoolShare: 0, amountDue: overrides.amountDue ?? 1200 },
    payment: { status: "reported", transactionReference: null, reviewNote: null, ...overrides.payment },
    uploadExt: "xlsx",
    receiptExt: null,
  } as unknown as RegistrationRecord;
}

function appRow(overrides: Partial<PaymentReconRow>): PaymentReconRow {
  return {
    at: "2026-11-01T04:00:00.000Z",
    channel: "school",
    reference: "REF",
    payer: "Payer",
    enteredUtr: "",
    ocrUtr: "",
    expectedAmount: 100,
    ocrAmount: "",
    beneficiaryMatch: "",
    approvalMethod: "",
    status: "reported",
    ...overrides,
  };
}

const SYNTHETIC_APP_ROWS: PaymentReconRow[] = [
  appRow({ reference: "A", channel: "school", enteredUtr: "SYN425000000001", expectedAmount: 1200 }),
  appRow({ reference: "B", channel: "individual", enteredUtr: "SYN425000000002", expectedAmount: 300 }),
  appRow({ reference: "C", channel: "ebook", enteredUtr: "syn425000000003", expectedAmount: 49 }),
  appRow({ reference: "D", channel: "school", enteredUtr: "SYN425000000004", expectedAmount: 500 }),
  appRow({ reference: "E", channel: "individual", enteredUtr: "SYN425000000005", expectedAmount: 300 }),
  appRow({ reference: "F", channel: "ebook", enteredUtr: "", expectedAmount: 49, status: "unpaid" }),
];

// ---------------------------------------------------------------- CSV helpers

test("guardCell matches the registration report CSV injection guard", () => {
  const payer = '=HYPERLINK("http://x","y")';
  const csv = registrationsToCsv([registration({ payment: { payerName: payer } })], "payments", false);
  const reconCell = csvCell(payer);
  assert.ok(csv.includes(reconCell), "registration report and reconciliation guard must produce the same cell");
  for (const value of ["=1+1", "+1", "-1", "@SUM(A1)"]) assert.equal(guardCell(value), `'${value}`);
  assert.equal(guardCell("\t=1"), "'\t=1");
  assert.equal(guardCell("plain"), "plain");
  assert.equal(guardCell(12), "12");
});

test("parseCsv handles BOM, quotes, CRLF, embedded commas and semicolons", () => {
  const rows = parseCsv('\uFEFFa,b,c\r\n"x, y","say ""hi""",z\r\n');
  assert.deepEqual(rows, [["a", "b", "c"], ["x, y", 'say "hi"', "z"]]);
  assert.deepEqual(parseCsv("a;b\n1;2\n"), [["a", "b"], ["1", "2"]]);
});

// ---------------------------------------------------------------- Payment rows + filters

test("registration payments map to channel, UTR, OCR and approval fields without PAN", () => {
  const row = registrationToReconRow(
    registration({
      channel: "individual-registration",
      payment: {
        enteredUtr: "UTR123456789",
        extractedUtr: "UTR123456789",
        amountMatch: true,
        beneficiaryMatch: "match",
        approvalMethod: "screenshot_ocr_automatic",
        status: "confirmed",
        history: [
          { at: "2026-11-02T03:30:00.000Z", status: "reported", note: null },
          { at: "2026-11-03T03:30:00.000Z", status: "confirmed", note: null },
        ],
      },
    }),
  );
  assert.equal(row.channel, "individual");
  assert.equal(row.payer, "Synthetic Student");
  assert.equal(row.enteredUtr, "UTR123456789");
  assert.equal(row.ocrUtr, "UTR123456789");
  assert.equal(row.ocrAmount, "matched expected");
  assert.equal(row.at, "2026-11-02T03:30:00.000Z");
  assert.equal(row.expectedAmount, 1200);
  assert.ok(!JSON.stringify(row).includes("ABCDE1234F"));

  const school = registrationToReconRow(registration({ payment: { transactionReference: "LEGACYUTR1", amountMatch: false } }));
  assert.equal(school.channel, "school");
  assert.equal(school.payer, "Synthetic School");
  assert.equal(school.enteredUtr, "LEGACYUTR1");
  assert.equal(school.ocrAmount, "did not match expected");
});

test("e-book entitlements map approval method from verifier", () => {
  const auto = ebookEntitlementToReconRow({
    studentId: "stu-1", studentName: "Learner", amountInr: 49, status: "verified",
    transactionReference: "EBOOKUTR001", reportedAt: "2026-11-02T00:00:00Z", verifiedBy: "screenshot-ocr", ocrUtr: "EBOOKUTR001",
  });
  assert.equal(auto.channel, "ebook");
  assert.equal(auto.approvalMethod, "screenshot_ocr_automatic");
  assert.equal(auto.ocrUtr, "EBOOKUTR001");
  const staff = ebookEntitlementToReconRow({
    studentId: "stu-2", studentName: "L2", amountInr: 49, status: "verified",
    transactionReference: "EBOOKUTR002", reportedAt: null, verifiedBy: "recovery",
  });
  assert.equal(staff.approvalMethod, "staff");
  assert.equal(staff.at, "");
});

test("date range uses inclusive India Standard Time days and channel filter", () => {
  // 2026-11-01T18:45Z is 2026-11-02 00:15 IST.
  const rows = [
    appRow({ reference: "a", at: "2026-11-01T18:29:59.000Z" }), // 2026-11-01 23:59:59 IST
    appRow({ reference: "b", at: "2026-11-01T18:45:00.000Z", channel: "ebook" }), // 2026-11-02 IST
    appRow({ reference: "c", at: "not a date" }),
  ];
  assert.equal(formatIst("2026-11-01T18:45:00.000Z"), "2026-11-02 00:15:00");
  assert.deepEqual(filterReconRows(rows, { from: "2026-11-02", to: "2026-11-02" }).map((r) => r.reference), ["b"]);
  assert.deepEqual(filterReconRows(rows, { to: "2026-11-01" }).map((r) => r.reference), ["a"]);
  assert.deepEqual(filterReconRows(rows, { channel: "ebook" }).map((r) => r.reference), ["b"]);
  assert.equal(filterReconRows(rows, { channel: "all" }).length, 3, "no date range keeps undated rows");
});

test("parseFilters validates dates and channel", () => {
  assert.equal(parseFilters({ from: "2026-13-01" }).ok, false);
  assert.equal(parseFilters({ from: "2026-11-05", to: "2026-11-01" }).ok, false);
  assert.equal(parseFilters({ channel: "other" }).ok, false);
  const ok = parseFilters({ from: "2026-11-01", to: "2026-11-30", channel: "school" });
  assert.ok(ok.ok && ok.filters.channel === "school");
});

// ---------------------------------------------------------------- Export

test("export CSV has the required columns, empty matched column, no PAN, and guards formulas", () => {
  const rows = [appRow({ payer: "=cmd|' /C calc'!A0", enteredUtr: "UTR000111222", ocrUtr: "UTR000111222", expectedAmount: 49 })];
  const csv = paymentsToReconciliationCsv(rows);
  const parsed = parseCsv(csv);
  assert.deepEqual(parsed[0], [...RECON_EXPORT_HEADERS]);
  assert.equal(parsed[0]!.at(-1), "Bank statement matched Y/N");
  assert.equal(parsed[1]!.at(-1), "", "Bank statement matched Y/N must be empty");
  assert.equal(parsed[1]![3], "'=cmd|' /C calc'!A0");
  assert.ok(!/[A-Z]{5}[0-9]{4}[A-Z]/.test(csv), "no PAN-shaped value");
  assert.ok(!/PAN/i.test(RECON_EXPORT_HEADERS.join(",")));
});

test("export XLSX mirrors the CSV, keeps text as text, and leaves matched column empty", () => {
  const rows = [appRow({ payer: "@evil", enteredUtr: "UTR000111222", expectedAmount: 49, reference: "R1" })];
  const bytes = paymentsToReconciliationXlsx(rows, { from: "2026-11-01", to: "2026-11-30", channel: "school" });
  const book = XLSX.read(bytes, { type: "buffer" });
  assert.deepEqual(book.SheetNames, ["Payments", "Notes"]);
  const data = XLSX.utils.sheet_to_json<string[]>(book.Sheets.Payments!, { header: 1, defval: "" });
  assert.deepEqual(data[0], [...RECON_EXPORT_HEADERS]);
  assert.equal(data[1]![3], "'@evil");
  assert.equal(data[1]!.at(-1), "");
  for (const key of Object.keys(book.Sheets.Payments!)) {
    if (key.startsWith("!")) continue;
    assert.equal((book.Sheets.Payments![key] as XLSX.CellObject).f, undefined, "no formula cells");
  }
});

// ---------------------------------------------------------------- Statement parsing

test("parseAmountPaise handles rupee formats and Cr/Dr", () => {
  assert.deepEqual(parseAmountPaise("1,200.00"), { paise: 120000, side: null });
  assert.deepEqual(parseAmountPaise("₹ 49"), { paise: 4900, side: null });
  assert.deepEqual(parseAmountPaise("300.50 Cr"), { paise: 30050, side: "cr" });
  assert.deepEqual(parseAmountPaise("25.00 Dr"), { paise: 2500, side: "dr" });
  assert.deepEqual(parseAmountPaise("-10"), { paise: 1000, side: "dr" });
  assert.equal(parseAmountPaise("abc"), null);
  assert.equal(parseAmountPaise(""), null);
});

test("sample CSV statement with preamble parses credits, skips debits, redacts PAN", () => {
  const parsed = parseStatementFile(fixture("sample-bank-statement.csv"), "statement.csv");
  assert.equal(parsed.entries.length, 6);
  assert.equal(parsed.skippedDebits, 1);
  assert.equal(parsed.entries[0]!.date, "2026-11-01");
  assert.equal(parsed.entries[0]!.amountPaise, 120000);
  const unknown = parsed.entries.find((entry) => entry.utr === "SYN425000000099")!;
  assert.ok(!unknown.narration.includes("ABCDE1234F"));
  assert.ok(unknown.narration.includes("[PAN removed]"));
  // UTR only in narration is still found as a token and displayed.
  const upi = parsed.entries.find((entry) => entry.tokens.includes("SYN425000000002"))!;
  assert.equal(upi.utr, "SYN425000000002");
});

test("single Amount + Dr/Cr statement skips debits", () => {
  const parsed = parseStatementFile(fixture("sample-bank-statement-single-amount.csv"), "s.csv");
  assert.equal(parsed.entries.length, 2);
  assert.equal(parsed.skippedDebits, 1);
  assert.ok(parsed.entries[0]!.tokens.includes("SYN425000000001"), "hyphen-separated NEFT narration is tokenised");
});

test("XLSX statement with numeric UTR cells and Date cells parses", () => {
  const book = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([
    ["SYNTHETIC statement"],
    ["Date", "Particulars", "UTR No", "Deposit", "Withdrawal"],
    [new Date(Date.UTC(2026, 10, 3)), "synthetic", 412345678901, 49, ""],
    [new Date(Date.UTC(2026, 10, 4)), "synthetic debit", "", "", 10],
  ]);
  XLSX.utils.book_append_sheet(book, sheet, "S");
  const bytes = XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer;
  const parsed = parseStatementFile(bytes, "STATEMENT.XLSX");
  assert.equal(parsed.entries.length, 1);
  assert.equal(parsed.skippedDebits, 1);
  assert.equal(parsed.entries[0]!.utr, "412345678901");
  assert.equal(parsed.entries[0]!.amountPaise, 4900);
  assert.equal(parsed.entries[0]!.date, "2026-11-03");
});

test("statement parsing never evaluates formulas and rejects bad input", () => {
  assert.throws(() => parseStatementFile(Buffer.from("a,b\n1,2\n"), "x.csv"), StatementError, "no usable header");
  assert.throws(() => parseStatementFile(Buffer.alloc(0), "x.csv"), /empty/);
  assert.throws(() => parseStatementFile(Buffer.from("x"), "x.pdf"), /\.csv or \.xlsx/);
  assert.throws(() => parseStatementFile(Buffer.alloc(MAX_STATEMENT_BYTES + 1), "x.csv"), /5 MB/);
  const table = parseStatementTable([
    ["Narration", "Credit"],
    ["=1+1 SYN425000000777", "10"],
  ]);
  assert.equal(table.entries[0]!.narration, "=1+1 SYN425000000777", "narration is kept as data, not evaluated");
  // Output CSV guards it again.
  const result = reconcile([], table);
  assert.ok(reconciliationToCsv(result).includes("'=1+1 SYN425000000777"));
});

// ---------------------------------------------------------------- Matching

test("matching by UTR + amount yields matched / in app not in bank / in bank not in app", () => {
  const statement = parseStatementFile(fixture("sample-bank-statement.csv"), "s.csv");
  const result = reconcile(SYNTHETIC_APP_ROWS, statement);

  assert.deepEqual(result.matched.map((m) => m.app.reference).sort(), ["A", "B", "C"]);
  const byRef = Object.fromEntries(result.matched.map((m) => [m.app.reference, m.bank.rowNumber]));
  assert.equal(byRef.C, 8, "lowercase app UTR matches bank case-insensitively");

  const appMissing = Object.fromEntries(result.inAppNotInBank.map((item) => [item.app.reference, item.note]));
  assert.deepEqual(Object.keys(appMissing).sort(), ["D", "E"]);
  assert.match(appMissing.D!, /amount is ₹450\.00, expected ₹500\.00/);
  assert.match(appMissing.E!, /not found/);

  const bankMissing = result.inBankNotInApp;
  assert.deepEqual(bankMissing.map((item) => item.bank.utr).sort(), ["SYN425000000001", "SYN425000000004", "SYN425000000099"]);
  const duplicate = bankMissing.find((item) => item.bank.utr === "SYN425000000001")!;
  assert.match(duplicate.note, /duplicate credit/);
  const mismatch = bankMissing.find((item) => item.bank.utr === "SYN425000000004")!;
  assert.match(mismatch.note, /amount differs/);
  assert.match(bankMissing.find((item) => item.bank.utr === "SYN425000000099")!.note, /No payment in the app/);

  assert.deepEqual(result.summary, {
    appRowsCompared: 5,
    appRowsWithoutUtr: 1,
    bankCredits: 6,
    matched: 3,
    inAppNotInBank: 2,
    inBankNotInApp: 3,
    skippedDebits: 1,
  });
});

test("matching falls back to OCR UTR and never matches on UTR alone", () => {
  const statement = parseStatementTable([
    ["Narration", "Ref No", "Credit"],
    ["x", "OCRUTR000123", "50"],
  ]);
  const viaOcr = reconcile([appRow({ enteredUtr: "TYPEDUTR9999", ocrUtr: "OCRUTR000123", expectedAmount: 50 })], statement);
  assert.equal(viaOcr.matched.length, 1);
  const wrongAmount = reconcile([appRow({ enteredUtr: "OCRUTR000123", expectedAmount: 51 })], statement);
  assert.equal(wrongAmount.matched.length, 0);
  assert.equal(wrongAmount.inAppNotInBank.length, 1);
  assert.equal(wrongAmount.inBankNotInApp.length, 1);
  const noAmount = reconcile([appRow({ enteredUtr: "OCRUTR000123", expectedAmount: null })], statement);
  assert.equal(noAmount.matched.length, 0);
});

test("one bank credit is consumed once when two app payments share a UTR", () => {
  const statement = parseStatementTable([["Narration", "Ref No", "Credit"], ["x", "SHAREDUTR001", "100"]]);
  const result = reconcile(
    [appRow({ reference: "one", enteredUtr: "SHAREDUTR001" }), appRow({ reference: "two", enteredUtr: "SHAREDUTR001" })],
    statement,
  );
  assert.equal(result.matched.length, 1);
  assert.equal(result.inAppNotInBank.length, 1);
  assert.match(result.inAppNotInBank[0]!.note, /already matched/);
});

test("bank rows outside the date range are ignored; undated rows are kept", () => {
  const statement = parseStatementTable([
    ["Date", "Narration", "Credit"],
    ["2026-10-01", "OLD OLDUTR000001", "10"],
    ["2026-11-03", "NEW NEWUTR000001", "10"],
    ["", "UNDATED UNDUTR000001", "10"],
  ]);
  const result = reconcile([], statement, { from: "2026-11-01", to: "2026-11-30" });
  assert.equal(result.summary.bankCredits, 2);
});

test("reconcile result exports to CSV and XLSX with three lists and no tokens", () => {
  const statement = parseStatementFile(fixture("sample-bank-statement.csv"), "s.csv");
  const result = reconcile(SYNTHETIC_APP_ROWS, statement);
  const csv = reconciliationToCsv(result);
  const lists = parseCsv(csv).slice(1).map((row) => row[0]);
  assert.equal(lists.filter((name) => name === "Matched").length, 3);
  assert.equal(lists.filter((name) => name === "In app, not in bank").length, 2);
  assert.equal(lists.filter((name) => name === "In bank, not in app").length, 3);
  assert.ok(!csv.includes("ABCDE1234F"));
  assert.ok(!JSON.stringify(result).includes('"tokens"'));
  const book = XLSX.read(reconciliationToXlsx(result), { type: "buffer" });
  assert.deepEqual(book.SheetNames, ["Summary", "Matched", "In app not in bank", "In bank not in app"]);
});

// ---------------------------------------------------------------- Safety / freeze checks

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

test("reconciliation code is read-only: no payment mutation APIs are referenced", () => {
  const files = [...walk("lib/reconciliation"), ...walk("app/api/owner/reconciliation"), "app/schools/register/review/reconciliation-panel.tsx"]
    .filter((file) => /\.(ts|tsx)$/.test(file) && !file.endsWith(".test.ts"));
  assert.ok(files.length >= 8);
  const forbidden = /updatePayment|reviewPayment|remoteReviewPayment|reportPayment|reportPaymentWithScreenshot|attachReceipt|claimUtr|releaseUtr|noteUtr|insertRegistration|method:\s*"(POST|PATCH|PUT|DELETE)"/;
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    // The only allowed POST is the owner statement upload from the browser panel.
    const scrubbed = file.endsWith("reconciliation-panel.tsx") ? source.replace(/method:\s*"POST"/, "") : source;
    assert.ok(!forbidden.test(scrubbed), `${file} must not call payment mutation APIs`);
    assert.ok(!/school\.pan|panValueForExport|staffVisiblePan|maskPan/.test(scrubbed), file + " must not read school PAN");
  }
});

test("routes are owner-only, no-store, and check auth before reading any data", () => {
  for (const file of ["app/api/owner/reconciliation/export/route.ts", "app/api/owner/reconciliation/statement/route.ts"]) {
    const source = readFileSync(file, "utf8");
    assert.ok(source.includes("registrationOwnerAuthorised"), `${file} owner auth`);
    assert.ok(source.includes("no-store"), `${file} no-store`);
    assert.ok(source.indexOf("registrationOwnerAuthorised()") < source.indexOf("loadPaymentRows()"), `${file} auth before data`);
    assert.ok(!source.includes("staffAuthorised"), `${file} must not accept non-owner staff`);
    assert.ok(source.includes("status: 401"));
  }
  const upload = readFileSync("app/api/owner/reconciliation/statement/route.ts", "utf8");
  assert.ok(upload.includes("MAX_STATEMENT_BYTES"));
  assert.ok(!/writeFile|createWriteStream|fs\//.test(upload), "uploaded statements are not written to disk");
});

test("fixtures are synthetic and contain no PAN or bank account numbers", () => {
  for (const file of walk(FIXTURES).filter((name) => name.endsWith(".csv"))) {
    const text = readFileSync(file, "utf8");
    assert.ok(/SYN/.test(text), `${file} must be marked synthetic`);
    assert.ok(!/\b\d{9,18}\b/.test(text.replace(/SYN\d+/g, "")), `${file} must not contain account-like numbers`);
  }
  const unknownPan = readFileSync(path.join(FIXTURES, "sample-bank-statement.csv"), "utf8").match(/ABCDE1234F/g);
  assert.equal(unknownPan?.length, 1, "the only PAN-shaped token is the deliberate synthetic redaction test value");
});

test("lib/reconciliation .gitignore blocks real statements", () => {
  const ignore = readFileSync("lib/reconciliation/.gitignore", "utf8");
  assert.ok(ignore.includes("private/") && ignore.includes("*.statement.csv"));
});
