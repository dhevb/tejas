import { notFound } from "next/navigation";
import { createMetadata, siteConfig } from "@/config/seo";
import { getOlympiadContent, getAllOlympiadSlugs } from "@/content/olympiads";
import { EXAM_DATE_BY_STREAM, type ExamStreamSlug } from "@/content/current-cycle";
import { OlympiadPortal } from "@/components/olympiads/OlympiadPortal";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatDisplayDate } from "@/lib/format-date";
import { breadcrumbJsonLd, faqJsonLd, olympiadEventJsonLd, webPageJsonLd } from "@/lib/seo/json-ld";

interface Props {
  params: Promise<{ slug: string }>;
}

function examDateFor(slug: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(EXAM_DATE_BY_STREAM, slug)
    ? EXAM_DATE_BY_STREAM[slug as ExamStreamSlug]
    : undefined;
}

export async function generateStaticParams() {
  return getAllOlympiadSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const olympiad = getOlympiadContent(slug);
  if (!olympiad) return {};
  const examDate = examDateFor(slug);
  if (examDate && olympiad.status === "active") {
    return createMetadata({
      title: `${olympiad.name.en} Olympiad 2026–27: ${olympiad.grades.en}, Exam ${formatDisplayDate(examDate)}`,
      titleAbsolute: true,
      description: `${olympiad.tagline.en}. Exam on ${formatDisplayDate(examDate)} (offline, at participating schools). School registration, official syllabus and e-book for ${olympiad.grades.en}.`,
      path: `/olympiads/${slug}`,
      ogImage: "/olympiads/opengraph-image",
    });
  }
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

  const url = `${siteConfig.url}/olympiads/${slug}`;
  const faqItems = olympiad.faqs.map((f) => ({ question: f.question.en, answer: f.answer.en }));
  const examDate = olympiad.status === "active" ? examDateFor(slug) : undefined;
  const pageName = `${olympiad.name.en} Olympiad 2026–27`;

  return (
    <>
      <JsonLd
        data={[
          ...(examDate
            ? [
                olympiadEventJsonLd({
                  name: olympiad.name.en,
                  description: olympiad.description.en,
                  url,
                  examDate,
                  grades: olympiad.grades.en,
                }),
              ]
            : []),
          webPageJsonLd({ name: pageName, description: olympiad.description.en, path: `/olympiads/${slug}` }),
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
