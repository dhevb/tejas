import { serverKeyValue, supabaseOrigin } from "@/lib/registration/durable";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { classifyCredentialAcceptance, verifiedPreviewRestUrl } from "@/lib/portal/preview-credential-acceptance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function previewBranchDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "phase65-enforce-move-only";
}

function text(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
  });
}

/**
 * Temporary Preview-only check. One GET of the Preview PostgREST root.
 * The response body is cancelled and never read. Remove after the Owner records the status.
 */
export async function GET(request: Request) {
  if (!previewBranchDeployment()) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;

  const target = verifiedPreviewRestUrl(supabaseOrigin());
  const key = serverKeyValue();
  if (!target || !key) return text("inconclusive");

  const headers = new Headers();
  headers.set("apikey", key);
  headers.set("authorization", `Bearer ${key}`);
  headers.set("accept", "application/json");
  try {
    const response = await fetch(target, {
      method: "GET",
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    const status = response.status;
    await response.body?.cancel();
    return text(classifyCredentialAcceptance(status));
  } catch {
    return text("inconclusive");
  }
}
