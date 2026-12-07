import { PageHero } from "@/components/shared/PageHero";
import { SamplePapersExplorer } from "@/components/sample-papers/SamplePapersExplorer";
import { createMetadata } from "@/config/seo";
import { brand } from "@/design-system/tokens";

const title = "Free Olympiad Sample Papers for Classes 3–10";
const description =
  "Download free TEJAS Olympiad sample papers for English, Mathematics and Future Tech. Choose your class or class group and access PDF practice papers.";

export const metadata = createMetadata({
  title,
  description,
  path: "/sample-papers",
});

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: title,
  description,
  url: `${brand.url}/sample-papers`,
  inLanguage: "en",
  isPartOf: {
    "@type": "WebSite",
    name: "TEJAS Olympiad",
    url: brand.url,
  },
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: brand.url },
      { "@type": "ListItem", position: 2, name: "Free Sample Papers", item: `${brand.url}/sample-papers` },
    ],
  },
};

export default function SamplePapersPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <PageHero
        eyebrow="100% Free · No registration"
        title="Free Sample Papers"
        subtitle="Explore free TEJAS Olympiad sample papers and prepare with confidence. Select your subject and class to download your sample paper."
        primaryCta={{ label: "Explore Sample Papers", href: "#papers" }}
        secondaryCta={{ label: "View Olympiads", href: "/olympiads" }}
      />
      <section className="bg-tejas-ivory py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 grid gap-4 sm:grid-cols-3">
            {[
              ["Free", "These sample papers have no download charge."],
              ["No registration", "A student account is not required for these PDFs."],
              ["18 PDFs", "Eight English, eight Mathematics, and two Future Tech papers."],
            ].map(([label, text]) => (
              <p key={label} className="rounded-2xl bg-white p-4 text-sm leading-relaxed text-tejas-muted ring-1 ring-tejas-border">
                <span className="block font-semibold text-tejas-ink">{label}</span>
                {text}
              </p>
            ))}
          </div>
          <SamplePapersExplorer />
        </div>
      </section>
    </>
  );
}
