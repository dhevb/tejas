import { supabaseRest } from "@/lib/portal/supabase-rest";
import { noStore } from "@/lib/registration/http";
import { setStaffAccountActive } from "@/lib/registration/staff-directory";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";

export const runtime = "nodejs";

/**
 * Owner-only staff account deactivation.
 * Shares the standard mutation gate (same-origin → Owner session → rate limit),
 * so Reviewer and unauthenticated callers are denied before any directory access.
 * Deactivation only: this route can never reactivate, delete, or edit an account.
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
  if (result.changed) {
    try {
      await supabaseRest("/rest/v1/tejas_learn_audit", {
        method: "POST",
        headers: { "content-type": "application/json", prefer: "return=minimal" },
        body: JSON.stringify({
          actor: gate.auth.actorLabel,
          action_name: "deactivate-staff",
          reason: "An authorised owner deactivated a learn staff account.",
          after_state: { id: result.id, active: false },
        }),
      });
    } catch {
      console.error("staff account deactivation audit could not be written");
    }
    console.info("staff account deactivated");
  }
  return noStore({ ok: true, id: result.id, active: false, changed: result.changed });
}
