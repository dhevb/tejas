import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";

export const metadata = createMetadata({
  title: "Results — TEJAS Olympiad 2026–27",
  description: "TEJAS Olympiad 2026–27 results will be declared on 12 January 2027.",
  path: "/results",
});

/** Master List O4: indexable results placeholder with the verified date only. */
export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Results"
        title="TEJAS Olympiad 2026–27 results"
        subtitle="Results will be declared on 12 January 2027."
      />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-base leading-relaxed text-tejas-muted">
          The examinations are held on 9, 10 and 11 December 2026 at participating schools. This page will carry the
          result information for TEJAS Olympiad 2026–27 after the declaration on 12 January 2027.
        </p>
        <p className="mt-4 text-base leading-relaxed text-tejas-muted">
          Students can keep practising in the{" "}
          <Link href="/learn" className="font-semibold text-tejas-blue underline">
            student portal
          </Link>{" "}
          and schools can review the{" "}
          <Link href="/olympiads" className="font-semibold text-tejas-blue underline">
            exam schedule
          </Link>
          .
        </p>
      </section>
    </>
  );
}
