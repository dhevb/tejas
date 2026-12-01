import { noStore } from "@/lib/registration/http";
import {
  isOlympiadRegistrationOpen,
  REGISTRATION_CLOSED_MESSAGE,
  REGISTRATION_CUTOFF_AT_ISO,
} from "@/lib/registration/registration-window";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const open = isOlympiadRegistrationOpen();
  return noStore({
    open,
    message: open ? "Registration remains open." : REGISTRATION_CLOSED_MESSAGE,
    cutoffAt: REGISTRATION_CUTOFF_AT_ISO,
    checkedAt: new Date().toISOString(),
  });
}
