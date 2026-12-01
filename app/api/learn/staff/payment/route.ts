import { noStore } from "@/lib/registration/http";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { reviewPayment } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    bookId?: string;
    decision?: "verified" | "rejected";
    note?: string;
    role?: unknown;
  } | null;
  if (!body?.studentId || !body.bookId || (body.decision !== "verified" && body.decision !== "rejected")) {
    return noStore({ ok: false, error: "The payment review could not be read." }, 400);
  }
  const result = await reviewPayment({
    actor: gate.auth.actorLabel,
    studentId: body.studentId,
    bookId: body.bookId,
    decision: body.decision,
    note: body.note ?? "",
  });
  return noStore(result, result.ok ? 200 : 400);
}
