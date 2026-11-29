import { Bilingual } from "@/components/shared/Hindi";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { createMetadata } from "@/config/seo";
import { syllabusById } from "@/content/syllabus/official-2026-27";

type Props = { params: Promise<{ subject: string }> };

export function generateStaticParams() {
  return [{ subject: "english" }, { subject: "mathematics" }, { subject: "technology" }];
}

export async function generateMetadata({ params }: Props) {
  const { subject } = await params;
  const syllabus = syllabusById(subject);
  if (!syllabus) return createMetadata({ title: "Syllabus", path: "/syllabus" });
  const title =
    subject === "english"
      ? "TEJAS English Olympiad Syllabus 2026–27 — Class 3 to 10"
      : subject === "mathematics"
        ? "TEJAS Mathematics Olympiad Syllabus 2026–27 — Class 3 to 10"
        : "TEJAS Future Tech Olympiad Syllabus 2026–27 — Class 6 to 10";
  return createMetadata({
    title,
    description: syllabus.intro.slice(0, 150),
    path: `/syllabus/${subject}`,
  });
}

export default async function SubjectSyllabusPage({ params }: Props) {
  const { subject } = await params;
  const syllabus = syllabusById(subject);
  if (!syllabus) notFound();

  return (
    <div>
      <PageHero title={syllabus.title} subtitle={`${syllabus.titleHi}. ${syllabus.intro}`} />
      <section className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <p className="rounded-2xl border border-tejas-border bg-white px-4 py-3 text-sm text-tejas-ink">
          <strong>{syllabus.classRange}</strong>
          <span lang="hi" className="mt-1 block text-tejas-muted">{syllabus.classRangeHi}</span>
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            className="inline-flex rounded-full bg-tejas-blue px-4 py-2 text-sm font-semibold text-white"
            href={syllabus.downloadHref}
            download
          >
            {syllabus.downloadLabel}
          </a>
          <Link className="inline-flex rounded-full border border-tejas-border px-4 py-2 text-sm font-semibold text-tejas-ink" href="/syllabus">
            All subjects
          </Link>
          <Link
            className="inline-flex rounded-full border border-tejas-border px-4 py-2 text-sm font-semibold text-tejas-ink"
            href={`/olympiads/${syllabus.id === "technology" ? "technology" : syllabus.id}`}
          >
            Olympiad page
          </Link>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-tejas-ink"><Bilingual text="Exam pattern · परीक्षा पैटर्न" /></h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-tejas-border">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-tejas-blue/5 text-tejas-ink">
                <tr>
                  <th className="px-3 py-2">Classes / Group</th>
                  <th className="px-3 py-2">Questions</th>
                  <th className="px-3 py-2">Marks</th>
                  <th className="px-3 py-2">Time</th>
                  <th className="px-3 py-2">Sections</th>
                </tr>
              </thead>
              <tbody>
                {syllabus.examBands.map((band) => (
                  <tr key={band.classesLabel} className="border-t border-tejas-border">
                    <td className="px-3 py-2 font-medium">{band.classesLabel}</td>
                    <td className="px-3 py-2">{band.questions}</td>
                    <td className="px-3 py-2">{band.marks}</td>
                    <td className="px-3 py-2">{band.time}</td>
                    <td className="px-3 py-2">{band.sections}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-tejas-ink"><Bilingual text="Class-wise chapters · कक्षा अनुसार अध्याय" /></h2>
          <div className="mt-3 space-y-4">
            {syllabus.chapterRows.map((row) => (
              <article key={row.classLabel} className="rounded-2xl border border-tejas-border bg-white p-4">
                <h3 className="font-semibold text-tejas-ink">
                  {row.classLabel.startsWith("Junior") || row.classLabel.startsWith("Senior")
                    ? row.classLabel
                    : `Class ${row.classLabel}`}{" "}
                  <span className="text-tejas-muted">({row.totalChapters} chapters)</span>
                </h3>
                {row.grammarOrBook ? (
                  <p className="mt-2 text-sm text-tejas-ink">
                    <strong>Book / Grammar:</strong> {row.grammarOrBook}
                  </p>
                ) : null}
                {row.practice ? (
                  <p className="mt-2 text-sm text-tejas-ink">
                    <strong>Practice:</strong> {row.practice}
                  </p>
                ) : null}
                <p className="mt-2 text-sm text-tejas-ink">{row.chapters}</p>
              </article>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-tejas-ink"><Bilingual text="General instructions · सामान्य निर्देश" /></h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-tejas-ink">
            {syllabus.generalInstructions.map((item, index) => (
              <li key={item}>
                {item}
                <span lang="hi" className="mt-1 block text-tejas-muted">{syllabus.generalInstructionsHi[index]}</span>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-xs text-tejas-muted">
          Source document: {syllabus.sourceFile}. Website text mirrors the Owner-approved syllabus file. Academic year 2026–27.
        </p>
      </section>
    </div>
  );
}
