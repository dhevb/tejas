import { createMetadata } from "@/config/seo";
import { currentCycle } from "@/content/current-cycle";
import { PageHero } from "@/components/shared/PageHero";

export const metadata = createMetadata({
  title: "Refund Policy (Draft)",
  description: "Draft refund policy for TEJAS Olympiad registration and e-book fees.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Refund Policy" subtitle="Draft — under review" />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-tejas-ink sm:px-6">
        <p className="rounded-xl border border-tejas-gold/40 bg-tejas-gold/10 px-4 py-3 font-semibold">
          Draft — under review. Refund rules are not final until the owner confirms D8.
        </p>
        <p className="text-tejas-muted">
          TEJAS Olympiad is organised by the Department of Holistic Education (DHE). For refund questions email{" "}
          {currentCycle.olympiadEmail} with the registration reference or student account email and the bank UTR.
        </p>
        <p className="text-tejas-muted">
          TODO(owner): confirm D8 refund rule and time window. Until then, contact the organiser before assuming a
          refund is available.
        </p>
        <p className="text-tejas-muted">
          If you paid into the wrong account, email {currentCycle.olympiadEmail} with your UTR so staff can advise.
        </p>
      </article>
    </>
  );
}
