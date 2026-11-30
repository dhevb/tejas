import { notFound } from "next/navigation";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import {
  MedalCertificate,
  MeritCertificate,
  ParticipationCertificate,
} from "@/components/results/CertificateTemplates";
import { getDemoRecord, isDesignPreviewEnabled } from "@/lib/results/demo";

export const dynamic = "force-dynamic";

export const metadata = {
  ...createMetadata({
    title: "Certificate specimens (design preview)",
    description: "Internal design preview of certificate layouts.",
    noIndex: true,
  }),
  robots: { index: false, follow: false },
};

/**
 * Internal design review page. 404 unless NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW=1, so it is not exposed
 * on production. Uses synthetic records only.
 */
export default function CertificateSpecimensPage() {
  if (!isDesignPreviewEnabled()) notFound();
  const part = getDemoRecord("DEMO-PART")!;
  const merit = getDemoRecord("DEMO-MRIT")!;
  const medal = getDemoRecord("DEMO-GOLD")!;
  return (
    <>
      <PageHero
        eyebrow="Design preview"
        title="Certificate specimens"
        subtitle="Synthetic layouts only. Not issued certificates."
      />
      <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6">
        <ParticipationCertificate record={part} verificationCode="DEMO-PART" />
        <MeritCertificate record={merit} verificationCode="DEMO-MRIT" />
        <MedalCertificate record={medal} verificationCode="DEMO-GOLD" />
      </section>
    </>
  );
}
