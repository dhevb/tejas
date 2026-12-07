import { noStore } from "@/lib/registration/http";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { applyStreamCorrection, PortalUnavailable } from "@/lib/portal/store";
import type { StreamId } from "@/lib/registration/schema";

export const runtime = "nodejs";

/**
 * Owner-only payment-safe stream/class correction (Master Audit Req C).
 * Moves an existing verified payment to the correct book. The original
 * payment, attempts and audit history are preserved; retain mode is disabled.
 */
export async function POST(request: Request) {
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  let body: {
    studentId?: unknown;
    sourceEntitlementId?: unknown;
    newStreamId?: unknown;
    newClassLevel?: unknown;
    keepOriginal?: unknown;
    reason?: unknown;
  } | null = null;
  try {
    body = (await request.json()) as {
      studentId?: unknown;
      sourceEntitlementId?: unknown;
      newStreamId?: unknown;
      newClassLevel?: unknown;
      keepOriginal?: unknown;
      reason?: unknown;
    };
  } catch {
    return noStore({ ok: false, error: "The request could not be read." }, 400);
  }
  if (
    typeof body?.studentId !== "string" ||
    typeof body?.sourceEntitlementId !== "string" ||
    body.sourceEntitlementId.trim() === "" ||
    typeof body?.reason !== "string"
  ) {
    return noStore({ ok: false, error: "Choose a student, source payment, and record the correction reason." }, 400);
  }
  if (body.keepOriginal !== false) {
    return noStore(
      { ok: false, error: "Retain mode is disabled. Stream corrections must move the verified payment." },
      400,
    );
  }
  const newStreamId =
    body.newStreamId === "english" || body.newStreamId === "mathematics" || body.newStreamId === "technology"
      ? (body.newStreamId as StreamId)
      : undefined;
  if (body.newStreamId !== undefined && body.newStreamId !== "" && !newStreamId) {
    return noStore({ ok: false, error: "Choose a valid stream." }, 400);
  }
  const newClassLevel =
    typeof body.newClassLevel === "number" && Number.isInteger(body.newClassLevel) ? body.newClassLevel : undefined;
  try {
    const result = await applyStreamCorrection({
      actor: gate.auth.actorLabel,
      studentId: body.studentId,
      sourceEntitlementId: body.sourceEntitlementId,
      newStreamId,
      newClassLevel,
      keepOriginal: false,
      reason: body.reason,
    });
    if (!result.ok) return noStore({ ok: false, error: result.error }, 400);
    return noStore({ ok: true, grantedBookId: result.grantedBookId, sourceBookId: result.sourceBookId });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The correction is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
