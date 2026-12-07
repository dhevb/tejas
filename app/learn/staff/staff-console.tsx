"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { isCorrectionReference, maskPaymentReference } from "@/lib/portal/stream-correction-reference";
import { applyOverviewResult, createOverviewLoader, shouldRefreshOnSectionChange } from "@/lib/portal/staff-overview-refresh";

type Row = {
  stream: string;
  classes: string;
  book: string;
  mockTest: string;
  sourceFilename: string;
  questionCount: number | null;
  answerKey: string;
  explanations: string;
  uploadStatus: string;
  reviewStatus: string;
  publicationStatus: string;
};

type Student = {
  id: string;
  fullName: string;
  email: string;
  streamName: string;
  classLevel: number;
  payment: { bookId: string; status: string; amountInr: number }[];
};

type Flag = { severity: string; code: string; detail: string; book?: number; test?: number; question?: number };

/** Display category for a catalog quality flag (mirrors lib/portal/staff-quality). */
function flagCategoryLabel(code: string): string {
  const value = code.toLowerCase();
  if (value.includes("duplicate-option")) return "Answer options";
  if (value.includes("placeholder") || value.includes("generic-explanation")) return "Placeholder / generic content";
  if (value.includes("pdf") || value.includes("source") || value.includes("text-layer")) return "Source quality";
  if (value.includes("mapping") || value.includes("class")) return "Class mapping";
  if (value.includes("answer")) return "Answer key";
  return "Content review";
}
type Audit = {
  id: string;
  at: string;
  action: string;
  actor?: string;
  studentId?: string | null;
  reason?: string;
};

type Capabilities = {
  canMutatePublication: boolean;
  canMutatePayments: boolean;
  canMutateCorrections: boolean;
  canCreateReviewers: boolean;
  reviewerLoginEnabled: boolean;
};

type Overview = {
  rows: Row[];
  flags: Flag[];
  students: Student[];
  audit: Audit[];
  role?: "owner" | "reviewer";
  environment?: "preview" | "production" | "development";
  paymentSummary?: { verified: number; reported: number; unpaid: number };
  capabilities?: Capabilities;
};

type PaymentItem = {
  studentId: string;
  studentName: string;
  email: string;
  streamId: string;
  classLevel: number;
  bookId: string;
  status: string;
  amountInr: number;
  transactionReference: string | null;
  reportedAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  note: string | null;
  duplicateUtr: { others: { studentId: string; bookId: string; status: string }[] } | null;
  registryCrossClaim: { category: string } | null;
  legacyAutoApproved: boolean;
  evidenceMissing: boolean;
};

type PaymentsData = {
  items: PaymentItem[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<string, number>;
};

type ReconData = {
  summary: {
    studentsScanned: number;
    fullyMatched: number;
    missingEntitlement: number;
    incorrectStreamAllocation: number;
    duplicateAllocation: number;
    needsOwnerConfirmation: number;
    correctionGrants: number;
    legacyAutoApproved: number;
  };
  rows: {
    studentId: string;
    studentName: string;
    email: string;
    classLevel: number;
    paymentRefMasked: string;
    verifiedAmountInr: number;
    intendedStreams: string[];
    existingBooks: string[];
    expectedBooks: string[];
    mismatches: string[];
    needsOwnerConfirmation: boolean;
  }[];
  generatedAt: string;
};

const RECON_LABELS: Record<string, string> = {
  combined_amount: "Combined amount on one book (₹98-type) — second stream needs Owner confirmation",
  verified_without_utr: "Verified without a payment reference (UTR)",
  verified_without_payment: "Verified entitlement with no payment amount",
  duplicate_utr: "Same UTR allocated more than once",
  duplicate_book: "Same book granted more than once",
  class_ineligible_book: "Book does not cover the student's class",
  expected_book_missing: "Registered stream book is not unlocked",
};

type AuditItem = {
  id: string;
  at: string;
  action: string;
  actor?: string;
  studentId?: string | null;
  reason?: string;
};

type AuditData = {
  items: AuditItem[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
  actions: string[];
};

type AnalyticsData = {
  summary: {
    totalAttempts: number;
    submitted: number;
    expired: number;
    uniqueStudents: number;
    learnerSubmitted: number;
    learnerAveragePct: number | null;
    qaAttempts: number;
    qaSubmitted: number;
  };
  tests: { testId: string; title: string; attempts: number; submitted: number; uniqueStudents: number; averageScorePct: number | null; qaSubmitted: number }[];
  classes: { classLevel: number; students: number; attempts: number; submitted: number; averageScorePct: number | null }[];
  students: { studentId: string; studentName: string; classLevel: number; qa: boolean; attempts: number; submitted: number; averageScorePct: number | null; lastActivity: string | null }[];
  questions: { testId: string; title: string; rows: { number: number; attempted: number; correct: number; wrong: number; blank: number; errorRatePct: number }[] } | null;
  generatedAt: string;
};

function istDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(date)} IST`;
}

type SectionId =
  | "overview"
  | "inventory"
  | "quality"
  | "publication"
  | "students"
  | "payments"
  | "analytics"
  | "reconciliation"
  | "reviewers"
  | "audit";

const fieldClass =
  "mt-1 w-full rounded-xl border border-tejas-border bg-white px-3 py-2 text-sm text-tejas-ink shadow-sm focus:border-[#C6530A] focus:outline-none focus:ring-2 focus:ring-[#C6530A]/30";

function sectionsFor(role: "owner" | "reviewer" | undefined): { id: SectionId; label: string }[] {
  const common: { id: SectionId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "inventory", label: "Inventory" },
    { id: "quality", label: "Quality" },
    { id: "audit", label: "Audit" },
  ];
  if (role === "owner") {
    return [
      ...common.slice(0, 3),
      { id: "publication", label: "Publication" },
      { id: "students", label: "Corrections" },
      { id: "payments", label: "Payments" },
      { id: "analytics", label: "Analytics" },
      { id: "reconciliation", label: "Reconciliation" },
      { id: "reviewers", label: "Reviewers" },
      { id: "audit", label: "Audit" },
    ];
  }
  return common;
}

function isBookRow(row: Row): boolean {
  return row.mockTest === "E-book file";
}

function statusTone(status: string): string {
  const s = status.toLowerCase();
  if (s === "published" || s === "verified" || s === "present" || s === "file-stored" || s === "mapped") {
    return "bg-emerald-50 text-emerald-800 border-emerald-200";
  }
  if (s === "reported" || s === "awaiting_approval" || s.includes("pending") || s.includes("review")) {
    return "bg-amber-50 text-amber-900 border-amber-200";
  }
  if (s === "rejected" || s === "unpaid" || s.includes("missing") || s.includes("conflict") || s.includes("error")) {
    return "bg-red-50 text-red-800 border-red-200";
  }
  return "bg-stone-50 text-stone-700 border-stone-200";
}

function StatusPill({ label, value }: { label?: string; value: string }) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusTone(value)}`}
      title={label ? `${label}: ${value}` : value}
    >
      {label ? <span className="opacity-70">{label}</span> : null}
      <span className="truncate">{value.replaceAll("_", " ")}</span>
    </span>
  );
}

function streamKey(stream: string): string {
  const s = stream.toLowerCase();
  if (s.includes("english")) return "english";
  if (s.includes("math")) return "mathematics";
  if (s.includes("future") || s.includes("tech")) return "technology";
  return s || "other";
}

function streamLabel(key: string): string {
  if (key === "english") return "English";
  if (key === "mathematics") return "Mathematics";
  if (key === "technology") return "Future Tech";
  return key;
}

function mapHttpError(status: number, fallback: string, bodyError?: string): string {
  if (status === 401) return "Sign in again.";
  if (status === 403) return "You do not have permission for this action.";
  if (status === 429) return "Too many attempts. Wait and try again.";
  return bodyError || fallback;
}

function publicationConfirmCopy(environment: Overview["environment"]): string {
  if (environment === "preview") {
    return "This writes to this Preview environment’s publication overlay / database. It does not deploy the website.";
  }
  if (environment === "production") {
    return "This writes to the Production publication table. It does not deploy the website.";
  }
  return "This writes to this environment’s portal store. It does not deploy the website.";
}

