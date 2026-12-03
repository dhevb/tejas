import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { currentCycle } from "@/content/current-cycle";

export const metadata = createMetadata({
  title: "Schools — TEJAS Olympiad 2026–27",
  description:
    "Information for schools taking part in TEJAS Olympiad 2026–27: registration status, confirmation pages and exam-day instructions.",
  path: "/schools",
});

/**
 * Master List A2: "Schools" is an information page for participating schools.
 * The registration form itself stays reachable from the footer.
 */
export default function SchoolsPage() {
  return (
    <>
      <PageHero
        eyebrow="Schools"
        title="Information for participating schools"
        subtitle="Registration for TEJAS Olympiad 2026–27 closed on 1 December 2026, 1:00 PM IST. The examinations are held at your own school on 9, 10 and 11 December 2026."
      />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-tejas-ink">Registration status</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              New school and individual registrations are no longer accepted. Existing registrations remain valid for
              the December examinations.
            </p>
            <Link href="/schools/register" className="mt-4 inline-block text-sm font-semibold text-tejas-blue hover:underline">
              School registration page
            </Link>
          </article>

          <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-tejas-ink">Confirmation and payment proof</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              After submitting the school form, your confirmation page shows the registration reference and the amount
              payable to TEJAS. Pending payment proof is uploaded from that confirmation page.
            </p>
            <Link href="/faq" className="mt-4 inline-block text-sm font-semibold text-tejas-blue hover:underline">
              How school participation works
            </Link>
          </article>

          <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-tejas-ink">Exam-day instructions</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              Mathematics — 9 December 2026 · English — 10 December 2026 · Future Tech — 11 December 2026. Each exam
              lasts 60 minutes (OMR 10 + answering 50) and is conducted at your own school.
            </p>
            <Link href="/olympiads" className="mt-4 inline-block text-sm font-semibold text-tejas-blue hover:underline">
              Exam dates and subjects
            </Link>
          </article>
        </div>

        <p className="mt-8 text-sm text-tejas-muted">
          Questions from schools: write to{" "}
          <a className="font-semibold text-tejas-blue underline" href={`mailto:${currentCycle.olympiadEmail}`}>
            {currentCycle.olympiadEmail}
          </a>{" "}
          or see the <Link href="/contact" className="font-semibold text-tejas-blue underline">contact page</Link>.
        </p>
      </section>
    </>
  );
}
