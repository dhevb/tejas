import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { VerifyPanel } from "@/components/results/VerifyPanel";
import { CertificateForRecord } from "@/components/results/CertificateTemplates";
import { resolveVerification } from "@/lib/results/demo";

// Per-request: the (static) preview flag is read at request time. No database or network access.
export const dynamic = "force-dynamic";

export const metadata = {
  ...createMetadata({
    title: "Verify a TEJAS certificate",
    description: "Certificate verification opens when TEJAS Olympiad 2026–27 results are published.",
    noIndex: true,
  }),
  robots: { index: false, follow: false },
};

export default async function VerifyPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  // Static resolution only. Never queries a database or any API; never echoes the raw URL segment.
  const outcome = resolveVerification(code);

  return (
    <>
      <PageHero
        eyebrow="Certificate verification"
        title="Verify a TEJAS certificate"
        subtitle="Design preview. Verification opens when results are published on 12 January 2027."
      />
      <section className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
        <VerifyPanel outcome={outcome} />
        {outcome.state === "demo" && (
          <CertificateForRecord record={outcome.record} verificationCode={outcome.code} />
        )}
      </section>
    </>
  );
}
