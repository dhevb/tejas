import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { loadCatalog } from "@/lib/portal/catalog.server";

export const metadata = createMetadata({
  title: "Class 3 Maths Q12 distractor — owner approved",
  description:
    "Owner-approved Class 3 Mathematics distractor: option D is 3/10; correct answer remains C (4/10).",
  path: "/preview/class3-maths-q12-distractor",
  noIndex: true,
});

export default function Class3MathsQ12DistractorPreviewPage() {
  const catalog = loadCatalog();
  const question = catalog.tests
    .find((test) => test.id === "mat-c03-mt03")
    ?.questions.find((item) => item.number === 12);

  const options = question?.options ?? [];
  const correct = question?.correct;

  return (
    <main>
      <PageHero
        eyebrow="Owner approved · 1 Dec 2026"
        title="Class 3 Mathematics Q12 distractor"
        subtitle="Live catalog option D is now 3/10. Correct answer remains C (4/10). Source DOCX and catalog SHA updated together."
      />
      <section className="mx-auto max-w-3xl space-y-8 px-4 py-10">
        <p className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-tejas-ink">
          <strong>Status:</strong> Applied. Question id <code>TEJAS-MATH-03-MT03-Q012</code> · test{" "}
          <code>mat-c03-mt03</code> Q12. Previous live distractor <code>4/0</code> replaced with{" "}
          <code>3/10</code> per owner approval. Publication statuses remain <code>awaiting_approval</code>.
        </p>

        <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
          <h2 className="text-lg font-bold text-tejas-ink">Live catalog question</h2>
          <p className="mt-3 text-sm font-semibold text-tejas-ink">{question?.prompt ?? "Question missing"}</p>
          <ul className="mt-4 space-y-2">
            {options.map((option) => {
              const isCorrect = option.key === correct;
              const isNewD = option.key === "D";
              return (
                <li
                  key={option.key}
                  className={`rounded-xl border px-3 py-2 text-sm ${
                    isCorrect
                      ? "border-tejas-blue/40 bg-tejas-blue/5"
                      : isNewD
                        ? "border-emerald-600 bg-emerald-50"
                        : "border-tejas-border bg-white"
                  }`}
                >
                  <span className="font-semibold text-tejas-ink">{option.key}.</span> {option.text}
                  {isCorrect ? <span className="ml-2 text-xs font-semibold text-tejas-blue">(correct)</span> : null}
                  {isNewD ? (
                    <span className="ml-2 text-xs font-semibold text-emerald-700">owner-approved distractor</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-tejas-muted">
            Source booklet: <code>content/portal/sources/math-class-03-mocks.docx</code>. Scoring logic unchanged.
            Answer key remains <strong>C</strong>.
          </p>
        </article>

        <p className="text-sm text-tejas-muted">
          <Link className="font-semibold text-tejas-blue underline" href="/">
            Home
          </Link>
          {" · "}
          <Link className="font-semibold text-tejas-blue underline" href="/syllabus/mathematics">
            Mathematics syllabus
          </Link>
        </p>
      </section>
    </main>
  );
}
