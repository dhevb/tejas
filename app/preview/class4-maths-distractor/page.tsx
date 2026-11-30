import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";

export const metadata = createMetadata({
  title: "Class 4 Maths distractor — owner Preview",
  description:
    "Side-by-side Preview of the live Class 4 Mathematics distractor (5/0) and the proposed replacement (4/11). Catalog unchanged until owner approval.",
  path: "/preview/class4-maths-distractor",
  noIndex: true,
});

const ORIGINAL = {
  label: "Original (live catalog)",
  prompt: "What is 9/11 − 4/11?",
  options: [
    { key: "A", text: "5/22" },
    { key: "B", text: "13/11" },
    { key: "C", text: "5/11", correct: true },
    { key: "D", text: "5/0", highlight: "current" as const },
  ],
  note: "Source-backed option D from math-class-04-mocks.docx. Still live in catalog.json.",
};

const PROPOSED = {
  label: "Proposed (NOT live)",
  prompt: "What is 9/11 − 4/11?",
  options: [
    { key: "A", text: "5/22" },
    { key: "B", text: "13/11" },
    { key: "C", text: "5/11", correct: true },
    { key: "D", text: "4/11", highlight: "proposed" as const },
  ],
  note: "Replacement distractor for owner review only. Not written to catalog.json.",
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
        <span className="ml-2 text-xs font-semibold text-amber-700">live distractor</span>
      ) : null}
      {option.highlight === "proposed" ? (
        <span className="ml-2 text-xs font-semibold text-emerald-700">proposed distractor</span>
      ) : null}
    </li>
  );
}

export default function Class4MathsDistractorPreviewPage() {
  return (
    <main>
      <PageHero
        eyebrow="Owner Preview · catalog unchanged"
        title="Class 4 Mathematics distractor"
        subtitle="Compare the original live option D (5/0) with the proposed replacement (4/11). Approve, reject, or supply a different distractor before any catalog edit."
      />
      <section className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <p className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-tejas-ink">
          <strong>Status:</strong> Proposal only. Question id <code>TEJAS-MATH-04-MT04-Q014</code> · test{" "}
          <code>mat-c04-mt04</code> Q14. Full write-up: <code>docs/CLASS4-MATHS-DISTRACTOR-PROPOSAL.md</code> in
          the repository (not served as a public page).
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          {[ORIGINAL, PROPOSED].map((side) => (
            <article key={side.label} className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
              <h2 className="text-lg font-bold text-tejas-ink">{side.label}</h2>
              <p className="mt-3 text-sm font-semibold text-tejas-ink">{side.prompt}</p>
              <ul className="mt-4 space-y-2">
                {side.options.map((option) => (
                  <OptionCard key={option.key} option={option} />
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-tejas-muted">{side.note}</p>
            </article>
          ))}
        </div>

        <div className="rounded-2xl border border-tejas-border bg-tejas-ivory/60 p-5 text-sm text-tejas-ink">
          <h3 className="font-semibold">Owner action</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-tejas-muted">
            <li>Approve <strong className="text-tejas-ink">4/11</strong> — implement on a follow-up Preview PR</li>
            <li>Choose a different distractor — supply exact option text</li>
            <li>Keep <strong className="text-tejas-ink">5/0</strong> — leave the source-backed catalog value</li>
          </ol>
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
