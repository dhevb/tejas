import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { loadCatalog } from "@/lib/portal/catalog.server";

export const metadata = createMetadata({
  title: "Class 3 Maths Q12 distractor — PROPOSAL",
  description:
    "PROPOSAL — NOT APPLIED. Side-by-side source-backed Class 3 Mathematics Q12 option D (4/0) and proposed replacement (3/10).",
  path: "/preview/class3-maths-q12-distractor",
  noIndex: true,
});

const PROPOSED = {
  label: "Proposed (NOT APPLIED)",
  prompt: "What is 7/10 − 3/10?",
  options: [
    { key: "A", text: "10/10" },
    { key: "B", text: "3/7" },
    { key: "C", text: "4/10", correct: true },
    { key: "D", text: "3/10", highlight: "proposed" as const },
  ],
  note: "Proposed distractor for owner review only. Not written to catalog.json, fragment, or the DOCX.",
};

function OptionCard({
  option,
}: {
  option: { key: string; text: string; correct?: boolean; highlight?: "current" | "proposed" };
}) {
  const ring =
    option.highlight === "current"
      ? "border-amber-500 bg-amber-50"
      : option.highlight === "proposed"
        ? "border-emerald-600 bg-emerald-50"
        : option.correct
          ? "border-tejas-blue/40 bg-tejas-blue/5"
          : "border-tejas-border bg-white";
  return (
    <li className={`rounded-xl border px-3 py-2 text-sm ${ring}`}>
      <span className="font-semibold text-tejas-ink">{option.key}.</span> {option.text}
      {option.correct ? <span className="ml-2 text-xs font-semibold text-tejas-blue">(correct)</span> : null}
      {option.highlight === "current" ? (
        <span className="ml-2 text-xs font-semibold text-amber-700">live source-backed</span>
      ) : null}
      {option.highlight === "proposed" ? (
        <span className="ml-2 text-xs font-semibold text-emerald-700">proposed only</span>
      ) : null}
    </li>
  );
}

export default function Class3MathsQ12DistractorProposalPage() {
  const catalog = loadCatalog();
  const question = catalog.tests
    .find((test) => test.id === "mat-c03-mt03")
    ?.questions.find((item) => item.number === 12);

  const liveOptions = (question?.options ?? []).map((option) => ({
    key: option.key,
    text: option.text,
    correct: option.key === question?.correct,
    highlight: option.key === "D" ? ("current" as const) : undefined,
  }));

  return (
    <main>
      <PageHero
        eyebrow="PROPOSAL — NOT APPLIED · 1 Dec 2026"
        title="Class 3 Mathematics Q12 distractor"
        subtitle="Source-backed option D is still 4/0. Proposed replacement 3/10 is shown for owner review only. Catalog, fragment, and DOCX are unchanged."
      />
      <section className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <p className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-tejas-ink">
          <strong>Status:</strong> Proposal only — <strong>no correction applied</strong>. Question id{" "}
          <code>TEJAS-MATH-03-MT03-Q012</code> · test <code>mat-c03-mt03</code> Q12. Full audit:{" "}
          <code>docs/CLASS3-MATHS-Q12-DISTRACTOR-PROPOSAL.md</code>. All 18/90 remain{" "}
          <code>awaiting_approval</code>.
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-ink">Original (live catalog / DOCX)</h2>
            <p className="mt-3 text-sm font-semibold text-tejas-ink">
              {question?.prompt ?? "Question missing from catalog"}
            </p>
            <ul className="mt-4 space-y-2">
              {liveOptions.map((option) => (
                <OptionCard key={option.key} option={option} />
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-tejas-muted">
              Loaded via <code>loadCatalog()</code> from <code>catalog.json</code>. Source booklet{" "}
              <code>math-class-03-mocks.docx</code> also contains D = 4/0. Correct answer remains{" "}
              <code>{question?.correct ?? "?"}</code>.
            </p>
          </article>

          <article className="rounded-3xl border border-dashed border-emerald-600 bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-ink">{PROPOSED.label}</h2>
            <p className="mt-3 text-sm font-semibold text-tejas-ink">{PROPOSED.prompt}</p>
            <ul className="mt-4 space-y-2">
              {PROPOSED.options.map((option) => (
                <OptionCard key={option.key} option={option} />
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-tejas-muted">{PROPOSED.note}</p>
          </article>
        </div>

        <div className="rounded-2xl border border-tejas-border bg-tejas-ivory/60 p-5 text-sm text-tejas-ink">
          <h3 className="font-semibold">Owner action</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-tejas-muted">
            <li>
              Approve <strong className="text-tejas-ink">3/10</strong> — implement on a follow-up Preview
              branch
            </li>
            <li>Choose a different distractor — supply exact option text</li>
            <li>
              Keep <strong className="text-tejas-ink">4/0</strong> — leave the source-backed catalog value
              (QA gate stays FAIL)
            </li>
          </ol>
          <p className="mt-3 text-xs text-tejas-muted">
            Even after a correction is approved and applied, publication of 18/90 still needs a separate
            owner decision after a full content QA PASS.
          </p>
        </div>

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
