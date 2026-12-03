import Link from "next/link";
import { createMetadata, siteConfig } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { officialSyllabi } from "@/content/syllabus/official-2026-27";

// Master List I1: syllabus pages use createMetadata like the rest of the site.
export const metadata = createMetadata({
  title: "TEJAS Olympiad Syllabus 2026–27 — Class-wise, All Subjects",
  description:
    "Official class-wise syllabus for TEJAS Olympiad 2026–27: English and Mathematics (Classes 3–10) and Future Tech (Classes 6–10), with free PDF downloads.",
  path: "/syllabus",
});

export default function SyllabusIndexPage() {
  return (
    <main>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: siteConfig.url },
          { name: "Syllabus", url: `${siteConfig.url}/syllabus` },
        ])}
      />
      <PageHero
        title="TEJAS Olympiad Syllabus 2026–27"
        subtitle="Choose a subject, then your class. English (Classes 3–10), Mathematics (Classes 3–10), Future Tech (Classes 6–10). Official PDF syllabus downloads are available on each subject page."
      />
      <section className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <p className="text-sm text-tejas-muted">
          This is the school Olympiad examination syllabus. E-book purchase (/learn) is a separate process.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {officialSyllabi.map((item) => (
            <Link
              key={item.id}
              href={`/syllabus/${item.id}`}
              className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas transition hover:border-tejas-blue"
            >
              <h2 className="text-lg font-semibold text-tejas-ink">
                {item.id === "english"
                  ? "English — Classes 3–10"
                  : item.id === "mathematics"
                    ? "Mathematics — Classes 3–10"
                    : "Future Tech — Classes 6–10"}
              </h2>
              <p className="mt-3 text-sm text-tejas-ink">{item.classRange}</p>
              <p className="mt-4 text-sm font-semibold text-tejas-blue">Open class-wise syllabus →</p>
            </Link>
          ))}
        </div>
        <p className="text-sm text-tejas-muted">
          See also the{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/olympiads">
            Olympiad subject pages
          </Link>{" "}
          and the{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/learn">
            e-books and mock tests
          </Link>{" "}
          in the student portal. School Olympiad registration:{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/schools/register">
            /schools/register
          </Link>
          . Individual e-book purchase:{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/learn/register">
            /learn/register
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
