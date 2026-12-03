import Link from "next/link";
import { notFound } from "next/navigation";
import { createMetadata, siteConfig } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { syllabusById } from "@/content/syllabus/official-2026-27";

type Props = { params: Promise<{ subject: string }> };

export function generateStaticParams() {
  return [{ subject: "english" }, { subject: "mathematics" }, { subject: "technology" }];
}

const subjectNames: Record<string, { name: string; classes: string }> = {
  english: { name: "English", classes: "Class 3 to 10" },
  mathematics: { name: "Mathematics", classes: "Class 3 to 10" },
  technology: { name: "Future Tech", classes: "Class 6 to 10" },
};

// Master List I1: hand-written metadata per subject via createMetadata.
export async function generateMetadata({ params }: Props) {
  const { subject } = await params;
  const syllabus = syllabusById(subject);
  if (!syllabus) return { title: "Syllabus | TEJAS" };
  const meta = subjectNames[subject] ?? { name: syllabus.title, classes: syllabus.classRange };
  return createMetadata({
    title: `TEJAS ${meta.name} Olympiad Syllabus 2026–27 — ${meta.classes}`,
    description: `Official TEJAS ${meta.name} Olympiad syllabus 2026–27 (${meta.classes}) — class-wise chapters, exam pattern and the free PDF download.`,
    path: `/syllabus/${subject}`,
  });
}

export default async function SubjectSyllabusPage({ params }: Props) {
  const { subject } = await params;
  const syllabus = syllabusById(subject);
  if (!syllabus) notFound();

  const subjectName = subjectNames[subject]?.name ?? syllabus.title;
  return (
    <main>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: siteConfig.url },
          { name: "Syllabus", url: `${siteConfig.url}/syllabus` },
          { name: `${subjectName} syllabus`, url: `${siteConfig.url}/syllabus/${subject}` },
        ])}
      />
      <PageHero title={syllabus.title} subtitle={syllabus.intro} />
      <section className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <p className="rounded-2xl border border-tejas-border bg-white px-4 py-3 text-sm text-tejas-ink">
          <strong>{syllabus.classRange}</strong>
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
          <Link className="inline-flex rounded-full border border-tejas-border px-4 py-2 text-sm font-semibold text-tejas-ink" href="/learn">
            E-book & mock tests
          </Link>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-tejas-ink">Exam Pattern</h2>
          <p className="mt-2 text-sm text-tejas-muted">
            Class or group, total marks, OMR Filling (10 minutes), Answering (50 minutes), and Total Duration (60 minutes).
          </p>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-tejas-border">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-tejas-blue/5 text-tejas-ink">
                <tr>
                  <th className="px-3 py-2">Classes / Group</th>
                  <th className="px-3 py-2">Total marks</th>
                  <th className="px-3 py-2">OMR Filling</th>
                  <th className="px-3 py-2">Answering</th>
                  <th className="px-3 py-2">Total Duration</th>
                </tr>
              </thead>
              <tbody>
                {syllabus.examBands.map((band) => (
                  <tr key={band.classesLabel} className="border-t border-tejas-border">
                    <td className="px-3 py-2 font-medium">{band.classesLabel}</td>
                    <td className="px-3 py-2">{band.marks}</td>
                    <td className="px-3 py-2">{band.omrFillingTimeMinutes} min</td>
                    <td className="px-3 py-2">{band.answeringTimeMinutes} min</td>
                    <td className="px-3 py-2">{band.totalDurationMinutes} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-tejas-ink">Class-wise chapters</h2>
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
          <h2 className="text-xl font-semibold text-tejas-ink">General instructions</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-tejas-ink">
            {syllabus.generalInstructions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>

        <p className="text-xs text-tejas-muted">
          TEJAS Approved Syllabus · Academic year 2026–27. The public download above is the official PDF file.
        </p>
      </section>
    </main>
  );
}
