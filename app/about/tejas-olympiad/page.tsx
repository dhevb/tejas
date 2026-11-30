import Link from "next/link";
import { createMetadata, siteConfig } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { LastUpdated } from "@/components/seo/LastUpdated";
import {
  EXAM_DATE_BY_STREAM,
  REGISTRATION_CLOSES_LABEL,
  REGISTRATION_OPENS_ON,
  RESULT_PAGE_SENTENCE,
  currentCycle,
} from "@/content/current-cycle";
import { formatDisplayDate } from "@/lib/format-date";
import { breadcrumbJsonLd, faqJsonLd, organizationJsonLd, webPageJsonLd } from "@/lib/seo/json-ld";

const title = "TEJAS Olympiad 2026–27 at a Glance: Dates, Classes, Fees & Organiser";
const description =
  "TEJAS Olympiad 2026–27 explained: who organises it, which classes and streams take part, exam dates, registration window, fees and result date.";

export const metadata = createMetadata({
  title,
  titleAbsolute: true,
  description,
  path: "/about/tejas-olympiad",
});

/** Plain-text Q&A. The same strings feed the visible page and the FAQPage JSON-LD. */
const qa = [
  {
    question: "What is TEJAS Olympiad?",
    answer:
      "TEJAS (Talent Exploration for Junior Aspiring Scholars) is an Olympiad for school students. The current cycle is TEJAS Olympiad 2026–27, with TEJAS Mathematics, TEJAS English and TEJAS Future Tech.",
  },
  {
    question: "Who organises TEJAS Olympiad 2026–27?",
    answer: `${currentCycle.administeredBy.en}. ${currentCycle.independenceNote.en}`,
  },
  {
    question: "Which classes and streams are included?",
    answer:
      "TEJAS Mathematics and TEJAS English are for Classes 3–10. TEJAS Future Tech is for Classes 6–10.",
  },
  {
    question: "When are the TEJAS exams and results?",
    answer: `${currentCycle.examDates.en} The examinations are offline, at the participating schools. ${RESULT_PAGE_SENTENCE}.`,
  },
  {
    question: "How long is the TEJAS exam?",
    // TODO(owner): D1 — owner has not confirmed one approved exam duration per stream/class band.
    // Replace this answer (and the "Exam duration" row above) once D1 is decided. Do not infer from sample data.
    answer:
      "The exam duration has not been confirmed for this page yet. It will be added after the organiser confirms it. See the syllabus for each stream's published exam pattern.",
  },
  {
    question: "How do schools register and what does it cost?",
    answer: `Schools register on the TEJAS website. Registration opened on ${formatDisplayDate(REGISTRATION_OPENS_ON)} and the published window closes on ${REGISTRATION_CLOSES_LABEL}; late registration stays available through the same form. ${currentCycle.fee.en}`,
  },
  {
    question: "How can students prepare?",
    answer:
      "Read the official class-wise syllabus for the stream (free), then use the TEJAS e-book and five mock tests through a student account (₹49 per stream). The e-book is separate from school registration.",
  },
] as const;

const glance: { label: string; value: string }[] = [
  { label: "Edition", value: currentCycle.editionName.en },
  { label: "Organiser", value: currentCycle.administeredBy.en },
  { label: "Streams", value: "TEJAS Mathematics, TEJAS English, TEJAS Future Tech" },
  { label: "Classes", value: "Mathematics and English: Classes 3–10. Future Tech: Classes 6–10." },
  {
    label: "Exam dates",
    value: `Mathematics ${formatDisplayDate(EXAM_DATE_BY_STREAM.mathematics)}; English ${formatDisplayDate(EXAM_DATE_BY_STREAM.english)}; Future Tech ${formatDisplayDate(EXAM_DATE_BY_STREAM.technology)}`,
  },
  { label: "Exam mode", value: "Offline, at the participating schools" },
  // TODO(owner): D1 — exam duration. Shown as "To be confirmed" until the owner approves a value.
  { label: "Exam duration", value: "To be confirmed" },
  {
    label: "Registration",
    value: `Opened ${formatDisplayDate(REGISTRATION_OPENS_ON)}; window closes ${REGISTRATION_CLOSES_LABEL}; late registration stays open on the form`,
  },
  { label: "Registration fee", value: "₹150 per student per stream (school retains ₹30, remits ₹120)" },
  { label: "E-book and mock tests", value: "₹49 per stream, separate from registration" },
  { label: "Results", value: RESULT_PAGE_SENTENCE },
  { label: "Contact", value: `${currentCycle.academicEnquiries} · ${currentCycle.address}` },
];

export default function AboutTejasOlympiadPage() {
  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd(),
          webPageJsonLd({ name: title, description, path: "/about/tejas-olympiad", type: "AboutPage" }),
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "About TEJAS", url: `${siteConfig.url}/about` },
            { name: "TEJAS Olympiad 2026–27 at a glance", url: `${siteConfig.url}/about/tejas-olympiad` },
          ]),
          faqJsonLd(qa.map((item) => ({ question: item.question, answer: item.answer }))),
        ]}
      />
      <PageHero
        eyebrow="About"
        title="TEJAS Olympiad 2026–27 at a Glance"
        subtitle="Dates, classes, fees and organiser in one place. Every fact here comes from the approved programme notes."
        primaryCta={{ label: "Register your school", href: currentCycle.registrationHref }}
        secondaryCta={{ label: "Official syllabus", href: "/syllabus" }}
      />

      <section className="py-12 md:py-16" aria-labelledby="glance-heading">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 id="glance-heading" className="text-2xl font-bold text-tejas-ink">
            What are the key facts of TEJAS Olympiad 2026–27?
          </h2>
          <dl className="mt-6 divide-y divide-tejas-border overflow-hidden rounded-2xl border border-tejas-border bg-white">
            {glance.map((row) => (
              <div key={row.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
                <dt className="text-sm font-semibold text-tejas-blue">{row.label}</dt>
                <dd className="text-sm leading-relaxed text-tejas-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-tejas-border bg-white py-12 md:py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
          {qa.map((item) => (
            <article key={item.question}>
              <h2 className="text-xl font-bold text-tejas-ink">{item.question}</h2>
              <p className="mt-2 text-sm leading-relaxed text-tejas-muted">{item.answer}</p>
            </article>
          ))}

          <nav aria-label="Related TEJAS pages" className="rounded-2xl border border-tejas-border bg-tejas-ivory/60 p-5">
            <h2 className="text-lg font-bold text-tejas-ink">Where can I read more?</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <li>
                <Link className="font-semibold text-tejas-blue underline" href="/olympiads">
                  All TEJAS Olympiad streams
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-tejas-blue underline" href="/syllabus">
                  Official syllabus 2026–27
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-tejas-blue underline" href="/learn">
                  E-book and mock tests (₹49 per stream)
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-tejas-blue underline" href="/schools/register">
                  School registration
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-tejas-blue underline" href="/documents">
                  Brochure and invitation (PDF)
                </Link>
              </li>
              <li>
                <Link className="font-semibold text-tejas-blue underline" href="/faq">
                  Frequently asked questions
                </Link>
              </li>
            </ul>
          </nav>
          <LastUpdated />
        </div>
      </section>
    </>
  );
}
