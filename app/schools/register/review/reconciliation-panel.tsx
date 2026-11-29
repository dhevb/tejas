"use client";

import { useState, type FormEvent } from "react";

type AppRow = {
  at: string;
  channel: string;
  reference: string;
  payer: string;
  enteredUtr: string;
  ocrUtr: string;
  expectedAmount: number | null;
  status: string;
};
type BankRow = { rowNumber: number; date: string | null; utr: string; narration: string; amountPaise: number };
type Result = {
  matched: { app: AppRow; bank: BankRow }[];
  inAppNotInBank: { app: AppRow; note: string }[];
  inBankNotInApp: { bank: BankRow; note: string }[];
  summary: {
    appRowsCompared: number;
    appRowsWithoutUtr: number;
    bankCredits: number;
    matched: number;
    inAppNotInBank: number;
    inBankNotInApp: number;
    skippedDebits: number;
  };
  warnings: string[];
};

const inr = (paise: number) => `₹${(paise / 100).toFixed(2)}`;
const cellClass = "border-b border-tejas-border px-2 py-1.5 text-left align-top text-sm";

function AppTable({ rows }: { rows: { app: AppRow; note?: string; bank?: BankRow }[] }) {
  if (rows.length === 0) return <p className="text-sm text-tejas-muted">None.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>
            {["Channel", "Reference", "Payer", "UTR", "Expected", "Status", rows.some((r) => r.bank) ? "Bank row / amount" : "Note"].map((h) => (
              <th key={h} className={`${cellClass} font-semibold text-tejas-ink`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={`${r.app.reference}-${r.app.enteredUtr}-${i}`}>
              <td className={cellClass}>{r.app.channel}</td>
              <td className={cellClass}>{r.app.reference}</td>
              <td className={cellClass}>{r.app.payer}</td>
              <td className={cellClass}>{r.app.enteredUtr}</td>
              <td className={cellClass}>{r.app.expectedAmount == null ? "—" : `₹${r.app.expectedAmount}`}</td>
              <td className={cellClass}>{r.app.status}</td>
              <td className={cellClass}>{r.bank ? `#${r.bank.rowNumber} · ${inr(r.bank.amountPaise)}` : r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReconciliationPanel() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [channel, setChannel] = useState("all");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const query = new URLSearchParams();
  if (from) query.set("from", from);
  if (to) query.set("to", to);
  if (channel !== "all") query.set("channel", channel);
  const exportHref = (format: "csv" | "xlsx") => {
    const params = new URLSearchParams(query);
    params.set("format", format);
    return `/api/owner/reconciliation/export?${params.toString()}`;
  };

  async function send(format: "json" | "csv" | "xlsx") {
    if (!file) {
      setError("Choose a .csv or .xlsx bank statement first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("from", from);
      body.set("to", to);
      body.set("channel", channel);
      body.set("format", format);
      const response = await fetch("/api/owner/reconciliation/statement", { method: "POST", body, credentials: "same-origin" });
      if (format === "json" || !response.ok) {
        const json = (await response.json().catch(() => null)) as (Result & { ok?: boolean; error?: string }) | null;
        if (!response.ok || !json?.ok) {
          setError(response.status === 401 ? "Owner sign-in is required." : json?.error ?? "The comparison failed.");
          return;
        }
        setResult(json);
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `tejas-bank-reconciliation.${format}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("The comparison failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send("json");
  }

  return (
    <section className="rounded-2xl border border-tejas-border bg-white p-5 shadow-sm md:p-6" aria-label="Bank reconciliation">
      <h2 className="text-xl font-bold text-tejas-ink">Bank reconciliation</h2>
      <p className="mt-1 max-w-3xl text-sm text-tejas-muted">
        Owner-only and read-only. Nothing here changes a payment status. The statement you upload is compared in memory and is not saved.
        Exports contain no PAN, proof files or bank account numbers.
      </p>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold text-tejas-ink">
          From
          <input className="mt-1 block rounded-lg border border-tejas-border px-2 py-1.5 font-normal" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="text-sm font-semibold text-tejas-ink">
          To
          <input className="mt-1 block rounded-lg border border-tejas-border px-2 py-1.5 font-normal" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <label className="text-sm font-semibold text-tejas-ink">
          Channel
          <select className="mt-1 block rounded-lg border border-tejas-border px-2 py-1.5 font-normal" value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option value="all">All channels</option>
            <option value="school">School registration</option>
            <option value="individual">Individual registration</option>
            <option value="ebook">E-book</option>
          </select>
        </label>
        <a className="font-semibold text-tejas-blue underline" href={exportHref("csv")}>Payments for bank reconciliation (CSV)</a>
        <a className="font-semibold text-tejas-blue underline" href={exportHref("xlsx")}>(XLSX)</a>
      </div>

      <form className="mt-5 flex flex-wrap items-end gap-3" onSubmit={submit}>
        <label className="text-sm font-semibold text-tejas-ink">
          Bank statement (.csv or .xlsx, up to 5 MB)
          <input className="mt-1 block text-sm font-normal" type="file" accept=".csv,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <button type="submit" disabled={busy} className="rounded-lg bg-tejas-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? "Comparing…" : "Compare by UTR + amount"}
        </button>
      </form>
      {error ? <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p> : null}

      {result ? (
        <div className="mt-6 space-y-6">
          <p className="text-sm text-tejas-ink">
            Compared {result.summary.appRowsCompared} app payment(s) with a UTR against {result.summary.bankCredits} bank credit(s)
            ({result.summary.skippedDebits} debit(s) skipped; {result.summary.appRowsWithoutUtr} app payment(s) without a UTR not compared).
          </p>
          {result.warnings.map((warning) => (
            <p key={warning} className="text-sm text-amber-800">{warning}</p>
          ))}
          <div className="flex gap-4 text-sm">
            <button type="button" className="font-semibold text-tejas-blue underline" onClick={() => void send("csv")}>Download result CSV</button>
            <button type="button" className="font-semibold text-tejas-blue underline" onClick={() => void send("xlsx")}>Download result XLSX</button>
          </div>
          <div>
            <h3 className="text-base font-bold text-tejas-ink">Matched ({result.summary.matched})</h3>
            <AppTable rows={result.matched.map((m) => ({ app: m.app, bank: m.bank }))} />
          </div>
          <div>
            <h3 className="text-base font-bold text-tejas-ink">In app, not in bank ({result.summary.inAppNotInBank})</h3>
            <AppTable rows={result.inAppNotInBank} />
          </div>
          <div>
            <h3 className="text-base font-bold text-tejas-ink">In bank, not in app ({result.summary.inBankNotInApp})</h3>
            {result.inBankNotInApp.length === 0 ? (
              <p className="text-sm text-tejas-muted">None.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse">
                  <thead>
                    <tr>
                      {["Bank row", "Date", "UTR / reference", "Amount", "Narration", "Note"].map((h) => (
                        <th key={h} className={`${cellClass} font-semibold text-tejas-ink`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.inBankNotInApp.map((item) => (
                      <tr key={`${item.bank.rowNumber}-${item.bank.utr}`}>
                        <td className={cellClass}>{item.bank.rowNumber}</td>
                        <td className={cellClass}>{item.bank.date ?? "—"}</td>
                        <td className={cellClass}>{item.bank.utr || "—"}</td>
                        <td className={cellClass}>{inr(item.bank.amountPaise)}</td>
                        <td className={cellClass}>{item.bank.narration}</td>
                        <td className={cellClass}>{item.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
