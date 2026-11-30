import { createMetadata } from "@/config/seo";
import { RESULT_PAGE_SENTENCE } from "@/content/current-cycle";
import { PageHero } from "@/components/shared/PageHero";

export const metadata = createMetadata({
  title: "TEJAS Olympiad 2026–27 Results",
  description: "TEJAS Olympiad 2026–27 results will be declared on 12 January 2027.",
  path: "/results",
  ogImage: "/results/opengraph-image",
});

export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Results"
        title="TEJAS Olympiad 2026–27 results"
        subtitle="TEJAS Olympiad 2026–27 results will be declared on 12 January 2027."
      />
      <section className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-tejas-muted sm:px-6">
        <p>{RESULT_PAGE_SENTENCE}.</p>
        <p className="mt-4">
          When results are published, this page will explain how to look up a result. Until then, keep the registration
          reference issued by the school.
        </p>
      </section>
    </>
  );
}
