import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeader } from "@/components/shared/SectionHeader";

export const metadata = createMetadata({
  title: "Prepare for TEJAS Olympiad 2026–27",
  description:
    "Prepare for TEJAS Olympiad 2026–27: official syllabus PDFs, the exam pattern, a last-7-days plan, and 18 e-books with 90 mock tests in the student portal.",
  path: "/prepare",
});

const syllabusPdfs = [
  { label: "English syllabus (PDF, 71 KB)", href: "/syllabus/TEJAS_English_Olympiad_2026-27_Syllabus.pdf", classes: "Classes 3–10" },
  { label: "Mathematics syllabus (PDF, 68 KB)", href: "/syllabus/TEJAS_Mathematics_Olympiad_2026-27_Syllabus.pdf", classes: "Classes 3–10" },
  { label: "Future Tech syllabus (PDF, 64 KB)", href: "/syllabus/TEJAS_Future_Tech_Olympiad_2026-27_Syllabus.pdf", classes: "Classes 6–10" },
] as const;

const lastSevenDays = [
  "Revise the syllabus topics for your class and stream.",
  "Work through the exercises in your e-book.",
  "Take the 5 mock tests for your e-book, one at a time.",
  "Review every mistake before the next mock test.",
  "Practise filling an OMR sheet within the time limit.",
] as const;

/** Master List F1: the preparation hub for TEJAS Olympiad 2026–27. */
export default function PreparePage() {
  return (
    <>
      <PageHero
        eyebrow="Prepare"
        title="Prepare for TEJAS Olympiad 2026–27"
        subtitle="Syllabus, exam pattern and a last-7-days plan — with 18 e-books and 90 mock tests in the student portal."
        primaryCta={{ label: "Student portal", href: "/learn" }}
        secondaryCta={{ label: "How mock tests work", href: "/prepare/mock-tests" }}
      />

      <section className="tejas-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title="Official syllabus" subtitle="Free PDF downloads — one per subject." />
          </FadeIn>
          <div className="grid gap-4 sm:grid-cols-3">
            {syllabusPdfs.map((pdf) => (
              <a
                key={pdf.href}
                href={pdf.href}
                className="rounded-2xl border border-tejas-border bg-white p-5 shadow-tejas transition hover:-translate-y-0.5 hover:shadow-tejas-lg"
              >
                <h3 className="font-bold text-tejas-blue">{pdf.label}</h3>
                <p className="mt-1 text-sm text-tejas-muted">{pdf.classes}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="tejas-section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title="Exam pattern" subtitle="The same pattern applies to all three streams." />
          </FadeIn>
          <div className="max-w-3xl rounded-2xl border border-tejas-border bg-tejas-ivory p-6">
            <ul className="space-y-2 text-sm leading-relaxed text-tejas-muted">
              <li><strong className="text-tejas-ink">Duration:</strong> 60 minutes — OMR 10 minutes + answering 50 minutes.</li>
              <li><strong className="text-tejas-ink">Format:</strong> MCQ questions answered on an OMR sheet.</li>
              <li><strong className="text-tejas-ink">Venue:</strong> your own school, on 9, 10 or 11 December 2026 by stream.</li>
              <li>
                <strong className="text-tejas-ink">Total marks:</strong> see the marks table on each{" "}
                <Link href="/olympiads" className="font-semibold text-tejas-blue underline">subject page</Link>.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="tejas-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title="Your last 7 days" subtitle="A simple plan for the final week." />
          </FadeIn>
          <ol className="grid gap-4 md:grid-cols-5">
            {lastSevenDays.map((step, index) => (
              <li key={step} className="rounded-2xl bg-white p-5 shadow-tejas ring-1 ring-tejas-border">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tejas-blue text-xs font-bold text-white">
                  {index + 1}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-tejas-muted">{step}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/learn" className="inline-flex min-h-11 items-center rounded-xl bg-tejas-saffron px-6 text-sm font-semibold text-white hover:bg-tejas-saffron-dark">
              Open e-books & mock tests
            </Link>
            <Link href="/prepare/mock-tests" className="inline-flex min-h-11 items-center rounded-xl border-2 border-tejas-blue px-6 text-sm font-semibold text-tejas-blue hover:bg-tejas-blue/5">
              How mock tests work
            </Link>
          </div>
          <p className="mt-4 text-sm text-tejas-muted">18 e-books · 90 mock tests · ₹49 per stream, in the student portal.</p>
        </div>
      </section>
    </>
  );
}
