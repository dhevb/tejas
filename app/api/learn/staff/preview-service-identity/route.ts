import { serverKeyValue } from "@/lib/registration/durable";
import { noStore } from "@/lib/registration/http";
import { learnStaffEnvironment } from "@/lib/registration/learn-staff-auth";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { previewServiceIdentity } from "@/lib/portal/preview-service-identity";

export const runtime = "nodejs";

/**
 * Temporary Preview-only Owner check. Returns the service-key ref and role
 * claims, then this route is removed. It does not call the database.
 */
export async function GET(request: Request) {
  if (learnStaffEnvironment() !== "preview") {
    return noStore({ ok: false, result: "unavailable" }, 404);
  }
  const branch = (process.env.VERCEL_GIT_COMMIT_REF ?? "").trim();
  if (branch !== "phase65-enforce-move-only") {
    return noStore({ ok: false, result: "unavailable" }, 404);
  }
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;

  const key = serverKeyValue();
  const report = previewServiceIdentity(key);
  if (key && JSON.stringify(report).includes(key)) {
    return noStore({ ok: false, result: "unavailable" }, 500);
  }
  return noStore(report);
}
