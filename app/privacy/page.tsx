import { createMetadata } from "@/config/seo";
import { currentCycle } from "@/content/current-cycle";
import { PageHero } from "@/components/shared/PageHero";

export const metadata = createMetadata({
  title: "Privacy Policy (Draft)",
  description: "Draft privacy policy for TEJAS Olympiad — how DHE handles registration and portal data.",
  path: "/privacy",
});

/**
 * Master List A13: draft page adapted from the unmerged PR #80 text, with the
 * visible TODO markers replaced by an explicit "under review" note. Retention
 * periods and other policy specifics are Owner decisions and are not stated
 * here until confirmed.
 */
export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" subtitle="Draft — under review" />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-tejas-ink sm:px-6">
        <p className="rounded-xl border border-tejas-gold/40 bg-tejas-gold/10 px-4 py-3 font-semibold">
          Draft — under review. This page is not legal advice and does not claim compliance with any law.
        </p>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Who runs TEJAS Olympiad</h2>
          <p className="mt-2 text-tejas-muted">
            TEJAS Olympiad is organised by the Department of Holistic Education (DHE), Vidya Bharti Institute of Training
            &amp; Research Trust. Address: {currentCycle.address}. Contact: {currentCycle.olympiadEmail},{" "}
            {currentCycle.phones[0].display}.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">What we collect</h2>
          <p className="mt-2 text-tejas-muted">
            School and individual registration forms may collect student name, class, date of birth, parent mobile and
            email, school details, PAN of the school or authorised staff, payment screenshots and UTR numbers. The student
            portal may collect account email, password (stored hashed), class, selected streams and payment proof for the
            e-book fee.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Why we collect it</h2>
          <p className="mt-2 text-tejas-muted">
            We use this information to register students for TEJAS Olympiad examinations, verify fees, deliver entitled
            e-books and mock tests, contact schools and parents about the programme, and keep audit records of payments.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Where it is stored and who can see it</h2>
          <p className="mt-2 text-tejas-muted">
            Data is stored with our hosting and database providers (Vercel and Supabase). Owner and authorised staff can
            review registrations and payment proofs. We do not sell personal data.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Cookies and analytics</h2>
          <p className="mt-2 text-tejas-muted">
            If Google Analytics is configured, the site may use analytics cookies after the page loads to understand
            aggregate traffic. No registration form values are intended for analytics events.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">Retention and your requests</h2>
          <p className="mt-2 text-tejas-muted">
            The retention period for registration and payment records is under review and will be published on this page
            when confirmed. Parents or schools may email {currentCycle.olympiadEmail} to ask for access, correction or
            deletion of personal data held for TEJAS Olympiad.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-tejas-blue">India&apos;s DPDP Act, 2023</h2>
          <p className="mt-2 text-tejas-muted">
            India&apos;s Digital Personal Data Protection Act, 2023 sets rules for personal data. This draft describes our
            practices in plain language; it does not claim compliance.
          </p>
        </section>
      </article>
    </>
  );
}
