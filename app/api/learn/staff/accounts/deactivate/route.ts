import { supabaseRest } from "@/lib/portal/supabase-rest";
import { noStore } from "@/lib/registration/http";
import { setStaffAccountActive } from "@/lib/registration/staff-directory";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";

export const runtime = "nodejs";

/** Write the deactivation audit event. Returns false on any failure (HTTP or network). */
async function writeDeactivationAudit(actor: string, id: string): Promise<boolean> {
  try {
    const result = await supabaseRest("/rest/v1/tejas_learn_audit", {
      method: "POST",
      headers: { "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify({
        actor,
        action_name: "deactivate-staff",
        reason: "An authorised owner deactivated a learn staff account.",
        after_state: { id, active: false },
      }),
    });
    return result.status === 200 || result.status === 201;
  } catch {
    return false;
  }
}

/**
 * Owner-only staff account deactivation.
 * Shares the standard mutation gate (same-origin → Owner session → rate limit),
 * so Reviewer and unauthenticated callers are denied before any directory access.
 * Deactivation only: this route can never reactivate, delete, or edit an account.
 * The one internal exception is failure compensation — if the audit event cannot be
 * recorded after a change, the route undoes its own just-applied change in the same
 * request so a deactivation is never reported as successful without its audit trail.
 */
export async function POST(request: Request) {
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (!id) {
    return noStore({ ok: false, error: "Enter a valid staff account ID." }, 400);
  }
  const result = await setStaffAccountActive(id, false);
  if (!result.ok) {
    const status = result.notFound ? 404 : result.unavailable ? 503 : 400;
    return noStore({ ok: false, error: result.error }, status);
  }
  if (!result.changed) {
    return noStore({ ok: true, id: result.id, active: false, changed: false });
  }
  const audited = await writeDeactivationAudit(gate.auth.actorLabel, result.id);
  if (!audited) {
    console.error("staff account deactivation audit failed; rolling back the change");
    const rollback = await setStaffAccountActive(id, true);
    if (rollback.ok) {
      return noStore(
        {
          ok: false,
          error: "The deactivation could not be recorded safely, so it was not applied. The account is unchanged; please try again.",
          auditRecorded: false,
          deactivated: false,
        },
        503,
      );
    }
    console.error("staff account deactivation audit failed and rollback did not complete");
    return noStore(
      {
        ok: false,
        error:
          "The account was deactivated but its audit record could not be written, and automatic rollback did not complete. Manual reconciliation is required before relying on this account's state.",
        auditRecorded: false,
        deactivated: true,
        partialFailure: true,
      },
      503,
    );
  }
  console.info("staff account deactivated");
  return noStore({ ok: true, id: result.id, active: false, changed: true });
}
