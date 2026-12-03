import { createMetadata } from "@/config/seo";
import { currentCycle } from "@/content/current-cycle";
import { PageHero } from "@/components/shared/PageHero";

export const metadata = createMetadata({
  title: "Refund Policy (Draft)",
  description: "Draft refund policy for TEJAS Olympiad registration and e-book fees.",
  path: "/refund-policy",
});

/**
 * Master List A13: draft page adapted from the unmerged PR #80 text. Refund
 * rules are an Owner decision — none are stated here until confirmed.
 */
export default function RefundPolicyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Refund Policy" subtitle="Draft — under review" />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-tejas-ink sm:px-6">
        <p className="rounded-xl border border-tejas-gold/40 bg-tejas-gold/10 px-4 py-3 font-semibold">
          Draft — under review. The refund rules for TEJAS Olympiad fees are being finalised and will be published on
          this page when confirmed.
        </p>
        <p className="text-tejas-muted">
          TEJAS Olympiad is organised by the Department of Holistic Education (DHE). For refund questions email{" "}
          {currentCycle.olympiadEmail} with the registration reference or student account email and the bank UTR.
        </p>
        <p className="text-tejas-muted">
          Until the confirmed rules are published here, please do not assume that a refund is available for a
          completed registration or e-book payment. If you paid into the wrong account, email{" "}
          {currentCycle.olympiadEmail} with your UTR so staff can advise.
        </p>
      </article>
    </>
  );
}
