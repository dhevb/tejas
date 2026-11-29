import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { createMetadata } from "@/config/seo";
import { officialSyllabi } from "@/content/syllabus/official-2026-27";

export const metadata = createMetadata({
  title: "TEJAS Olympiad Syllabus 2026–27 — Class-wise, All Subjects",
  description: "Official English, Mathematics and Future Tech syllabus for TEJAS Olympiad 2026–27.",
  path: "/syllabus",
});

export default function SyllabusIndexPage() {
  return (
    <div>
      <PageHero
        title="Syllabus · पाठ्यक्रम 2026–27"
        subtitle="Choose a subject, then your class. English (Classes 3–10), Mathematics (Classes 3–10), Future Tech (Classes 6–10). Content is taken only from the Owner-approved syllabus documents. आधिकारिक पाठ्यक्रम — केवल स्वीकृत दस्तावेज़।"
      />
      <section className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <p lang="hi" className="text-sm text-tejas-muted">
          यह स्कूल ओलंपियाड परीक्षा का पाठ्यक्रम है। ई-बुक खरीद (/learn) अलग प्रक्रिया है।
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
              <p lang="hi" className="mt-1 text-sm text-tejas-muted">{item.titleHi}</p>
              <p className="mt-3 text-sm text-tejas-ink">{item.classRange}</p>
              <p className="mt-4 text-sm font-semibold text-tejas-blue">Open class-wise syllabus →</p>
            </Link>
          ))}
        </div>
        <p className="text-sm text-tejas-muted">
          School Olympiad registration:{" "}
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
    </div>
  );
}
