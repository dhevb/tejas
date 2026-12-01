import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { clientKey, noStore, rateLimit, sameOrigin } from "@/lib/registration/http";
import { correctRegistration } from "@/lib/portal/store";
import type { StreamId } from "@/lib/registration/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return noStore({ ok: false, error: "Open this form on the TEJAS website." }, 403);
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  if (!rateLimit(`learn-staff-mut:${auth.auth.subject}`, 30, 15 * 60 * 1000)) {
    return noStore({ ok: false, error: "Too many attempts. Wait and try again." }, 429);
  }
  if (!rateLimit(`learn-staff-mut-ip:${clientKey(request)}`, 60, 15 * 60 * 1000)) {
    return noStore({ ok: false, error: "Too many attempts. Wait and try again." }, 429);
  }
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    streamId?: StreamId;
    classLevel?: number;
    reason?: string;
    role?: unknown;
  } | null;
  if (!body?.studentId || !body.reason) return noStore({ ok: false, error: "The correction could not be read." }, 400);
  const result = await correctRegistration({
    actor: auth.auth.actorLabel,
    studentId: body.studentId,
    streamId: body.streamId,
    classLevel: body.classLevel,
    reason: body.reason,
  });
  return noStore(result, result.ok ? 200 : 400);
}
