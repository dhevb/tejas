import type { ContentFlag, PortalCatalog } from "@/lib/portal/model";

/**
 * Phase E — derived content-quality flags.
 *
 * The catalog seed carries a small hand-written flag list. These derived flags
 * add machine-checked identification of source-quality and placeholder-style
 * content on top of it. Identification only: nothing here edits content.
 */

const PLACEHOLDER_PATTERNS: RegExp[] = [
  /lorem ipsum/i,
  /\bTBD\b/,
  /\[insert/i,
  /placeholder\s+(text|content|question|option)/i,
  /^question\s*\d*$/i,
  /^option\s+[a-d]$/i,
];

export const GENERIC_EXPLANATION = "see the official answer key booklet.";

/** Display category for a quality flag (console chips + grouping). */
export function flagCategory(flag: Pick<ContentFlag, "code">): string {
  const code = flag.code.toLowerCase();
  if (code.includes("duplicate-option")) return "Answer options";
  if (code.includes("placeholder") || code.includes("generic-explanation")) return "Placeholder / generic content";
  if (code.includes("pdf") || code.includes("source") || code.includes("text-layer")) return "Source quality";
  if (code.includes("mapping") || code.includes("class")) return "Class mapping";
  if (code.includes("answer")) return "Answer key";
  return "Content review";
}

export function deriveQualityFlags(catalog: PortalCatalog): ContentFlag[] {
  const flags: ContentFlag[] = [];
  let questions = 0;
  let genericExplanations = 0;
  for (const test of catalog.tests) {
    for (const question of test.questions) {
      questions += 1;
      const prompt = (question.prompt ?? "").trim();
      if (prompt === "" || PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(prompt))) {
        flags.push({
          severity: "review",
          code: "placeholder-content",
          detail: `Possible placeholder prompt in ${test.id} question ${question.number}: “${prompt || "(empty)"}”.`,
          question: question.number,
        });
      }
      const optionTexts = question.options.map((option) => option.text.trim().toLowerCase());
      const placeholderOption = question.options.find((option) =>
        PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(option.text.trim())),
      );
      if (placeholderOption) {
        flags.push({
          severity: "review",
          code: "placeholder-content",
          detail: `Possible placeholder option ${placeholderOption.key} in ${test.id} question ${question.number}.`,
          question: question.number,
        });
      }
      if (new Set(optionTexts).size < optionTexts.length) {
        flags.push({
          severity: "review",
          code: "duplicate-options",
          detail: `${test.id} question ${question.number} repeats the same option text more than once.`,
          question: question.number,
        });
      }
      if ((question.explanation ?? "").trim().toLowerCase() === GENERIC_EXPLANATION) {
        genericExplanations += 1;
      }
    }
  }
  if (genericExplanations > 0 && questions > 0) {
    flags.push({
      severity: "note",
      code: "generic-explanations",
      detail: `${genericExplanations} of ${questions} questions use the generic “See the official answer key booklet.” explanation instead of a worked explanation.`,
    });
  }
  return flags;
}
