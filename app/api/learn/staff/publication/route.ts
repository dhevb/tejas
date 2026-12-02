import { noStore } from "@/lib/registration/http";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { setPublication } from "@/lib/portal/store";
import type { PublicationStatus } from "@/lib/portal/model";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  const body = (await request.json().catch(() => null)) as {
    kind?: "book" | "test";
    id?: string;
    status?: PublicationStatus;
    reason?: string;
    role?: unknown;
  } | null;
  if (!body || (body.kind !== "book" && body.kind !== "test") || !body.id || (body.status !== "published" && body.status !== "awaiting_approval")) {
    return noStore({ ok: false, error: "The publication request could not be read." }, 400);
  }
  const result = await setPublication({
    actor: gate.auth.actorLabel,
    kind: body.kind,
    id: body.id,
    status: body.status,
    reason: body.reason ?? "",
  });
  return noStore(result, result.ok ? 200 : 400);
}
