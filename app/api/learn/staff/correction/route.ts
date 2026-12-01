import { noStore } from "@/lib/registration/http";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { correctRegistration } from "@/lib/portal/store";
import type { StreamId } from "@/lib/registration/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    streamId?: StreamId;
    classLevel?: number;
    reason?: string;
    role?: unknown;
  } | null;
  if (!body?.studentId || !body.reason) return noStore({ ok: false, error: "The correction could not be read." }, 400);
  const result = await correctRegistration({
    actor: gate.auth.actorLabel,
    studentId: body.studentId,
    streamId: body.streamId,
    classLevel: body.classLevel,
    reason: body.reason,
  });
  return noStore(result, result.ok ? 200 : 400);
}
