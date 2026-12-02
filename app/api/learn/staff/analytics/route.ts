import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import {
  classReports,
  questionErrors,
  studentReports,
  summariseAttempts,
  testReports,
} from "@/lib/portal/staff-analytics";
import { PortalUnavailable, staffAnalyticsData } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Owner-only academic analytics (Phase D): test-wise reports, average scores,
 * question-level error analysis, class-wise and student-wise summaries.
 * QA/test-account attempts are always classified separately. Read-only.
 */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const testId = new URL(request.url).searchParams.get("testId")?.trim() || null;
  try {
    const { attempts, tests } = await staffAnalyticsData();
    const titleOf = new Map(tests.map((test) => [test.testId, test.title]));
    const selected = testId ? tests.find((test) => test.testId === testId) ?? null : null;
    return noStore({
      ok: true,
      summary: summariseAttempts(attempts),
      tests: testReports(attempts).map((row) => ({ ...row, title: titleOf.get(row.testId) ?? row.testId })),
      classes: classReports(attempts),
      students: studentReports(attempts).slice(0, 200),
      questions: selected
        ? { testId: selected.testId, title: selected.title, rows: questionErrors(attempts, selected) }
        : null,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "Analytics are temporarily unavailable." }, 503);
    }
    throw error;
  }
}
