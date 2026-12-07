import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { parseStaffPaymentsQuery } from "@/lib/portal/staff-payments";
import { PortalUnavailable, staffPaymentsQueue } from "@/lib/portal/store";
import { maskPaymentReference } from "@/lib/portal/stream-correction-reference";

export const runtime = "nodejs";

/**
 * Owner-only payment-operations queue (Phase B): reported-first work list with
 * status filters, search, oldest-first ordering, pagination, duplicate-UTR
 * flags and legacy-evidence detection. Reviewers never receive payment rows.
 */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const query = parseStaffPaymentsQuery(new URL(request.url).searchParams);
  try {
    const result = await staffPaymentsQueue(query);
    return noStore({
      ok: true,
      ...result,
      items: result.items.map((item) => ({
        ...item,
        transactionReference: item.transactionReference
          ? maskPaymentReference(item.transactionReference)
          : null,
      })),
    });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The payment queue is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