export function StaffConsole({
  reviewerLoginEnabled = false,
  environment = "development",
}: {
  reviewerLoginEnabled?: boolean;
  environment?: "preview" | "production" | "development";
}) {
  const [token, setToken] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [reviewerPassword, setReviewerPassword] = useState("");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const overviewLoader = useRef(createOverviewLoader<Overview & { ok?: boolean; error?: string }>(fetch));
  const [section, setSection] = useState<SectionId>("overview");
  const [streamFilter, setStreamFilter] = useState<string>("all");
  const [inventoryQuery, setInventoryQuery] = useState("");
  const [expandedBooks, setExpandedBooks] = useState<Record<string, boolean>>({});
  const [studentQuery, setStudentQuery] = useState("");
  const [pubForm, setPubForm] = useState({ kind: "book", id: "", status: "awaiting_approval", reason: "" });
  const [accountForm, setAccountForm] = useState({ email: "", password: "" });
  const [payStatus, setPayStatus] = useState("reported");
  const [payQuery, setPayQuery] = useState("");
  const [payEvidenceOnly, setPayEvidenceOnly] = useState(false);
  const [payPage, setPayPage] = useState(1);
  const [payData, setPayData] = useState<PaymentsData | null>(null);
  const [payLoading, setPayLoading] = useState(false);
  const [detailStudentId, setDetailStudentId] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [analyticsTestId, setAnalyticsTestId] = useState("");
  const [reconData, setReconData] = useState<ReconData | null>(null);
  const [auditData, setAuditData] = useState<AuditData | null>(null);
  const [auditQuery, setAuditQuery] = useState("");
  const [auditAction, setAuditAction] = useState("");
  const [studentVisible, setStudentVisible] = useState(20);
  const [dupGroups, setDupGroups] = useState<{ reason: string; key: string; students: { id: string; fullName: string; email: string; classLevel: number }[] }[] | null>(null);

  function load() {
    setOverviewLoading(true);
    return overviewLoader.current.load().then((result) => {
      setOverview((current) => applyOverviewResult(current, result).overview);
      if (result.status === 401) setError("Sign in again.");
      else if (!result.ok) setError(result.error || "The inventory could not be loaded.");
      else setError("");
      return result.ok;
    }).catch(() => {
      setError("The inventory could not be loaded.");
      return false;
    }).finally(() => {
      setOverviewLoading(false);
    });
  }

  useEffect(() => {
    void load();
  }, []);

  async function signInOwner(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/register/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setError(mapHttpError(response.status, "Staff sign-in failed.", body.error));
        return;
      }
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function signInReviewer(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/learn/staff/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: reviewerEmail, password: reviewerPassword }),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setError(mapHttpError(response.status, "Staff sign-in failed.", body.error));
        return;
      }
      setReviewerPassword("");
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setError("");
    setBusy(true);
    try {
      await fetch("/api/learn/staff/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      setOverview(null);
      setSection("overview");
    } finally {
      setBusy(false);
    }
  }

  async function post(url: string, payload: unknown): Promise<boolean> {
    setError("");
    setBusy(true);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setError(mapHttpError(response.status, "The change was not saved.", body.error));
        return false;
      }
      await load();
      return true;
    } finally {
      setBusy(false);
    }
  }

  async function loadPayments(page: number) {
    setPayLoading(true);
    try {
      const params = new URLSearchParams({ status: payStatus, page: String(page), pageSize: "20" });
      if (payQuery.trim()) params.set("q", payQuery.trim());
      if (payEvidenceOnly) params.set("evidence", "missing");
      const response = await fetch(`/api/learn/staff/payments?${params.toString()}`, { cache: "no-store" });
      const body = (await response.json()) as PaymentsData & { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setError(mapHttpError(response.status, "The payment queue could not be loaded.", body.error));
        return;
      }
      setPayData(body);
      setPayPage(body.page);
    } finally {
      setPayLoading(false);
    }
  }

  useEffect(() => {
    if (section === "payments" && overview?.role === "owner") {
      void loadPayments(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, overview?.role, payStatus, payEvidenceOnly]);

  async function loadAnalytics(testId: string) {
    const params = new URLSearchParams();
    if (testId) params.set("testId", testId);
    const response = await fetch(`/api/learn/staff/analytics${params.toString() ? `?${params.toString()}` : ""}`, { cache: "no-store" });
    const body = (await response.json()) as AnalyticsData & { ok?: boolean; error?: string };
    if (!response.ok || !body.ok) {
      setError(mapHttpError(response.status, "Analytics could not be loaded.", body.error));
      return;
    }
    setAnalytics(body);
  }

  useEffect(() => {
    if (section === "analytics" && overview?.role === "owner" && analytics === null) {
      void loadAnalytics("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, overview?.role]);

  async function loadAudit(page: number, q: string, action: string) {
    const params = new URLSearchParams({ page: String(page), pageSize: "25" });
    if (q.trim()) params.set("q", q.trim());
    if (action) params.set("action", action);
    const response = await fetch(`/api/learn/staff/audit?${params.toString()}`, { cache: "no-store" });
    const body = (await response.json()) as AuditData & { ok?: boolean; error?: string };
    if (!response.ok || !body.ok) {
      setError(mapHttpError(response.status, "The audit log could not be loaded.", body.error));
      return;
    }
    setAuditData(body);
  }

  useEffect(() => {
    if (section === "audit" && overview && auditData === null) {
      void loadAudit(1, "", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, overview?.role]);

  useEffect(() => {
    if (section !== "reconciliation" || overview?.role !== "owner" || reconData !== null) return;
    void (async () => {
      const response = await fetch("/api/learn/staff/reconciliation", { cache: "no-store" });
      const body = (await response.json()) as ReconData & { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setError(mapHttpError(response.status, "Reconciliation could not be loaded.", body.error));
        return;
      }
      setReconData(body);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, overview?.role]);

  useEffect(() => {
    if (section !== "students" || overview?.role !== "owner" || dupGroups !== null) return;
    void (async () => {
      const response = await fetch("/api/learn/staff/duplicates", { cache: "no-store" });
      const body = (await response.json()) as { ok?: boolean; groups?: typeof dupGroups };
      if (response.ok && body.ok && body.groups) setDupGroups(body.groups);
    })();
  }, [section, overview?.role, dupGroups]);

  const role = overview?.role;
  const nav = sectionsFor(role);
  const env = overview?.environment ?? environment;

  const stats = useMemo(() => {
    if (!overview) return null;
    const bookRows = overview.rows.filter(isBookRow);
    const testRows = overview.rows.filter((row) => !isBookRow(row));
    const publishedBooks = bookRows.filter((row) => row.publicationStatus === "published").length;
    const awaitingBooks = bookRows.filter((row) => row.publicationStatus === "awaiting_approval").length;
    const publishedTests = testRows.filter((row) => row.publicationStatus === "published").length;
    const awaitingTests = testRows.filter((row) => row.publicationStatus === "awaiting_approval").length;
    const byStream = new Map<string, { booksPub: number; booksTotal: number; testsPub: number; testsTotal: number }>();
    for (const row of bookRows) {
      const key = streamKey(row.stream);
      const cur = byStream.get(key) ?? { booksPub: 0, booksTotal: 0, testsPub: 0, testsTotal: 0 };
      cur.booksTotal += 1;
      if (row.publicationStatus === "published") cur.booksPub += 1;
      byStream.set(key, cur);
    }
    for (const row of testRows) {
      const key = streamKey(row.stream);
      const cur = byStream.get(key) ?? { booksPub: 0, booksTotal: 0, testsPub: 0, testsTotal: 0 };
      cur.testsTotal += 1;
      if (row.publicationStatus === "published") cur.testsPub += 1;
      byStream.set(key, cur);
    }
    const conflictFlags = overview.flags.filter((flag) => {
      const s = `${flag.severity} ${flag.code}`.toLowerCase();
      return s.includes("conflict") || s.includes("error") || s.includes("warn") || flag.severity.toLowerCase() !== "info";
    });
    const summary = overview.paymentSummary ?? {
      verified: overview.students.reduce((n, student) => n + student.payment.filter((p) => p.status === "verified").length, 0),
      reported: overview.students.reduce((n, student) => n + student.payment.filter((p) => p.status === "reported").length, 0),
      unpaid: overview.students.reduce((n, student) => n + student.payment.filter((p) => p.status === "unpaid").length, 0),
    };
    return {
      publishedBooks,
      awaitingBooks,
      publishedTests,
      awaitingTests,
      bookTotal: bookRows.length,
      testTotal: testRows.length,
      byStream,
      conflictFlags,
      paymentVerified: summary.verified,
      paymentReported: summary.reported,
      paymentUnpaid: summary.unpaid,
    };
  }, [overview]);

  const bookGroups = useMemo(() => {
    if (!overview) return [];
    const books = overview.rows.filter(isBookRow);
    const tests = overview.rows.filter((row) => !isBookRow(row));
    return books.map((bookRow) => {
      const key = `${bookRow.stream}::${bookRow.book}`;
      const bookNumber = bookRow.book.match(/^Book\s+(\d+)/i)?.[1] ?? "";
      const mocks = tests.filter((test) => {
        if (streamKey(test.stream) !== streamKey(bookRow.stream)) return false;
        const testNumber = test.book.match(/^Book\s+(\d+)/i)?.[1] ?? "";
        return bookNumber !== "" && testNumber === bookNumber;
      });
      return { key, bookRow, mocks, stream: streamKey(bookRow.stream) };
    });
  }, [overview]);

  const filteredGroups = useMemo(() => {
    const q = inventoryQuery.trim().toLowerCase();
    return bookGroups.filter((group) => {
      if (streamFilter !== "all" && group.stream !== streamFilter) return false;
      if (!q) return true;
      const hay = [
        group.bookRow.stream,
        group.bookRow.book,
        group.bookRow.classes,
        group.bookRow.sourceFilename,
        ...group.mocks.map((m) => `${m.mockTest} ${m.sourceFilename}`),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [bookGroups, streamFilter, inventoryQuery]);

  const filteredStudents = useMemo(() => {
    if (!overview) return [];
    const q = studentQuery.trim().toLowerCase();
    if (!q) return overview.students;
    return overview.students.filter((student) => {
      const hay = `${student.fullName} ${student.email} ${student.streamName} ${student.classLevel} ${student.payment
        .map((p) => `${p.bookId} ${p.status}`)
        .join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [overview, studentQuery]);

  if (!overview) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <form
          onSubmit={signInOwner}
          className="space-y-4 rounded-3xl border border-tejas-border bg-white p-6 shadow-tejas"
        >
          <p className="text-sm font-semibold text-tejas-blue">Owner recovery access</p>
          <p className="text-sm text-tejas-muted">
            Use the owner access token configured on the server. School staff do not receive inventory accounts.
          </p>
          <label className="block text-sm font-semibold text-tejas-ink">
            Owner access token
            <input
              className={fieldClass}
              type="password"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              autoComplete="off"
              disabled={busy}
            />
          </label>
          {error ? (
            <p className="text-sm text-tejas-error" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={busy}>
            Open as owner
          </Button>
        </form>
        {reviewerLoginEnabled ? (
          <form
            onSubmit={signInReviewer}
            className="space-y-4 rounded-3xl border border-tejas-border bg-white p-6 shadow-tejas"
          >
            <p className="text-sm font-semibold text-tejas-blue">Reviewer sign-in</p>
            <p className="text-sm text-tejas-muted">Read-only Learn inventory access for authorised content reviewers.</p>
            <label className="block text-sm font-semibold text-tejas-ink">
              Email
              <input
                className={fieldClass}
                type="email"
                value={reviewerEmail}
                onChange={(event) => setReviewerEmail(event.target.value)}
                autoComplete="username"
                disabled={busy}
              />
            </label>
            <label className="block text-sm font-semibold text-tejas-ink">
              Password
              <input
                className={fieldClass}
                type="password"
                value={reviewerPassword}
                onChange={(event) => setReviewerPassword(event.target.value)}
                autoComplete="current-password"
                disabled={busy}
              />
            </label>
            <Button type="submit" disabled={busy} variant="outline">
              Sign in as reviewer
            </Button>
          </form>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-6" style={{ ["--staff-accent" as string]: "#C6530A" }}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-tejas-border bg-white px-4 py-3">
        <div className="text-sm text-tejas-muted">
          Signed in as <span className="font-semibold text-tejas-ink">{role === "owner" ? "Owner" : "Reviewer"}</span>
          {" · "}
          Environment:{" "}
          <span className="font-semibold text-tejas-ink">
            {env === "production" ? "Production" : env === "preview" ? "Preview" : "Development"}
          </span>
        </div>
        <Button type="button" variant="outline" onClick={() => void signOut()} disabled={busy}>
          Sign out
        </Button>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-tejas-error" role="alert">
          {error}
        </p>
      ) : null}

      <nav
        className="sticky top-0 z-10 -mx-1 overflow-x-auto rounded-2xl border border-tejas-border bg-white/95 px-2 py-2 shadow-sm backdrop-blur"
        aria-label="Staff dashboard sections"
      >
        <ul className="flex min-w-max gap-1">
          {nav.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  if (shouldRefreshOnSectionChange(section, item.id)) void load();
                  setSection(item.id);
                }}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  section === item.id
                    ? "bg-[#C6530A] text-white shadow-sm"
                    : "text-tejas-muted hover:bg-tejas-ivory hover:text-tejas-ink"
                }`}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {section === "overview" && stats ? (
        <section className="space-y-5" aria-labelledby="staff-overview-heading">
          <div>
            <h2 id="staff-overview-heading" className="text-2xl font-bold text-tejas-blue">
              Dashboard overview
            </h2>
            <p className="mt-1 text-sm text-tejas-muted">
              Live counts from the inventory API for this environment. Counts are not fabricated.
            </p>
            {overviewLoading ? (
              <p className="mt-2 text-sm text-tejas-muted" role="status">Refreshing the latest inventory…</p>
            ) : null}
            <Button type="button" variant="outline" className="mt-3" onClick={() => void load()} disabled={overviewLoading}>
              Refresh overview
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Books published", value: `${stats.publishedBooks} / ${stats.bookTotal}` },
              { label: "Books awaiting approval", value: String(stats.awaitingBooks) },
              { label: "Mocks published", value: `${stats.publishedTests} / ${stats.testTotal}` },
              { label: "Mocks awaiting approval", value: String(stats.awaitingTests) },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-tejas-border bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-tejas-muted">{card.label}</p>
                <p className="mt-2 text-2xl font-bold text-tejas-blue">{card.value}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {role === "owner" ? (
              <>
                <button
                  type="button"
                  onClick={() => setSection("payments")}
                  className="rounded-full border border-[#C6530A] bg-[#C6530A]/10 px-3 py-1.5 text-sm font-semibold text-tejas-ink"
                >
                  Reported payments: {stats.paymentReported} → review queue
                </button>
                <button
                  type="button"
                  onClick={() => setSection("students")}
                  className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-sm font-semibold text-tejas-ink"
                >
                  Students & corrections ({overview.students.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSection("analytics")}
                  className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-sm font-semibold text-tejas-ink"
                >
                  Academic analytics
                </button>
              </>
            ) : null}
            <button
              type="button"
              onClick={() => setSection("inventory")}
              className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-sm font-semibold text-tejas-ink"
            >
              Content inventory ({stats.bookTotal + stats.testTotal})
            </button>
            <button
              type="button"
              onClick={() => setSection("quality")}
              className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-sm font-semibold text-tejas-ink"
            >
              Quality flags ({overview.flags.length})
            </button>
            <button
              type="button"
              onClick={() => setSection("audit")}
              className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-sm font-semibold text-tejas-ink"
            >
              Audit trail
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {["english", "mathematics", "technology"].map((key) => {
              const row = stats.byStream.get(key) ?? {
                booksPub: 0,
                booksTotal: 0,
                testsPub: 0,
                testsTotal: 0,
              };
              return (
                <div key={key} className="rounded-2xl border border-tejas-border bg-white p-4">
                  <p className="font-bold text-[#C6530A]">{streamLabel(key)}</p>
                  <p className="mt-2 text-sm text-tejas-ink">
                    Books <span className="font-semibold">{row.booksPub}</span> / {row.booksTotal}
                  </p>
                  <p className="text-sm text-tejas-ink">
                    Mock tests <span className="font-semibold">{row.testsPub}</span> / {row.testsTotal}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-tejas-border bg-white p-4 text-sm">
              <p className="font-semibold text-tejas-blue">Publication states</p>
              <p className="mt-2 text-tejas-muted">
                Published opens only after verified ₹49 payment and matching stream/class. Awaiting approval stays closed
                to students.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-sm">
              <p className="font-semibold text-amber-950">Quality / review flags</p>
              <p className="mt-2 text-amber-900/90">{stats.conflictFlags.length} flagged item(s) in catalog review.</p>
            </div>
            <div className="rounded-2xl border border-tejas-border bg-white p-4 text-sm">
              <p className="font-semibold text-tejas-blue">Payment snapshot</p>
              <p className="mt-2">Verified entitlements: {stats.paymentVerified}</p>
              <p>Reported (pending review): {stats.paymentReported}</p>
              <p>Unpaid: {stats.paymentUnpaid}</p>
            </div>
          </div>
        </section>
      ) : null}

      {section === "inventory" ? (
        <section className="space-y-4" aria-labelledby="staff-inventory-heading">
          <div>
            <h2 id="staff-inventory-heading" className="text-2xl font-bold text-tejas-blue">
              Content inventory
            </h2>
            <p className="mt-1 text-sm text-tejas-muted">
              Stream filters and searchable book groups. Expand a book for mock tests, source files, and status detail.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "All streams" },
                { id: "english", label: "English" },
                { id: "mathematics", label: "Mathematics" },
                { id: "technology", label: "Future Tech" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStreamFilter(tab.id)}
                  className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                    streamFilter === tab.id
                      ? "border-[#C6530A] bg-[#C6530A] text-white"
                      : "border-tejas-border bg-white text-tejas-muted"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <label className="block flex-1 text-sm font-semibold text-tejas-ink">
              Search
              <input
                className={fieldClass}
                value={inventoryQuery}
                onChange={(event) => setInventoryQuery(event.target.value)}
                placeholder="Stream, class, book, mock test, source file"
              />
            </label>
          </div>
          <div className="space-y-3">
            {filteredGroups.map((group) => {
              const open = expandedBooks[group.key] ?? false;
              return (
                <article key={group.key} className="overflow-hidden rounded-2xl border border-tejas-border bg-white shadow-sm">
                  <button
                    type="button"
                    className="flex w-full items-start justify-between gap-3 px-4 py-4 text-left hover:bg-tejas-ivory/50"
                    onClick={() => setExpandedBooks((prev) => ({ ...prev, [group.key]: !open }))}
                    aria-expanded={open}
                  >
                    <div className="min-w-0 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#C6530A]">
                        {group.bookRow.stream} · Classes {group.bookRow.classes}
                      </p>
                      <h3 className="text-base font-bold text-tejas-blue sm:text-lg">{group.bookRow.book}</h3>
                      <div className="flex flex-wrap gap-2">
                        <StatusPill label="Upload" value={group.bookRow.uploadStatus} />
                        <StatusPill label="Review" value={group.bookRow.reviewStatus} />
                        <StatusPill label="Publication" value={group.bookRow.publicationStatus} />
                        <span className="text-xs text-tejas-muted">{group.mocks.length} mock test(s)</span>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-tejas-muted">{open ? "Hide" : "Details"}</span>
                  </button>
                  {open ? (
                    <div className="space-y-3 border-t border-tejas-border bg-tejas-ivory/30 px-4 py-4">
                      <p className="text-sm text-tejas-muted">
                        Source file: <span className="font-medium text-tejas-ink">{group.bookRow.sourceFilename}</span>
                      </p>
                      <ul className="space-y-3">
                        {group.mocks.map((mock) => (
                          <li
                            key={`${mock.book}-${mock.mockTest}`}
                            className="rounded-xl border border-tejas-border bg-white p-3 text-sm"
                          >
                            <p className="font-semibold text-tejas-ink">{mock.mockTest}</p>
                            <p className="mt-1 text-tejas-muted">
                              Classes {mock.classes} · Questions {mock.questionCount ?? "—"} · Answer key {mock.answerKey}{" "}
                              · Explanations {mock.explanations}
                            </p>
                            <p className="mt-1 text-tejas-muted">Source: {mock.sourceFilename}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <StatusPill label="Upload" value={mock.uploadStatus} />
                              <StatusPill label="Review" value={mock.reviewStatus} />
                              <StatusPill label="Publication" value={mock.publicationStatus} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </article>
              );
            })}
            {filteredGroups.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-tejas-border bg-white p-6 text-sm text-tejas-muted">
                No inventory rows match this filter.
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {section === "quality" ? (
        <section className="space-y-4" aria-labelledby="staff-quality-heading">
          <div>
            <h2 id="staff-quality-heading" className="text-2xl font-bold text-tejas-blue">
              Quality review
            </h2>
            <p className="mt-1 text-sm text-tejas-muted">
              Upload status, content review status, and publication status are separate. Catalog flags and source-file
              issues stay visible here.
            </p>
          </div>
          <div className="rounded-2xl border border-tejas-border bg-white p-4 text-sm text-tejas-muted">
            <p>
              <strong className="text-tejas-ink">Upload</strong> — whether the source file is stored.{" "}
              <strong className="text-tejas-ink">Review</strong> — mapping / content review outcome.{" "}
              <strong className="text-tejas-ink">Publication</strong> — whether students can open the item after verified
              payment.
            </p>
          </div>
          <ul className="space-y-3">
            {overview.flags.length === 0 ? (
              <li className="rounded-2xl border border-tejas-border bg-white p-4 text-sm text-tejas-muted">
                No catalog review flags are currently reported.
              </li>
            ) : (
              overview.flags.map((flag, index) => (
                <li
                  key={`${flag.code}-${flag.question ?? "q"}-${index}`}
                  className={`rounded-2xl border p-4 text-sm ${
                    flag.severity.toLowerCase().includes("error") || flag.severity.toLowerCase().includes("conflict")
                      ? "border-red-200 bg-red-50"
                      : flag.severity.toLowerCase().includes("warn")
                        ? "border-amber-200 bg-amber-50"
                        : "border-tejas-border bg-white"
                  }`}
                >
                  <p className="font-semibold text-tejas-ink">
                    {flag.severity}: {flag.code}{" "}
                    <span className="ml-1 rounded-full bg-tejas-ivory px-2 py-0.5 text-[11px] font-semibold text-tejas-muted">
                      {flagCategoryLabel(flag.code)}
                    </span>
                  </p>
                  <p className="mt-1 text-tejas-muted">{flag.detail}</p>
                </li>
              ))
            )}
          </ul>
          <div className="overflow-x-auto rounded-2xl border border-tejas-border bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-tejas-ivory text-tejas-ink">
                <tr>
                  {["Item", "Source file", "Upload", "Review", "Publication"].map((heading) => (
                    <th key={heading} className="px-3 py-2 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overview.rows.map((row) => (
                  <tr key={`${row.book}-${row.mockTest}-q`} className="border-t border-tejas-border align-top">
                    <td className="px-3 py-2">
                      <p className="font-medium">{isBookRow(row) ? row.book : row.mockTest}</p>
                      <p className="text-xs text-tejas-muted">
                        {row.stream} · {row.classes}
                      </p>
                    </td>
                    <td className="px-3 py-2 text-tejas-muted">{row.sourceFilename}</td>
                    <td className="px-3 py-2">
                      <StatusPill value={row.uploadStatus} />
                    </td>
                    <td className="px-3 py-2">
                      <StatusPill value={row.reviewStatus} />
                    </td>
                    <td className="px-3 py-2">
                      <StatusPill value={row.publicationStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {section === "publication" && role === "owner" ? (
        <section className="space-y-4 rounded-3xl border border-tejas-border bg-white p-6" aria-labelledby="staff-pub-heading">
          <div>
            <h2 id="staff-pub-heading" className="text-2xl font-bold text-tejas-blue">
              Publication management
            </h2>
            <p className="mt-2 text-sm text-tejas-muted">
              {env === "preview"
                ? "Saving a publication status writes it to this Preview environment’s publication overlay / database"
                : env === "production"
                  ? "Saving a publication status writes it to the Production publication table"
                  : "Saving a publication status writes it to this environment’s portal store"}{" "}
              and records the staff identity and reason in the audit trail. The published status shown here is the
              status students see after a verified payment for their stream and class. Save only when that status
              should change; an item that is already published does not need to be saved again.
            </p>
          </div>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const confirmed = window.confirm(
                `Confirm publication change?\n\nKind: ${pubForm.kind}\nId: ${pubForm.id}\nNew status: ${pubForm.status}\n\n${publicationConfirmCopy(env)}`,
              );
              if (!confirmed) return;
              void post("/api/learn/staff/publication", pubForm).then((ok) => {
                if (ok) setPubForm({ kind: "book", id: "", status: "awaiting_approval", reason: "" });
              });
            }}
          >
            <label className="text-sm font-semibold">
              Kind
              <select
                className={fieldClass}
                name="kind"
                value={pubForm.kind}
                disabled={busy}
                onChange={(event) => setPubForm((prev) => ({ ...prev, kind: event.target.value }))}
              >
                <option value="book">Book</option>
                <option value="test">Mock test</option>
              </select>
            </label>
            <label className="text-sm font-semibold">
              Id
              <input
                className={fieldClass}
                name="id"
                required
                disabled={busy}
                value={pubForm.id}
                onChange={(event) => setPubForm((prev) => ({ ...prev, id: event.target.value }))}
                placeholder="ft-book-1 or ft-b1-mt01"
              />
            </label>
            <label className="text-sm font-semibold">
              Status
              <select
                className={fieldClass}
                name="status"
                value={pubForm.status}
                disabled={busy}
                onChange={(event) => setPubForm((prev) => ({ ...prev, status: event.target.value }))}
              >
                <option value="awaiting_approval">Awaiting approval</option>
                <option value="published">Published</option>
              </select>
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              Reason
              <input
                className={fieldClass}
                name="reason"
                required
                minLength={10}
                disabled={busy}
                value={pubForm.reason}
                onChange={(event) => setPubForm((prev) => ({ ...prev, reason: event.target.value }))}
              />
            </label>
            <Button type="submit" disabled={busy}>
              Save publication status
            </Button>
          </form>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Confirmation is required before every save. Publication state is never changed silently.
          </div>
        </section>
      ) : null}

      {section === "students" && role === "owner" ? (
        <section className="space-y-4" aria-labelledby="staff-students-heading">
          <div>
            <h2 id="staff-students-heading" className="text-2xl font-bold text-tejas-blue">
              Student access corrections
            </h2>
            <p className="mt-1 text-sm text-tejas-muted">
              Correct stream or class with a recorded reason. Only fields needed for correction are shown.
              Open a student for entitlements, payments, attempts and retake approvals.
            </p>
          </div>
          {dupGroups && dupGroups.length > 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
              <p className="font-semibold text-amber-900">Possible duplicate students — review only</p>
              <p className="mt-1 text-xs text-amber-800">
                Candidates are never merged or deleted automatically. Verify identity manually before any correction.
              </p>
              <ul className="mt-2 space-y-1">
                {dupGroups.map((group, index) => (
                  <li key={`${group.reason}-${index}`}>
                    <span className="font-medium">{group.reason.replaceAll("_", " ")}</span>
                    {group.reason !== "same_mobile" ? <span className="text-tejas-muted"> ({group.key})</span> : <span className="text-tejas-muted"> ({group.key})</span>}
                    {": "}
                    {group.students.map((s) => `${s.fullName} · Class ${s.classLevel}`).join(" | ")}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <label className="block max-w-xl text-sm font-semibold">
            Search students
            <input
              className={fieldClass}
              value={studentQuery}
              onChange={(event) => {
                setStudentQuery(event.target.value);
                setStudentVisible(20);
              }}
              placeholder="Name, email, stream, class, book id, payment status"
            />
          </label>
          <ul className="space-y-4">
            {filteredStudents.slice(0, studentVisible).map((student) => (
              <li key={student.id} className="rounded-2xl border border-tejas-border bg-white p-4 text-sm shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-tejas-ink">{student.fullName}</p>
                    <p className="text-tejas-muted">
                      {student.streamName} · Class {student.classLevel}
                    </p>
                    <p className="text-xs text-tejas-muted">{student.email}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {student.payment.length === 0 ? (
                      <StatusPill value="No entitlement" />
                    ) : (
                      student.payment.map((item) => (
                        <StatusPill key={item.bookId} label={item.bookId} value={`${item.status} ₹${item.amountInr}`} />
                      ))
                    )}
                  </div>
                </div>
                <div className="mt-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => setDetailStudentId(detailStudentId === student.id ? null : student.id)}
                  >
                    {detailStudentId === student.id ? "Hide details" : "View details"}
                  </Button>
                </div>
                {detailStudentId === student.id ? (
                  <StudentDetail
                    studentId={student.id}
                    busy={busy}
                    onRetake={async (payload) => post("/api/learn/staff/retake", payload)}
                  />
                ) : null}
                <CorrectionForm
                  studentId={student.id}
                  hasVerifiedPayment={student.payment.some((item) => item.status === "verified")}
                  busy={busy}
                  onSubmit={async (payload) => post("/api/learn/staff/correction", payload)}
                />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-tejas-muted">
              Showing {Math.min(studentVisible, filteredStudents.length)} of {filteredStudents.length} student(s)
            </span>
            {studentVisible < filteredStudents.length ? (
              <Button type="button" variant="outline" disabled={busy} onClick={() => setStudentVisible((value) => value + 20)}>
                Show more students
              </Button>
            ) : null}
          </div>
        </section>
      ) : null}

      {section === "payments" && role === "owner" ? (
        <section className="space-y-4" aria-labelledby="staff-payments-heading">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="staff-payments-heading" className="text-2xl font-bold text-tejas-blue">
                Payment verification
              </h2>
              <p className="mt-1 text-sm text-tejas-muted">
                Reported payments are queued oldest first. A screenshot OCR match is advisory only — it never
                verifies a payment. Only a staff decision here verifies or rejects.
              </p>
            </div>
            <a
              className="rounded-xl border border-tejas-border bg-white px-3 py-2 text-sm font-semibold text-tejas-ink shadow-sm"
              href="/api/learn/staff/payments/export"
            >
              Download unpaid CSV
            </a>
            <a
              className="rounded-xl border border-[#C6530A] bg-[#C6530A]/10 px-3 py-2 text-sm font-semibold text-tejas-ink shadow-sm"
              href="/api/learn/staff/payments/export?scope=paid"
            >
              Paid students Excel (all verified)
            </a>
            <a
              className="rounded-xl border border-tejas-border bg-white px-3 py-2 text-sm font-semibold text-tejas-ink shadow-sm"
              href={`/api/learn/staff/payments/export?scope=paid&format=csv${payQuery.trim() ? `&q=${encodeURIComponent(payQuery.trim())}` : ""}`}
            >
              {payQuery.trim() ? "Paid students CSV (current search)" : "Paid students CSV"}
            </a>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Payment status filter">
            {[
              { id: "reported", label: "Reported" },
              { id: "verified", label: "Verified" },
              { id: "unpaid", label: "Unpaid" },
              { id: "rejected", label: "Rejected" },
              { id: "all", label: "All" },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setPayStatus(chip.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  payStatus === chip.id ? "border-tejas-blue bg-tejas-blue text-white" : "border-tejas-border bg-white text-tejas-ink"
                }`}
              >
                {chip.label}
                {payData?.counts?.[chip.id] != null ? ` (${payData.counts[chip.id]})` : ""}
              </button>
            ))}
            <label className="ml-1 inline-flex items-center gap-1.5 text-xs font-semibold text-tejas-ink">
              <input
                type="checkbox"
                checked={payEvidenceOnly}
                onChange={(event) => setPayEvidenceOnly(event.target.checked)}
              />
              Verified without evidence{payData?.counts?.evidenceMissing != null ? ` (${payData.counts.evidenceMissing})` : ""}
            </label>
          </div>

          <form
            className="flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void loadPayments(1);
            }}
          >
            <input
              className={`${fieldClass} max-w-sm`}
              placeholder="Search name, email, book or UTR"
              value={payQuery}
              onChange={(event) => setPayQuery(event.target.value)}
              aria-label="Search payments"
            />
            <Button type="submit" variant="outline" disabled={payLoading}>
              Search
            </Button>
          </form>

          {payLoading && !payData ? <p className="text-sm text-tejas-muted">Loading payments…</p> : null}
          {payData && payData.items.length === 0 ? (
            <p className="rounded-2xl border border-tejas-border bg-white p-4 text-sm text-tejas-muted">
              No payments match this view.
            </p>
          ) : null}

          <ul className="space-y-3">
            {(payData?.items ?? []).map((item) => (
              <li key={`${item.studentId}-${item.bookId}`} className="rounded-2xl border border-tejas-border bg-white p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-tejas-ink">{item.studentName}</span>
                  <span className="text-tejas-muted">
                    {streamLabel(item.streamId)} · Class {item.classLevel} · {item.email}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="font-medium">{item.bookId}</span>
                  <StatusPill value={item.status} />
                  <span className="text-tejas-muted">₹{item.amountInr}</span>
                  {item.duplicateUtr ? (
                    <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                      Duplicate UTR on {item.duplicateUtr.others.map((o) => o.bookId).join(", ")}
                    </span>
                  ) : null}
                  {item.registryCrossClaim ? (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                      UTR also claimed for {item.registryCrossClaim.category === "ebook" ? "another e-book" : "school/registration fees"}
                    </span>
                  ) : null}
                  {item.legacyAutoApproved ? (
                    <span className="rounded-full border border-stone-300 bg-stone-50 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                      Legacy OCR auto-approved
                    </span>
                  ) : null}
                  {item.evidenceMissing ? (
                    <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                      Evidence missing
                    </span>
                  ) : null}
                </div>
                <dl className="mt-2 grid gap-1 text-xs text-tejas-muted sm:grid-cols-2">
                  <div>
                    <dt className="inline font-semibold text-tejas-ink">UTR: </dt>
                    <dd className="inline font-mono">{maskPaymentReference(item.transactionReference)}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-tejas-ink">Reported: </dt>
                    <dd className="inline">{istDateTime(item.reportedAt)}</dd>
                  </div>
                  {item.status === "verified" || item.status === "rejected" ? (
                    <div>
                      <dt className="inline font-semibold text-tejas-ink">Reviewed: </dt>
                      <dd className="inline">
                        {item.verifiedBy ?? "—"} · {istDateTime(item.verifiedAt)}
                      </dd>
                    </div>
                  ) : null}
                  {item.note ? (
                    <div className="sm:col-span-2">
                      <dt className="inline font-semibold text-tejas-ink">Note: </dt>
                      <dd className="inline">{item.note}</dd>
                    </div>
                  ) : null}
                </dl>
                {item.status === "reported" ? (
                  <PaymentForm
                    studentId={item.studentId}
                    studentName={item.studentName}
                    bookId={item.bookId}
                    amountInr={item.amountInr}
                    utr={item.transactionReference}
                    busy={busy}
                    onSubmit={async (payload) => {
                      const ok = await post("/api/learn/staff/payment", payload);
                      if (ok) await loadPayments(payPage);
                      return ok;
                    }}
                  />
                ) : null}
              </li>
            ))}
          </ul>

          {payData && payData.total > payData.pageSize ? (
            <div className="flex items-center gap-3 text-sm">
              <Button type="button" variant="outline" disabled={payPage <= 1 || payLoading} onClick={() => void loadPayments(payPage - 1)}>
                Previous
              </Button>
              <span className="text-tejas-muted">
                Page {payData.page} of {Math.max(1, Math.ceil(payData.total / payData.pageSize))} · {payData.total} payments
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={payPage * payData.pageSize >= payData.total || payLoading}
                onClick={() => void loadPayments(payPage + 1)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </section>
      ) : null}

      {section === "analytics" && role === "owner" ? (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-tejas-ink">Academic analytics</h2>
            <p className="mt-1 text-sm text-tejas-muted">
              Test-wise attempts, average scores and question-level errors. QA/test-account attempts are
              counted separately and never included in learner averages.
            </p>
          </div>
          {!analytics ? (
            <p className="text-sm text-tejas-muted">Loading analytics…</p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Submitted (learners)", value: String(analytics.summary.learnerSubmitted) },
                  { label: "Learner average score", value: analytics.summary.learnerAveragePct != null ? `${analytics.summary.learnerAveragePct}%` : "—" },
                  { label: "Students who attempted", value: String(analytics.summary.uniqueStudents) },
                  { label: "QA attempts (separate)", value: `${analytics.summary.qaSubmitted}/${analytics.summary.qaAttempts}` },
                ].map((card) => (
                  <div key={card.label} className="rounded-2xl border border-tejas-border bg-white p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-tejas-muted">{card.label}</p>
                    <p className="mt-1 text-2xl font-bold text-tejas-ink">{card.value}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <a className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-xs font-semibold" href="/api/learn/staff/analytics/export?report=tests">
                  Tests CSV
                </a>
                <a className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-xs font-semibold" href="/api/learn/staff/analytics/export?report=classes">
                  Classes CSV
                </a>
                <a className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-xs font-semibold" href="/api/learn/staff/analytics/export?report=students">
                  Students CSV
                </a>
                {analyticsTestId ? (
                  <a className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-xs font-semibold" href={`/api/learn/staff/analytics/export?report=questions&testId=${encodeURIComponent(analyticsTestId)}`}>
                    Questions CSV (selected test)
                  </a>
                ) : null}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-tejas-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-tejas-border text-xs uppercase tracking-wide text-tejas-muted">
                      <th className="px-4 py-3">Mock test</th>
                      <th className="px-4 py-3">Attempts</th>
                      <th className="px-4 py-3">Submitted</th>
                      <th className="px-4 py-3">Students</th>
                      <th className="px-4 py-3">Average score</th>
                      <th className="px-4 py-3">QA submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.tests.length === 0 ? (
                      <tr>
                        <td className="px-4 py-4 text-tejas-muted" colSpan={6}>
                          No attempts recorded yet.
                        </td>
                      </tr>
                    ) : (
                      analytics.tests.map((row) => (
                        <tr key={row.testId} className="border-b border-tejas-border/60 last:border-0">
                          <td className="px-4 py-3 font-medium">{row.title}</td>
                          <td className="px-4 py-3">{row.attempts}</td>
                          <td className="px-4 py-3">{row.submitted}</td>
                          <td className="px-4 py-3">{row.uniqueStudents}</td>
                          <td className="px-4 py-3">{row.averageScorePct != null ? `${row.averageScorePct}%` : "—"}</td>
                          <td className="px-4 py-3">{row.qaSubmitted}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-tejas-border bg-white p-4">
                <h3 className="font-semibold text-tejas-ink">Question-level error analysis</h3>
                <p className="mt-1 text-xs text-tejas-muted">
                  Highest error rate first. Blank answers count as errors. Learner attempts only.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    className="rounded-xl border border-tejas-border bg-white px-3 py-2 text-sm"
                    value={analyticsTestId}
                    onChange={(event) => {
                      setAnalyticsTestId(event.target.value);
                      void loadAnalytics(event.target.value);
                    }}
                    aria-label="Choose a mock test for question analysis"
                  >
                    <option value="">Choose a mock test…</option>
                    {analytics.tests.map((row) => (
                      <option key={row.testId} value={row.testId}>
                        {row.title} ({row.submitted} submitted)
                      </option>
                    ))}
                  </select>
                </div>
                {analytics.questions ? (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-tejas-border text-xs uppercase tracking-wide text-tejas-muted">
                          <th className="px-3 py-2">Question</th>
                          <th className="px-3 py-2">Correct</th>
                          <th className="px-3 py-2">Wrong</th>
                          <th className="px-3 py-2">Blank</th>
                          <th className="px-3 py-2">Error rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.questions.rows.map((row) => (
                          <tr key={row.number} className="border-b border-tejas-border/60 last:border-0">
                            <td className="px-3 py-2 font-medium">Q{row.number}</td>
                            <td className="px-3 py-2">{row.correct}</td>
                            <td className="px-3 py-2">{row.wrong}</td>
                            <td className="px-3 py-2">{row.blank}</td>
                            <td className="px-3 py-2">{row.errorRatePct}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="overflow-x-auto rounded-2xl border border-tejas-border bg-white">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-tejas-border text-xs uppercase tracking-wide text-tejas-muted">
                        <th className="px-4 py-3">Class</th>
                        <th className="px-4 py-3">Students</th>
                        <th className="px-4 py-3">Submitted</th>
                        <th className="px-4 py-3">Average</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.classes.map((row) => (
                        <tr key={row.classLevel} className="border-b border-tejas-border/60 last:border-0">
                          <td className="px-4 py-3 font-medium">Class {row.classLevel}</td>
                          <td className="px-4 py-3">{row.students}</td>
                          <td className="px-4 py-3">{row.submitted}</td>
                          <td className="px-4 py-3">{row.averageScorePct != null ? `${row.averageScorePct}%` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-tejas-border bg-white">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-tejas-border text-xs uppercase tracking-wide text-tejas-muted">
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Submitted</th>
                        <th className="px-4 py-3">Average</th>
                        <th className="px-4 py-3">Last activity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.students.map((row) => (
                        <tr key={row.studentId} className="border-b border-tejas-border/60 last:border-0">
                          <td className="px-4 py-3 font-medium">
                            {row.studentName}
                            {row.qa ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">QA</span> : null}
                            <span className="block text-xs font-normal text-tejas-muted">Class {row.classLevel}</span>
                          </td>
                          <td className="px-4 py-3">{row.submitted}</td>
                          <td className="px-4 py-3">{row.averageScorePct != null ? `${row.averageScorePct}%` : "—"}</td>
                          <td className="px-4 py-3 text-xs">{row.lastActivity ? istDateTime(row.lastActivity) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-xs text-tejas-muted">Generated {istDateTime(analytics.generatedAt)}. Student table shows the 200 most active students; the CSV export always contains everyone.</p>
            </>
          )}
        </section>
      ) : null}

      {section === "reconciliation" && role === "owner" ? (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-tejas-ink">Payment reconciliation</h2>
            <p className="mt-1 text-sm text-tejas-muted">
              Verified payments whose book access does not match. This queue never changes anything by itself —
              resolve a case only through the audited workflows (payment review, payment-safe stream correction)
              after Owner confirmation. A single ₹98 transfer is a combined payment: the second stream is an
              Owner decision, never inferred from the amount.
            </p>
          </div>
          {!reconData ? (
            <p className="text-sm text-tejas-muted">Loading reconciliation…</p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Students scanned", value: String(reconData.summary.studentsScanned) },
                  { label: "Fully matched", value: String(reconData.summary.fullyMatched) },
                  { label: "Needs Owner confirmation", value: String(reconData.summary.needsOwnerConfirmation) },
                  { label: "Expected book missing", value: String(reconData.summary.missingEntitlement) },
                  { label: "Duplicate allocations", value: String(reconData.summary.duplicateAllocation) },
                  { label: "Correction grants (resolved)", value: String(reconData.summary.correctionGrants) },
                  { label: "Legacy auto-approved", value: String(reconData.summary.legacyAutoApproved) },
                  { label: "Stream allocation issues", value: String(reconData.summary.incorrectStreamAllocation) },
                ].map((card) => (
                  <div key={card.label} className="rounded-2xl border border-tejas-border bg-white p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-tejas-muted">{card.label}</p>
                    <p className="mt-1 text-2xl font-bold text-tejas-ink">{card.value}</p>
                  </div>
                ))}
              </div>
              <div>
                <a className="rounded-full border border-tejas-border bg-white px-3 py-1.5 text-xs font-semibold" href="/api/learn/staff/reconciliation/export">
                  Download mismatch queue CSV
                </a>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-tejas-border bg-white">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-tejas-border text-xs uppercase tracking-wide text-tejas-muted">
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Class</th>
                      <th className="px-4 py-3">Payment ref</th>
                      <th className="px-4 py-3">Verified ₹</th>
                      <th className="px-4 py-3">Intended streams</th>
                      <th className="px-4 py-3">Existing books</th>
                      <th className="px-4 py-3">Expected books</th>
                      <th className="px-4 py-3">Mismatch</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reconData.rows.length === 0 ? (
                      <tr>
                        <td className="px-4 py-4 text-tejas-muted" colSpan={9}>
                          No mismatches. Every verified payment matches an unlocked book.
                        </td>
                      </tr>
                    ) : (
                      reconData.rows.map((row) => (
                        <tr key={row.studentId} className="border-b border-tejas-border/60 align-top last:border-0">
                          <td className="px-4 py-3 font-medium">
                            {row.studentName}
                            <span className="block text-xs font-normal text-tejas-muted">{row.email}</span>
                          </td>
                          <td className="px-4 py-3">{row.classLevel}</td>
                          <td className="px-4 py-3">{row.paymentRefMasked || "—"}</td>
                          <td className="px-4 py-3">{row.verifiedAmountInr}</td>
                          <td className="px-4 py-3">{row.intendedStreams.join(", ")}</td>
                          <td className="px-4 py-3">{row.existingBooks.join(", ")}</td>
                          <td className="px-4 py-3">{row.expectedBooks.join(", ") || "—"}</td>
                          <td className="px-4 py-3">
                            <ul className="list-inside list-disc space-y-0.5 text-xs">
                              {row.mismatches.map((kind) => (
                                <li key={kind}>{RECON_LABELS[kind] ?? kind}</li>
                              ))}
                            </ul>
                          </td>
                          <td className="px-4 py-3">
                            <Button
                              type="button"
                              variant="outline"
                              disabled={busy}
                              onClick={() => {
                                setDetailStudentId(row.studentId);
                                setSection("students");
                              }}
                            >
                              Open student
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-tejas-muted">Generated {istDateTime(reconData.generatedAt)}. Showing at most 500 cases; the CSV contains the full queue.</p>
            </>
          )}
        </section>
      ) : null}

      {section === "reviewers" && role === "owner" ? (
        <section className="max-w-xl space-y-3 rounded-2xl border border-tejas-border bg-white p-4" aria-labelledby="staff-reviewers-heading">
          <h2 id="staff-reviewers-heading" className="text-lg font-bold text-tejas-blue">
            Create a learn content reviewer
          </h2>
          <p className="text-sm text-tejas-muted">
            Owner-only. Creates a learn-portal content reviewer — not a school registration staff account.
          </p>
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void post("/api/learn/staff/accounts", accountForm).then((ok) => {
                if (ok) setAccountForm({ email: "", password: "" });
              });
            }}
          >
            <label className="block text-sm font-semibold">
              Email
              <input
                className={fieldClass}
                name="email"
                type="email"
                required
                autoComplete="off"
                disabled={busy}
                value={accountForm.email}
                onChange={(event) => setAccountForm((prev) => ({ ...prev, email: event.target.value }))}
              />
            </label>
            <label className="block text-sm font-semibold">
              Password
              <input
                className={fieldClass}
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={busy}
                value={accountForm.password}
                onChange={(event) => setAccountForm((prev) => ({ ...prev, password: event.target.value }))}
              />
            </label>
            <Button type="submit" disabled={busy}>
              Create account
            </Button>
          </form>
        </section>
      ) : null}

      {section === "audit" ? (
        <section className="space-y-3" aria-labelledby="staff-audit-heading">
          <h2 id="staff-audit-heading" className="text-2xl font-bold text-tejas-blue">
            Audit trail
          </h2>
          <p className="text-sm text-tejas-muted">
            {role === "reviewer"
              ? "Restricted content-publication events only. Student identifiers are omitted."
              : "Every privileged staff action, newest first. Times are IST."}
          </p>
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void loadAudit(1, auditQuery, auditAction);
            }}
          >
            <label className="block min-w-[200px] flex-1 text-sm font-semibold text-tejas-ink">
              Search
              <input
                className={fieldClass}
                value={auditQuery}
                onChange={(event) => setAuditQuery(event.target.value)}
                placeholder={role === "owner" ? "Action, staff member, student id or reason" : "Action"}
              />
            </label>
            <label className="block text-sm font-semibold text-tejas-ink">
              Action
              <select
                className={fieldClass}
                value={auditAction}
                onChange={(event) => {
                  setAuditAction(event.target.value);
                  void loadAudit(1, auditQuery, event.target.value);
                }}
              >
                <option value="">All actions</option>
                {(auditData?.actions ?? []).map((action) => (
                  <option key={action} value={action}>
                    {action}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" variant="outline" disabled={busy}>
              Search
            </Button>
            {role === "owner" ? (
              <a
                className="rounded-xl border border-tejas-border bg-white px-3 py-2 text-sm font-semibold"
                href={`/api/learn/staff/audit/export${auditAction || auditQuery.trim() ? `?${new URLSearchParams({ ...(auditAction ? { action: auditAction } : {}), ...(auditQuery.trim() ? { q: auditQuery.trim() } : {}) }).toString()}` : ""}`}
              >
                Export CSV
              </a>
            ) : null}
          </form>
          {!auditData ? (
            <p className="text-sm text-tejas-muted">Loading audit log…</p>
          ) : auditData.items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-tejas-border bg-white p-6 text-sm text-tejas-muted">
              No audit events match this filter.
            </p>
          ) : (
            <>
              <ul className="space-y-2 text-sm">
                {auditData.items.map((item) => (
                  <li key={item.id} className="rounded-xl border border-tejas-border bg-white px-3 py-2">
                    <span className="font-semibold">{item.action}</span>
                    {role === "owner" ? (
                      <>
                        {" "}
                        · {item.actor ?? "staff"} · {item.studentId ?? "content"} · {item.reason ?? ""}
                      </>
                    ) : null}
                    {item.at ? <span className="mt-0.5 block text-xs text-tejas-muted">{istDateTime(item.at)}</span> : null}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy || auditData.page <= 1}
                  onClick={() => void loadAudit(auditData.page - 1, auditQuery, auditAction)}
                >
                  Previous
                </Button>
                <span className="text-tejas-muted">
                  Page {auditData.page} of {auditData.pages} · {auditData.total} event(s)
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy || auditData.page >= auditData.pages}
                  onClick={() => void loadAudit(auditData.page + 1, auditQuery, auditAction)}
                >
                  Next
                </Button>
              </div>
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}

function CorrectionForm({
  studentId,
  hasVerifiedPayment,
  busy,
  onSubmit,
}: {
  studentId: string;
  hasVerifiedPayment: boolean;
  busy: boolean;
  onSubmit: (payload: Record<string, unknown>) => Promise<boolean>;
}) {
  const [streamId, setStreamId] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [reason, setReason] = useState("");
  if (hasVerifiedPayment) {
    return (
      <p className="mt-3 text-xs text-tejas-muted">
        This paid account cannot use Record correction. Use Payment-safe stream correction in View details.
      </p>
    );
  }
  return (
    <form
      className="mt-3 grid gap-2 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        void onSubmit({
          studentId,
          streamId: streamId || undefined,
          classLevel: classLevel ? Number(classLevel) : undefined,
          reason,
        }).then((ok) => {
          if (ok) {
            setStreamId("");
            setClassLevel("");
            setReason("");
          }
        });
      }}
    >
      <select className={fieldClass} name="streamId" value={streamId} disabled={busy} onChange={(e) => setStreamId(e.target.value)}>
        <option value="">Keep stream</option>
        <option value="english">TEJAS English</option>
        <option value="mathematics">TEJAS Mathematics</option>
        <option value="technology">TEJAS Future Tech</option>
      </select>
      <input
        className={fieldClass}
        name="classLevel"
        inputMode="numeric"
        placeholder="Corrected class"
        disabled={busy}
        value={classLevel}
        onChange={(e) => setClassLevel(e.target.value)}
      />
      <input
        className={`${fieldClass} sm:col-span-2`}
        name="reason"
        required
        minLength={10}
        placeholder="Reason for the correction"
        disabled={busy}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <Button type="submit" variant="outline" disabled={busy}>
        Record correction
      </Button>
    </form>
  );
}

type StudentDetailData = {
  student: { id: string; fullName: string; email: string; streamName: string; classLevel: number; createdAt: string; contentQa: boolean; maskedMobile?: string };
  entitlements: { id: string; bookId: string; status: string; amountInr: number; paymentCapacityInr?: number; transactionReference: string | null; reportedAt: string | null; verifiedBy: string | null; note: string | null }[];
  attempts: { id: string; testId: string; testTitle: string; bookId: string; status: string; score: number | null; maxScore: number; startedAt: string; submittedAt: string | null }[];
  retakeGrants: { testId: string; at: string; actor: string; reason: string }[];
  audit: { id: string; at: string; actor: string; action: string; reason: string }[];
  /** Server feature flag: reset issuance controls render only when enabled. */
  passwordResetEnabled?: boolean;
};

function StudentDetail({
  studentId,
  busy,
  onRetake,
}: {
  studentId: string;
  busy: boolean;
  onRetake: (payload: Record<string, unknown>) => Promise<boolean>;
}) {
  const [detail, setDetail] = useState<StudentDetailData | null>(null);
  const [failed, setFailed] = useState(false);
  const [testId, setTestId] = useState("");
  const [reason, setReason] = useState("");
  const [resetReason, setResetReason] = useState("");
  const [resetLink, setResetLink] = useState<{ url: string; expiresAt: string } | null>(null);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState("");

  async function issueResetLink() {
    if (!detail || resetReason.trim().length < 10) return;
    if (
      !window.confirm(
        `Create a one-time password reset link for ${detail.student.fullName}?\n\nShare it only with the parent after verifying their identity (registered mobile ${detail.student.maskedMobile ?? "on file"}). The link expires in 30 minutes and signs the student out everywhere.`,
      )
    ) {
      return;
    }
    setResetBusy(true);
    setResetError("");
    try {
      const response = await fetch("/api/learn/staff/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: detail.student.id, reason: resetReason.trim() }),
      });
      const body = (await response.json()) as { ok?: boolean; resetPath?: string; expiresAt?: string; error?: string };
      if (!response.ok || !body.ok || !body.resetPath) {
        setResetError(body.error ?? "The reset link could not be created.");
        return;
      }
      setResetLink({ url: `${window.location.origin}${body.resetPath}`, expiresAt: body.expiresAt ?? "" });
      setResetReason("");
      await loadDetail();
    } catch {
      setResetError("The reset link could not be created.");
    } finally {
      setResetBusy(false);
    }
  }

  const [corrStream, setCorrStream] = useState("");
  const [corrClass, setCorrClass] = useState("");
  const [corrSource, setCorrSource] = useState("");
  const [corrReason, setCorrReason] = useState("");
  const [corrBusy, setCorrBusy] = useState(false);
  const [corrError, setCorrError] = useState("");
  const [corrDone, setCorrDone] = useState("");

  async function applyCorrection() {
    if (!detail || !corrSource || corrReason.trim().length < 10 || (!corrStream && !corrClass)) return;
    const confirmed = window.confirm(
      `Apply payment-safe correction for ${detail.student.fullName}?\n\n` +
        `Current: ${detail.student.streamName}, Class ${detail.student.classLevel}\n` +
        `New stream: ${corrStream || "(unchanged)"}${corrClass ? ` · New class: ${corrClass}` : ""}\n` +
        `Original stream access: MOVED (the source payment's book is superseded; its history stays visible)\n\n` +
        `The verified payment, mock-test attempts and audit history are preserved. No new payment is created and no amount changes.`,
    );
    if (!confirmed) return;
    setCorrBusy(true);
    setCorrError("");
    setCorrDone("");
    try {
      const response = await fetch("/api/learn/staff/stream-correction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: detail.student.id,
          sourceEntitlementId: corrSource,
          newStreamId: corrStream || undefined,
          newClassLevel: corrClass ? Number(corrClass) : undefined,
          keepOriginal: false,
          reason: corrReason.trim(),
        }),
      });
      const body = (await response.json()) as { ok?: boolean; grantedBookId?: string; error?: string };
      if (!response.ok || !body.ok) {
        setCorrError(body.error ?? "The correction could not be applied.");
        return;
      }
      setCorrDone(`Access granted to ${body.grantedBookId}. The original payment and attempts are unchanged.`);
      setCorrReason("");
      setCorrStream("");
      setCorrClass("");
      setCorrSource("");
      await loadDetail();
    } catch {
      setCorrError("The correction could not be applied.");
    } finally {
      setCorrBusy(false);
    }
  }

  async function loadDetail() {
    const response = await fetch(`/api/learn/staff/students/${encodeURIComponent(studentId)}`, { cache: "no-store" });
    const body = (await response.json()) as StudentDetailData & { ok?: boolean };
    if (!response.ok || !body.ok) {
      setFailed(true);
      return;
    }
    setDetail(body);
  }

  useEffect(() => {
    void loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  if (failed) return <p className="mt-3 text-sm text-red-700">The student detail could not be loaded.</p>;
  if (!detail) return <p className="mt-3 text-sm text-tejas-muted">Loading student detail…</p>;

  const attemptedTests = [...new Map(detail.attempts.map((a) => [a.testId, a.testTitle])).entries()];
  const eligibleCorrectionSources = detail.entitlements.filter(
    (item) =>
      item.status === "verified" &&
      item.amountInr >= 49 &&
      Boolean(item.transactionReference) &&
      !isCorrectionReference(item.transactionReference),
  );
  const ready = testId !== "" && reason.trim().length >= 10;

  return (
    <div className="mt-4 space-y-4 rounded-2xl border border-tejas-border bg-tejas-ivory/40 p-4">
      <div>
        <h3 className="font-semibold text-tejas-ink">Student detail</h3>
        <p className="text-xs text-tejas-muted">
          {detail.student.email} · {detail.student.streamName} · Class {detail.student.classLevel} · Joined{" "}
          {istDateTime(detail.student.createdAt)}
          {detail.student.contentQa ? " · Content-QA test account" : ""}
        </p>
      </div>

      <div className="rounded-xl border border-tejas-border bg-white p-3">
        <h4 className="text-xs font-bold uppercase tracking-wide text-tejas-muted">Login & password support</h4>
        <p className="mt-1 text-sm text-tejas-ink">
          Registered login ID: <span className="font-semibold">{detail.student.email}</span>
          <button
            type="button"
            className="ml-2 rounded-full border border-tejas-border px-2 py-0.5 text-xs font-semibold"
            onClick={() => void navigator.clipboard?.writeText(detail.student.email)}
          >
            Copy
          </button>
        </p>
        <p className="mt-1 text-xs text-tejas-muted">
          Registered mobile on file: {detail.student.maskedMobile ?? "—"} — confirm these digits with the parent
          before sharing the login ID or a reset link. Passwords can never be viewed or recovered, only reset.
        </p>
        {detail.passwordResetEnabled ? (<>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input
            className={fieldClass}
            placeholder="Why is the reset issued? (min 10 characters)"
            value={resetReason}
            disabled={resetBusy}
            onChange={(event) => setResetReason(event.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            disabled={resetBusy || resetReason.trim().length < 10}
            onClick={() => void issueResetLink()}
          >
            Create one-time reset link (30 min)
          </Button>
        </div>
        {resetError ? <p className="mt-2 text-sm text-red-700">{resetError}</p> : null}
        {resetLink ? (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
            <p className="font-semibold text-amber-900">Share this link once, only with the verified parent:</p>
            <p className="mt-1 break-all font-mono text-xs text-tejas-ink">{resetLink.url}</p>
            <p className="mt-1 text-xs text-amber-800">
              Expires {istDateTime(resetLink.expiresAt)}. It is shown only here — it cannot be viewed again. Using it
              signs the student out on every device.
            </p>
            <button
              type="button"
              className="mt-2 rounded-full border border-amber-300 bg-white px-2 py-0.5 text-xs font-semibold"
              onClick={() => void navigator.clipboard?.writeText(resetLink.url)}
            >
              Copy reset link
            </button>
          </div>
        ) : null}
        </>) : null}
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wide text-tejas-muted">Entitlements & payments</h4>
        {detail.entitlements.length === 0 ? (
          <p className="mt-1 text-sm text-tejas-muted">No entitlements.</p>
        ) : (
          <ul className="mt-1 space-y-1 text-sm">
            {detail.entitlements.map((item) => (
              <li key={item.bookId} className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{item.bookId}</span>
                <StatusPill value={item.status} />
                <span className="text-tejas-muted">
                  ₹{item.amountInr}
                  {item.transactionReference ? ` · UTR ${maskPaymentReference(item.transactionReference)}` : ""}
                  {item.reportedAt ? ` · reported ${istDateTime(item.reportedAt)}` : ""}
                  {item.verifiedBy ? ` · by ${item.verifiedBy}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wide text-tejas-muted">Mock test attempts</h4>
        {detail.attempts.length === 0 ? (
          <p className="mt-1 text-sm text-tejas-muted">No attempts yet.</p>
        ) : (
          <ul className="mt-1 space-y-1 text-sm">
            {detail.attempts.map((attempt) => (
              <li key={attempt.id} className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{attempt.testTitle}</span>
                <StatusPill value={attempt.status} />
                <span className="text-tejas-muted">
                  {attempt.score != null ? `Score ${attempt.score}/${attempt.maxScore} · ` : ""}
                  {istDateTime(attempt.submittedAt ?? attempt.startedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {detail.retakeGrants.length > 0 ? (
          <p className="mt-2 text-xs text-tejas-muted">
            Retake grants:{" "}
            {detail.retakeGrants.map((grant) => `${grant.testId} (${grant.actor}, ${istDateTime(grant.at)})`).join("; ")}
          </p>
        ) : null}
        {attemptedTests.length > 0 ? (
          <form
            className="mt-3 grid gap-2 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!ready) return;
              const title = attemptedTests.find(([id]) => id === testId)?.[1] ?? testId;
              if (!window.confirm(`Approve one retake of "${title}" for ${detail.student.fullName}?\n\nThe previous attempts stay unchanged and this approval is recorded in the audit trail.`)) return;
              void onRetake({ studentId, testId, reason }).then(async (ok) => {
                if (ok) {
                  setReason("");
                  setTestId("");
                  await loadDetail();
                }
              });
            }}
          >
            <select className={fieldClass} value={testId} disabled={busy} onChange={(e) => setTestId(e.target.value)} aria-label="Mock test for retake">
              <option value="">Choose attempted test…</option>
              {attemptedTests.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
            <input
              className={fieldClass}
              placeholder="Reason for the retake (min 10 characters)"
              value={reason}
              disabled={busy}
              onChange={(e) => setReason(e.target.value)}
            />
            <Button type="submit" variant="outline" disabled={busy || !ready} className="sm:col-span-2">
              Approve retake
            </Button>
          </form>
        ) : null}
      </div>

      <div className="rounded-xl border border-tejas-border bg-white p-3">
        <h4 className="text-xs font-bold uppercase tracking-wide text-tejas-muted">Payment-safe stream correction</h4>
        <p className="mt-1 text-xs text-tejas-muted">
          For a student who picked the wrong stream after paying: moves the existing verified ₹49 payment to the
          correct book. Retain mode is disabled. Payment history, attempts and audit history remain visible, and no
          new payment is created.
        </p>
        <p className="mt-2 text-xs text-tejas-muted">
          Eligible verified payment sources on this account:{" "}
          {eligibleCorrectionSources.length === 0
            ? "none — a correction grant needs a verified payment first."
            : eligibleCorrectionSources
                .map((item) => `${item.bookId} (₹${item.amountInr} verified, ${maskPaymentReference(item.transactionReference)})`)
                .join("; ")}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <select
            className={`${fieldClass} sm:col-span-2`}
            value={corrSource}
            required
            disabled={corrBusy}
            onChange={(e) => setCorrSource(e.target.value)}
            aria-label="Verified source payment"
          >
            <option value="">Choose the verified source payment…</option>
            {eligibleCorrectionSources.map((item) => (
              <option key={item.id} value={item.id}>
                {item.bookId} · ₹{item.amountInr} verified · {maskPaymentReference(item.transactionReference)}
              </option>
            ))}
          </select>
          <select className={fieldClass} value={corrStream} disabled={corrBusy} onChange={(e) => setCorrStream(e.target.value)} aria-label="Correct stream">
            <option value="">Correct stream…</option>
            <option value="english">TEJAS English</option>
            <option value="mathematics">TEJAS Mathematics</option>
            <option value="technology">TEJAS Future Tech</option>
          </select>
          <input
            className={fieldClass}
            inputMode="numeric"
            placeholder="Correct class (only if also wrong)"
            value={corrClass}
            disabled={corrBusy}
            onChange={(e) => setCorrClass(e.target.value)}
          />
          <p className="text-sm text-tejas-ink sm:col-span-2">
            Move only: the source book access will be superseded. Its payment and audit history remain visible.
          </p>
          <input
            className={fieldClass}
            placeholder="Correction reason (min 10 characters)"
            value={corrReason}
            disabled={corrBusy}
            onChange={(e) => setCorrReason(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            disabled={corrBusy || !corrSource || corrReason.trim().length < 10 || (!corrStream && !corrClass)}
            onClick={() => void applyCorrection()}
          >
            Apply correction
          </Button>
        </div>
        {corrError ? <p className="mt-2 text-sm text-red-700">{corrError}</p> : null}
        {corrDone ? <p className="mt-2 text-sm text-emerald-700">{corrDone}</p> : null}
      </div>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wide text-tejas-muted">Audit history</h4>
        {detail.audit.length === 0 ? (
          <p className="mt-1 text-sm text-tejas-muted">No audit events for this student.</p>
        ) : (
          <ul className="mt-1 space-y-1 text-xs text-tejas-muted">
            {detail.audit.slice(0, 20).map((item) => (
              <li key={item.id}>
                <span className="font-semibold text-tejas-ink">{item.action}</span> · {item.actor} · {istDateTime(item.at)}
                {item.reason ? ` — ${item.reason}` : ""}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function PaymentForm({
  studentId,
  studentName,
  bookId,
  amountInr,
  utr,
  busy,
  onSubmit,
}: {
  studentId: string;
  studentName: string;
  bookId: string;
  amountInr: number;
  utr: string | null;
  busy: boolean;
  onSubmit: (payload: Record<string, unknown>) => Promise<boolean>;
}) {
  const [note, setNote] = useState("");
  // No default decision: staff must choose Verify or Reject explicitly.
  const [decision, setDecision] = useState("");
  const ready = decision !== "" && note.trim().length >= 5;
  return (
    <form
      className="mt-3 flex flex-wrap gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        const verb = decision === "verified" ? "Verify" : "Reject";
        const confirmed = window.confirm(
          `${verb} the ₹${amountInr} payment for ${studentName} (${bookId})?\nUTR: ${maskPaymentReference(utr)}\n\nThis takes effect immediately and is recorded in the audit trail.`,
        );
        if (!confirmed) return;
        void onSubmit({ studentId, bookId, decision, note }).then((ok) => {
          if (ok) {
            setNote("");
            setDecision("");
          }
        });
      }}
    >
      <input
        className={fieldClass}
        name="note"
        required
        minLength={5}
        placeholder={`Verification note for ${bookId}`}
        disabled={busy}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <select
        className={fieldClass}
        name="decision"
        required
        disabled={busy}
        value={decision}
        onChange={(e) => setDecision(e.target.value)}
        aria-label="Payment decision"
      >
        <option value="">Choose decision…</option>
        <option value="verified">Verify</option>
        <option value="rejected">Reject</option>
      </select>
      <Button type="submit" variant="secondary" disabled={busy || !ready}>
        Save payment
      </Button>
    </form>
  );
}
