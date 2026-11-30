import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { officialSyllabi } from "@/content/syllabus/official-2026-27";
import { syllabusClassLinks } from "@/content/syllabus/class-links";

export const metadata = createMetadata({
  title: "TEJAS Olympiad Syllabus 2026–27 — Class-wise, All Subjects",
  description: "Official English, Mathematics and Future Tech syllabus for TEJAS Olympiad 2026–27.",
  path: "/syllabus",
});

const subjectTitles: Record<string, string> = {
  english: "English — Classes 3–10",
  mathematics: "Mathematics — Classes 3–10",
  technology: "Future Tech — Classes 6–10",
};

export default function SyllabusIndexPage() {
  return (
    <main>
      <section className="bg-tejas-blue py-8 text-white md:py-10 print:hidden">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Syllabus · पाठ्यक्रम 2026–27</h1>
          <p className="mt-2 max-w-3xl text-base text-white/85">
            Choose a subject, then your class. Content comes only from the Owner-approved syllabus documents.
          </p>
          <p lang="hi" className="mt-1 max-w-3xl font-hindi text-white/80">
            विषय चुनें, फिर अपनी कक्षा। आधिकारिक पाठ्यक्रम — केवल स्वीकृत दस्तावेज़।
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <p lang="hi" className="font-hindi text-tejas-muted">
          यह स्कूल ओलंपियाड परीक्षा का पाठ्यक्रम है। ई-बुक खरीद की प्रक्रिया अलग है।
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {officialSyllabi.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas"
            >
              <h2 className="text-lg font-semibold text-tejas-ink">
                <Link href={`/syllabus/${item.id}`} className="hover:text-tejas-blue">
                  {subjectTitles[item.id] ?? item.title}
                </Link>
              </h2>
              <p lang="hi" className="mt-1 font-hindi text-tejas-muted">{item.titleHi}</p>
              <p className="mt-3 text-sm font-semibold text-tejas-ink">Choose your class</p>
              <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${subjectTitles[item.id] ?? item.title} classes`}>
                {syllabusClassLinks(item).map((cls) => (
                  <li key={`${cls.label}-${cls.href}`}>
                    <Link
                      href={cls.href}
                      aria-label={`Class ${cls.label} syllabus`}
                      className="inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-tejas-border px-3 text-base font-semibold text-tejas-blue transition hover:border-tejas-blue hover:bg-tejas-blue hover:text-white"
                    >
                      {cls.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/syllabus/${item.id}`}
                className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-tejas-blue hover:underline"
              >
                Open full syllabus →
              </Link>
            </article>
          ))}
        </div>
        <p className="text-base text-tejas-muted">
          Is your school joining the Olympiad?{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/schools/register">
            Register your school
          </Link>
          . Want the e-book for your child?{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/learn">
            See how the e-book works
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
