import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { classifyPreviewSupabaseUrl } from "@/lib/portal/preview-url-ref";

export const runtime = "nodejs";

function previewBranchDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "phase65-enforce-move-only";
}

/**
 * Temporary Preview-only check. It reads SUPABASE_URL and returns one classification.
 * Remove this route after the Owner records the result.
 */
export async function GET(request: Request) {
  if (!previewBranchDeployment()) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  const classification = classifyPreviewSupabaseUrl(process.env.SUPABASE_URL);
  return new Response(classification, {
    status: 200,
    headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
  });
}
