import Link from "next/link";
import { REGISTRATION_CLOSED_MESSAGE } from "@/lib/registration/registration-window";

export function RegistrationClosedNotice({
  channel,
}: {
  channel: "school" | "individual";
}) {
  return (
    <div className="rounded-3xl border border-tejas-border bg-white p-6 shadow-tejas sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-tejas-saffron">TEJAS Olympiad 2026–27</p>
      <h2 className="mt-3 text-2xl font-bold text-tejas-ink sm:text-3xl">{REGISTRATION_CLOSED_MESSAGE}</h2>
      <p className="mt-3 text-sm leading-relaxed text-tejas-muted">
        New {channel === "school" ? "school" : "individual"} registrations are no longer accepted. Existing registrations and
        student accounts are unchanged. E-book and mock-test access continue from the student portal.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/learn"
          className="inline-flex items-center justify-center rounded-xl bg-tejas-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-tejas-blue/90"
        >
          Open student portal
        </Link>
        <Link
          href="/prepare/ebook"
          className="inline-flex items-center justify-center rounded-xl border border-tejas-border bg-white px-4 py-2.5 text-sm font-semibold text-tejas-ink hover:bg-tejas-ivory"
        >
          E-book and mock tests
        </Link>
      </div>
    </div>
  );
}
