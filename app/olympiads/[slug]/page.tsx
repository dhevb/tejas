import { notFound, permanentRedirect } from "next/navigation";
import { createMetadata, siteConfig } from "@/config/seo";
import { getOlympiadContent, getActiveOlympiads } from "@/content/olympiads";
import { OlympiadPortal } from "@/components/olympiads/OlympiadPortal";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, courseJsonLd, faqJsonLd } from "@/lib/seo/json-ld";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Only the three active 2026–27 streams are pre-rendered. Other slugs redirect (see next.config.ts). */
export async function generateStaticParams() {
  return getActiveOlympiads().map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const olympiad = getOlympiadContent(slug);
  if (!olympiad || olympiad.status !== "active") return {};
  return createMetadata({
    title: `${olympiad.name.en} Olympiad`,
    description: `${olympiad.tagline.en} ${olympiad.description.en.slice(0, 120)}…`,
    path: `/olympiads/${slug}`,
  });
}

export default async function OlympiadDetailPage({ params }: Props) {
  const { slug } = await params;
  const olympiad = getOlympiadContent(slug);
  if (!olympiad) notFound();
  // Coming-soon subjects are not part of TEJAS Olympiad 2026–27: no page, no Course structured data.
  if (olympiad.status !== "active") permanentRedirect("/olympiads");

  const url = `${siteConfig.url}/olympiads/${slug}`;
  const faqItems = olympiad.faqs.map((f) => ({ question: f.question.en, answer: f.answer.en }));

  return (
    <>
      <JsonLd
        data={[
          courseJsonLd({ name: `${olympiad.name.en} Olympiad`, description: olympiad.description.en, url }),
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "Olympiads", url: `${siteConfig.url}/olympiads` },
            { name: `${olympiad.name.en} Olympiad`, url },
          ]),
          faqJsonLd(faqItems),
        ]}
      />
      <OlympiadPortal olympiad={olympiad} />
    </>
  );
}
