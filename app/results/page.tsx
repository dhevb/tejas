import { createMetadata } from "@/config/seo";
import { RESULT_PAGE_SENTENCE } from "@/content/current-cycle";
import { PageHero } from "@/components/shared/PageHero";
import { ResultsLookupMock } from "@/components/results/ResultsLookupMock";

export const metadata = createMetadata({
  title: "TEJAS Olympiad 2026–27 Results",
  description: "TEJAS Olympiad 2026–27 results will be declared on 12 January 2027.",
  path: "/results",
});

export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Results"
        title="TEJAS Olympiad 2026–27 results"
        subtitle="TEJAS Olympiad 2026–27 results will be declared on 12 January 2027."
      />
      <section className="mx-auto max-w-3xl space-y-8 px-4 py-12 text-sm leading-relaxed text-tejas-muted sm:px-6">
        <div>
          <p className="text-base font-semibold text-tejas-ink">{RESULT_PAGE_SENTENCE}.</p>
          <p className="mt-3">
            No results are available yet. Please do not rely on any message, link or social media post that claims to
            show TEJAS results before 12 January 2027.
          </p>
        </div>

        <ResultsLookupMock />

        <div>
          <h2 className="text-lg font-bold text-tejas-blue">What to do until then</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Keep the registration reference issued by your school safe.</li>
            <li>Check this page on or after 12 January 2027. Result lookup and certificate verification will open here.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
