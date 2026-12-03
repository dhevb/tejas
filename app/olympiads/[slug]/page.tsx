import { notFound } from "next/navigation";
import { createMetadata, siteConfig } from "@/config/seo";
import { getOlympiadContent, getAllOlympiadSlugs } from "@/content/olympiads";
import { OlympiadPortal } from "@/components/olympiads/OlympiadPortal";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, courseJsonLd, faqJsonLd, olympiadEventJsonLd } from "@/lib/seo/json-ld";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllOlympiadSlugs().map((slug) => ({ slug }));
}

// Master List H6: hand-written metadata per active subject (no truncation).
const subjectMeta: Record<string, { title: string; description: string; startDate: string; classes: string }> = {
  mathematics: {
    title: "TEJAS Maths Olympiad 2026–27 — Class 3–10, Exam 9 Dec",
    description:
      "TEJAS Mathematics Olympiad 2026–27 for Classes 3–10: exam 9 December 2026, 60 minutes, offline at your school. E-book + 5 mock tests ₹49 in the student portal.",
    startDate: "2026-12-09",
    classes: "Classes 3–10",
  },
  english: {
    title: "TEJAS English Olympiad 2026–27 — Class 3–10, Exam 10 Dec",
    description:
      "TEJAS English Olympiad 2026–27 for Classes 3–10: exam 10 December 2026, 60 minutes, offline at your school. E-book + 5 mock tests ₹49 in the student portal.",
    startDate: "2026-12-10",
    classes: "Classes 3–10",
  },
  technology: {
    title: "TEJAS Future Tech Olympiad 2026–27 — Class 6–10, Exam 11 Dec",
    description:
      "TEJAS Future Tech Olympiad 2026–27 for Classes 6–10: exam 11 December 2026, 60 minutes, offline at your school. E-book + 5 mock tests ₹49 in the student portal.",
    startDate: "2026-12-11",
    classes: "Classes 6–10",
  },
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const olympiad = getOlympiadContent(slug);
  if (!olympiad) return {};
  const meta = subjectMeta[slug];
  if (meta) {
    return createMetadata({ title: meta.title, description: meta.description, path: `/olympiads/${slug}` });
  }
  return createMetadata({
    title: `${olympiad.name.en} Olympiad`,
    description: olympiad.description.en,
    path: `/olympiads/${slug}`,
  });
}

export default async function OlympiadDetailPage({ params }: Props) {
  const { slug } = await params;
  const olympiad = getOlympiadContent(slug);
  if (!olympiad) notFound();

  const url = `${siteConfig.url}/olympiads/${slug}`;
  const faqItems = olympiad.faqs.map((f) => ({ question: f.question.en, answer: f.answer.en }));
  const meta = subjectMeta[slug];
  const isActive = olympiad.status === "active";

  return (
    <>
      <JsonLd
        data={[
          // Master List H8/G3: active streams keep Course and gain an Event;
          // coming-soon subjects get neither (those routes redirect away).
          ...(isActive
            ? [courseJsonLd({ name: `${olympiad.name.en} Olympiad`, description: olympiad.description.en, url })]
            : []),
          ...(isActive && meta
            ? [
                olympiadEventJsonLd({
                  name: `TEJAS ${olympiad.name.en} Olympiad 2026–27`,
                  startDate: meta.startDate,
                  classes: meta.classes,
                  url,
                }),
              ]
            : []),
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
