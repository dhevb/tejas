import { createMetadata } from "@/config/seo";
import { currentCycle } from "@/content/current-cycle";
import { PageHero } from "@/components/shared/PageHero";

export const metadata = createMetadata({
  title: "Terms of Use (Draft)",
  description: "Draft terms of use for the TEJAS Olympiad website and student portal.",
  path: "/terms",
});

/** Master List A13: draft page adapted from the unmerged PR #80 text. */
export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of Use" subtitle="Draft — under review" />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-tejas-ink sm:px-6">
        <p className="rounded-xl border border-tejas-gold/40 bg-tejas-gold/10 px-4 py-3 font-semibold">
          Draft — under review.
        </p>
        <p className="text-tejas-muted">
          This website is operated for TEJAS Olympiad by the Department of Holistic Education (DHE), Vidya Bharti
          Institute of Training &amp; Research Trust ({currentCycle.address}). Contact {currentCycle.olympiadEmail}.
        </p>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Using the site</h2>
          <p className="mt-2 text-tejas-muted">
            Schools and parents may use the published registration forms and the student portal for the stated Olympiad
            and e-book purposes. Do not attempt to disrupt the service, submit false payment proofs, or reuse another
            person&apos;s UTR.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Fees and accounts</h2>
          <p className="mt-2 text-tejas-muted">
            Pay only into the bank account shown for that purpose (school registration or e-book). Submitting a form or
            a UTR does not by itself confirm that money has been received until verification succeeds.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Content</h2>
          <p className="mt-2 text-tejas-muted">
            Syllabus, brochure and portal materials are for TEJAS Olympiad participants. Paid e-books and mock tests are
            for entitled accounts only.
          </p>
        </section>
      </article>
    </>
  );
}
