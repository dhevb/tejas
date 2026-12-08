import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { RESULT_PAGE_SENTENCE } from "@/content/current-cycle";

export const metadata = createMetadata({
  title: "Results — TEJAS Olympiad 2026–27",
  description: "TEJAS Olympiad 2026–27 results have not been published. Results to be declared on 12 January 2027.",
  path: "/results",
});

export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Results"
        title="TEJAS Olympiad 2026–27 results"
        subtitle={RESULT_PAGE_SENTENCE}
      />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-base leading-relaxed text-tejas-muted">
          Results for this cycle have not been published. No scores, ranks, or awards are shown here.
        </p>
        <p className="mt-4 text-base leading-relaxed text-tejas-muted">
          The examination is offline at the participating school. Mathematics is on 9 December 2026, English on 10 December 2026, and Future Tech on 11 December 2026.
        </p>
        <p className="mt-4 text-base leading-relaxed text-tejas-muted">
          <Link href="/olympiads" className="font-semibold text-tejas-blue underline">
            Olympiad pages
          </Link>
          {" "}
          list the subjects and dates. The{" "}
          <Link href="/learn" className="font-semibold text-tejas-blue underline">
            student portal
          </Link>
          {" "}
          is separate from this results page.
        </p>
      </section>
    </>
  );
}
