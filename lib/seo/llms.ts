import { siteConfig } from "@/config/seo";
import { brand } from "@/design-system/tokens";
import {
  CONTENT_LAST_UPDATED_ON,
  EXAM_DATE_BY_STREAM,
  REGISTRATION_CLOSES_LABEL,
  REGISTRATION_OPENS_ON,
  RESULT_PAGE_SENTENCE,
  currentCycle,
} from "@/content/current-cycle";
import { officialSyllabi } from "@/content/syllabus/official-2026-27";
import { getActiveOlympiads } from "@/content/olympiads";
import { faqItems } from "@/data/faq";
import { formatDisplayDate } from "@/lib/format-date";

/**
 * Builders for /llms.txt and /llms-full.txt.
 *
 * Allow-list only: public current-cycle facts, the public official syllabus, and the public FAQ.
 * Never include: e-book or mock-test content, answer keys, payment or bank details, registrations,
 * student/school/staff records, personal names or phone numbers. Keep it that way — see llms.test.ts.
 */

const STREAM_LABEL: Record<string, string> = {
  mathematics: "TEJAS Mathematics",
  english: "TEJAS English",
  technology: "TEJAS Future Tech",
};

const PHONE_PATTERN = /(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g;

/** FAQ answers may quote office phone numbers. Keep the public email, drop numbers. */
export function redactContactNumbers(text: string): string {
  return text.replace(PHONE_PATTERN, "see /contact");
}

function url(path: string): string {
  return `${siteConfig.url}${path}`;
}

function examDateLines(): string[] {
  return (Object.keys(EXAM_DATE_BY_STREAM) as (keyof typeof EXAM_DATE_BY_STREAM)[]).map(
    (slug) => `- ${STREAM_LABEL[slug]}: ${formatDisplayDate(EXAM_DATE_BY_STREAM[slug])}`
  );
}

export function buildLlmsTxt(): string {
  const lines: string[] = [
    `# ${brand.name} Olympiad`,
    "",
    `> ${currentCycle.editionName.en}: ${brand.fullName}. Mathematics and English for Classes 3–10, Future Tech for Classes 6–10. Organised by the ${brand.parentOrg} (DHE). Examinations are offline at participating schools. ${RESULT_PAGE_SENTENCE}.`,
    "",
    `Last updated: ${CONTENT_LAST_UPDATED_ON}. Full text version: ${url("/llms-full.txt")}`,
    "",
    "## Key pages",
    `- [TEJAS Olympiad 2026–27 at a glance](${url("/about/tejas-olympiad")}): organiser, classes, dates, fees`,
    `- [Olympiads](${url("/olympiads")}): the three active streams`,
    `- [Syllabus 2026–27](${url("/syllabus")}): official class-wise syllabus for every stream`,
    `- [School registration](${url("/schools/register")}): how schools register students`,
    `- [E-book and mock tests](${url("/learn")}): parent guide to the ₹49-per-stream e-book`,
    `- [Official documents](${url("/documents")}): brochure and invitation (PDF)`,
    `- [FAQ](${url("/faq")}): registration, exam, awards, results`,
    `- [Hall of Fame](${url("/hall-of-fame")}): 1st DHE English Olympiad (2025) names`,
    "",
    "## Streams and syllabus",
    ...getActiveOlympiads().map((olympiad) => {
      const syllabus = officialSyllabi.find((s) => s.id === olympiad.slug);
      return `- [${olympiad.name.en} Olympiad](${url(`/olympiads/${olympiad.slug}`)}) (${olympiad.grades.en})${
        syllabus ? ` — [syllabus](${url(`/syllabus/${syllabus.id}`)})` : ""
      }`;
    }),
    "",
    "## Key dates",
    ...examDateLines(),
    `- Registration: opened ${formatDisplayDate(REGISTRATION_OPENS_ON)}; window closes ${REGISTRATION_CLOSES_LABEL}; late registration stays open on the form`,
    `- ${RESULT_PAGE_SENTENCE}`,
    "",
    "## Contact",
    `- Email: ${currentCycle.academicEnquiries}`,
    `- Contact page: ${url("/contact")}`,
    "",
  ];
  return lines.join("\n");
}

export function buildLlmsFullTxt(): string {
  const out: string[] = [
    `# ${brand.name} Olympiad — full text`,
    "",
    `> ${currentCycle.editionName.en}. Source: ${siteConfig.url}. Last updated: ${CONTENT_LAST_UPDATED_ON}.`,
    "",
    "This file repeats public facts from the website for language models and search tools. It contains no e-book content, no mock-test questions or answers, no payment details and no personal data.",
    "",
    "## About",
    `${brand.name} stands for ${brand.fullName}.`,
    currentCycle.independenceNote.en,
    `Organiser: ${currentCycle.administeredBy.en}.`,
    `Address: ${currentCycle.address}.`,
    `Email: ${currentCycle.academicEnquiries}.`,
    "",
    "## Edition facts",
    `- Edition: ${currentCycle.editionName.en}`,
    `- Classes: ${currentCycle.grades.en} (Future Tech: Classes 6–10)`,
    ...examDateLines(),
    "- Exam mode: offline, at the participating schools",
    // TODO(owner): D1 — exam duration not confirmed; intentionally not stated here.
    "- Exam duration: to be confirmed by the organiser",
    `- ${currentCycle.registrationStatus.en}`,
    `- ${currentCycle.fee.en}`,
    `- ${RESULT_PAGE_SENTENCE}`,
    `- ${currentCycle.felicitation.en}`,
    "",
    "## Streams",
  ];

  for (const olympiad of getActiveOlympiads()) {
    out.push(
      "",
      `### ${olympiad.name.en} Olympiad`,
      `Page: ${url(`/olympiads/${olympiad.slug}`)}`,
      `Classes: ${olympiad.grades.en}`,
      olympiad.description.en,
      ...olympiad.eligibility.map((item) => `- Eligibility: ${item.en}`)
    );
  }

  out.push("", "## Official syllabus 2026–27");
  for (const syllabus of officialSyllabi) {
    out.push(
      "",
      `### ${syllabus.title} (${syllabus.classRange})`,
      `Page: ${url(`/syllabus/${syllabus.id}`)}`,
      syllabus.intro,
      "",
      "Exam pattern (questions / marks / sections):"
    );
    for (const band of syllabus.examBands) {
      // Time is omitted on purpose: duration is pending owner decision D1.
      out.push(`- Classes ${band.classesLabel}: ${band.questions} questions, ${band.marks} marks. ${band.sections}`);
    }
    out.push("", "Class-wise chapters:");
    for (const row of syllabus.chapterRows) {
      out.push(`- ${row.classLabel} (${row.totalChapters} chapters): ${row.chapters}`);
    }
  }

  out.push("", "## Frequently asked questions");
  for (const item of faqItems) {
    out.push("", `### ${item.question}`, redactContactNumbers(item.answer));
  }

  out.push("");
  return out.join("\n");
}
