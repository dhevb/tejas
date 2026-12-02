import { noStore } from "@/lib/registration/http";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { approveRetake } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Owner-approved mock-test retake (Phase C). Appends an immutable audit
 * grant; never edits or deletes attempts or audit history.
 */
export async function POST(request: Request) {
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  const body = (await request.json().catch(() => null)) as {
    studentId?: unknown;
    testId?: unknown;
    reason?: unknown;
  } | null;
  const studentId = typeof body?.studentId === "string" ? body.studentId : "";
  const testId = typeof body?.testId === "string" ? body.testId : "";
  const reason = typeof body?.reason === "string" ? body.reason : "";
  if (!studentId || !testId) {
    return noStore({ ok: false, error: "Choose a student and a mock test." }, 400);
  }
  const result = await approveRetake({ actor: gate.auth.actorLabel, studentId, testId, reason });
  return noStore(result, result.ok ? 200 : 400);
}
