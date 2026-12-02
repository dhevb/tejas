import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { PortalUnavailable, staffAnalyticsCsv } from "@/lib/portal/store";

export const runtime = "nodejs";

const REPORTS = ["tests", "questions", "classes", "students"] as const;
type AnalyticsReport = (typeof REPORTS)[number];

/** Owner-only CSV exports for the Phase D analytics reports. Never public. */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const params = new URL(request.url).searchParams;
  const report = params.get("report") as AnalyticsReport | null;
  if (!report || !REPORTS.includes(report)) {
    return noStore({ ok: false, error: "Choose a valid analytics report." }, 400);
  }
  const testId = params.get("testId")?.trim() || null;
  try {
    const csv = await staffAnalyticsCsv(report, testId);
    return new Response(csv, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tejas-analytics-${report}.csv"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The export is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
