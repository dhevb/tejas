import { readFile } from "node:fs/promises";
import path from "node:path";
import { portalDataDir } from "@/lib/portal/paths";
import { portalPersistence } from "@/lib/portal/store";
import { supabaseRest } from "@/lib/portal/supabase-rest";
import { ebookUtrOwner } from "@/lib/portal/utr-payment-recovery";
import { listStoredRegistrations } from "@/lib/registration/store";
import {
  ebookEntitlementToReconRow,
  registrationToReconRow,
  sortReconRows,
  type EbookEntitlementInput,
} from "@/lib/reconciliation/payment-rows";
import type { PaymentReconRow } from "@/lib/reconciliation/types";

/**
 * READ-ONLY loader. It only calls list/read functions and GET requests.
 * It never calls any payment write or status-change function.
 */

const PAGE = 1000;
const MAX_PAGES = 50;

function rowsOf(json: unknown): Record<string, unknown>[] {
  if (!Array.isArray(json)) return [];
  return json.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object");
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

async function pagedGet(basePath: string): Promise<Record<string, unknown>[] | "missing"> {
  const out: Record<string, unknown>[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await supabaseRest(`${basePath}&limit=${PAGE}&offset=${page * PAGE}`, { method: "GET" });
    if (result.status === 404) return "missing";
    if (result.status !== 200) throw new Error(`reconciliation read failed (${result.status})`);
    const batch = rowsOf(result.json);
    out.push(...batch);
    if (batch.length < PAGE) break;
  }
  return out;
}

async function remoteEbookInputs(): Promise<EbookEntitlementInput[]> {
  const entitlements = await pagedGet(
    "/rest/v1/tejas_learn_entitlements?select=student_id,book_id,amount_inr,status,transaction_reference,reported_at,verified_by&status=neq.superseded&transaction_reference=not.is.null&order=student_id.asc,book_id.asc",
  );
  if (entitlements === "missing") return [];
  const students = await pagedGet("/rest/v1/tejas_learn_students?select=id,full_name&order=id.asc");
  const registry = await pagedGet(
    "/rest/v1/tejas_payment_utrs?category=eq.ebook&select=owner_reference,extracted_utr,approval_method&order=utr_key.asc",
  );
  const names = new Map<string, string>();
  if (students !== "missing") for (const row of students) names.set(String(row.id), text(row.full_name) ?? "");
  const registryByOwner = new Map<string, { ocrUtr: string | null; approval: string | null }>();
  if (registry !== "missing") {
    for (const row of registry) {
      registryByOwner.set(String(row.owner_reference), {
        ocrUtr: text(row.extracted_utr),
        approval: text(row.approval_method),
      });
    }
  }
  return entitlements.map((row) => {
    const studentId = String(row.student_id);
    const bookId = String(row.book_id);
    const fromRegistry = registryByOwner.get(ebookUtrOwner(studentId, bookId));
    return {
      studentId,
      studentName: names.get(studentId) ?? "",
      amountInr: typeof row.amount_inr === "number" ? row.amount_inr : null,
      status: String(row.status ?? ""),
      transactionReference: text(row.transaction_reference),
      reportedAt: text(row.reported_at),
      verifiedBy: text(row.verified_by),
      ocrUtr: fromRegistry?.ocrUtr ?? null,
      registryApprovalMethod: fromRegistry?.approval ?? null,
    } satisfies EbookEntitlementInput;
  });
}

async function fileEbookInputs(): Promise<EbookEntitlementInput[]> {
  let parsed: {
    students?: Array<{ id: string; fullName: string }>;
    entitlements?: Array<{
      studentId: string;
      amountInr: number;
      status: string;
      transactionReference: string | null;
      reportedAt: string | null;
      verifiedBy: string | null;
    }>;
  };
  try {
    parsed = JSON.parse(await readFile(path.join(portalDataDir(), "portal.json"), "utf8"));
  } catch {
    return [];
  }
  const names = new Map((parsed.students ?? []).map((student) => [student.id, student.fullName] as const));
  return (parsed.entitlements ?? [])
    .filter((item) => item.status !== "superseded" && item.transactionReference)
    .map((item) => ({
      studentId: item.studentId,
      studentName: names.get(item.studentId) ?? "",
      amountInr: item.amountInr,
      status: item.status,
      transactionReference: item.transactionReference,
      reportedAt: item.reportedAt,
      verifiedBy: item.verifiedBy,
    }));
}

export type LoadedPaymentRows = {
  rows: PaymentReconRow[];
  /** Non-fatal notes, e.g. e-book store unavailable. */
  warnings: string[];
};

export async function loadPaymentRows(): Promise<LoadedPaymentRows> {
  const warnings: string[] = [];
  const registrations = await listStoredRegistrations();
  const rows: PaymentReconRow[] = registrations.map(registrationToReconRow);

  try {
    const mode = portalPersistence();
    if (mode === "remote") rows.push(...(await remoteEbookInputs()).map(ebookEntitlementToReconRow));
    else if (mode === "file") rows.push(...(await fileEbookInputs()).map(ebookEntitlementToReconRow));
    else warnings.push("E-book payments could not be read: the student portal store is unavailable.");
  } catch {
    warnings.push("E-book payments could not be read: the student portal store is unavailable.");
  }
  return { rows: sortReconRows(rows), warnings };
}
