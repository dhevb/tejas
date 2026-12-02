/**
 * Phase E — staff audit log query helpers (pure).
 *
 * Input rows are already minimised by presentStaffAudit (owner rows carry
 * actor/studentId/reason; reviewer rows only id/at/action), so search never
 * widens a role's exposure: it only matches fields that role already sees.
 */

export type StaffAuditQuery = {
  page: number;
  pageSize: number;
  q: string;
  action: string;
};

export type StaffAuditRowLike = {
  id: string;
  at: string;
  action: string;
  actor?: string;
  studentId?: string | null;
  reason?: string;
};

export function parseStaffAuditQuery(params: URLSearchParams): StaffAuditQuery {
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const pageSizeRaw = Number.parseInt(params.get("pageSize") ?? "25", 10) || 25;
  const pageSize = Math.min(100, Math.max(5, pageSizeRaw));
  return {
    page,
    pageSize,
    q: (params.get("q") ?? "").trim().toLowerCase(),
    action: (params.get("action") ?? "").trim(),
  };
}

export function filterStaffAudit<T extends StaffAuditRowLike>(rows: T[], query: Pick<StaffAuditQuery, "q" | "action">): T[] {
  return rows.filter((row) => {
    if (query.action && row.action !== query.action) return false;
    if (query.q) {
      const hay = `${row.action} ${row.actor ?? ""} ${row.studentId ?? ""} ${row.reason ?? ""}`.toLowerCase();
      if (!hay.includes(query.q)) return false;
    }
    return true;
  });
}

export function queryStaffAudit<T extends StaffAuditRowLike>(rows: T[], query: StaffAuditQuery) {
  const filtered = filterStaffAudit(rows, query);
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(query.page, pages);
  const start = (page - 1) * query.pageSize;
  return {
    items: filtered.slice(start, start + query.pageSize),
    total,
    page,
    pageSize: query.pageSize,
    pages,
    actions: [...new Set(rows.map((row) => row.action))].sort(),
  };
}

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function istText(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date)} IST`;
}

export function staffAuditCsv<T extends StaffAuditRowLike>(rows: T[]): string {
  const lines = ["at_iso,at_ist,actor,action,student_id,reason"];
  for (const row of rows) {
    lines.push([row.at, istText(row.at), row.actor ?? "", row.action, row.studentId ?? "", row.reason ?? ""].map(csvCell).join(","));
  }
  return lines.join("\n") + "\n";
}
