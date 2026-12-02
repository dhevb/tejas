import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { PortalUnavailable, staffUnpaidPaymentsCsv } from "@/lib/portal/store";

export const runtime = "nodejs";

/** Owner-only CSV of unpaid e-book entitlements (Phase B). Never public. */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  try {
    const csv = await staffUnpaidPaymentsCsv();
    return new Response(csv, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tejas-unpaid-ebooks.csv"',
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The export is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
