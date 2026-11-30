import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/shared/PrintButton";
import { createMetadata } from "@/config/seo";
import { syllabusById } from "@/content/syllabus/official-2026-27";
import { chapterRowAnchor, syllabusClassLinks } from "@/content/syllabus/class-links";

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
  const classLinks = syllabusClassLinks(syllabus);

  return (
    <main>
      <section className="bg-tejas-blue py-6 text-white md:py-8 print:bg-white print:py-2 print:text-black">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{syllabus.title}</h1>
          <p lang="hi" className="mt-1 font-hindi text-white/85 print:text-black">{syllabus.titleHi}</p>
          <p className="mt-2 max-w-3xl text-base text-white/85 print:text-black">{syllabus.intro}</p>
        </div>
      </section>
      <section className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <p className="rounded-2xl border border-tejas-border bg-white px-4 py-3 text-base text-tejas-ink">
          <strong>{syllabus.classRange}</strong>
          <span lang="hi" className="mt-1 block font-hindi text-tejas-muted">{syllabus.classRangeHi}</span>
        </p>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <PrintButton />
          <a
            className="inline-flex min-h-11 items-center rounded-full bg-tejas-blue px-4 py-2 text-sm font-semibold text-white"
            href={syllabus.downloadHref}
            download
          >
            {syllabus.downloadLabel}
          </a>
          <Link className="inline-flex min-h-11 items-center rounded-full border border-tejas-border px-4 py-2 text-sm font-semibold text-tejas-ink" href="/syllabus">
            All subjects
          </Link>
          <Link
            className="inline-flex min-h-11 items-center rounded-full border border-tejas-border px-4 py-2 text-sm font-semibold text-tejas-ink"
            href={`/olympiads/${syllabus.id === "technology" ? "technology" : syllabus.id}`}
          >
            Olympiad page
          </Link>
        </div>

        <nav aria-label="Jump to your class" className="print:hidden">
          <p className="text-sm font-semibold text-tejas-ink">Jump to your class · अपनी कक्षा चुनें</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {classLinks.map((cls) => (
              <li key={`${cls.label}-${cls.href}`}>
                <a
                  href={cls.href.slice(cls.href.indexOf("#"))}
                  aria-label={`Class ${cls.label} chapters`}
                  className="inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-tejas-border bg-white px-3 text-base font-semibold text-tejas-blue transition hover:border-tejas-blue hover:bg-tejas-blue hover:text-white"
                >
                  {cls.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-xl font-semibold text-tejas-ink">Exam pattern · परीक्षा पैटर्न</h2>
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
          <h2 className="text-xl font-semibold text-tejas-ink">Class-wise chapters · कक्षा अनुसार अध्याय</h2>
          <div className="mt-3 space-y-4">
            {syllabus.chapterRows.map((row) => (
              <article
                key={row.classLabel}
                id={chapterRowAnchor(row)}
                className="scroll-mt-24 rounded-2xl border border-tejas-border bg-white p-4 print:break-inside-avoid"
              >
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
          <h2 className="text-xl font-semibold text-tejas-ink">General instructions · सामान्य निर्देश</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-tejas-ink">
            {syllabus.generalInstructions.map((item, index) => (
              <li key={item}>
                {item}
                <span lang="hi" className="mt-1 block font-hindi text-tejas-muted">{syllabus.generalInstructionsHi[index]}</span>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-sm text-tejas-muted">
          Source document: {syllabus.sourceFile}. Website text mirrors the Owner-approved syllabus file. Academic year 2026–27.
        </p>
      </section>
    </main>
  );
}
