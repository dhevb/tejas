"use client";

import Link from "next/link";
import { FadeIn } from "@/components/shared/FadeIn";
import {
  registrationOpenStatusDetail,
  RESULT_PAGE_SENTENCE,
  currentCycle,
} from "@/content/current-cycle";

const AWARDS_SUMMARY =
  "Awards include cash prizes, medals and e-certificates. For each class in each stream the cash prizes are ₹3,100, ₹2,100, ₹1,500 and ten consolation prizes of ₹500. Outstanding students receive gold, silver and bronze medals. Every participant receives an e-certificate.";

const documents = [
  {
    title: "TEJAS Olympiad 2026–27 brochure",
    description:
      "The official brochure covering streams, awards, the 2025 legacy and programme details. Its printed registration window is historical; live website registration closed at 1:00 PM IST on 1 December 2026.",
    href: "/documents/tejas-olympiad-2026-27-brochure.pdf",
    file: "tejas-olympiad-2026-27-brochure.pdf",
  },
  {
    title: "Invitation dated 31 October 2026",
    description:
      "Official invitation letter DHE/TEJAS/26-27/03 with examination dates, fees, books and awards. Its printed registration window is historical; live website registration closed at 1:00 PM IST on 1 December 2026.",
    href: "/documents/tejas-olympiad-2026-27-invitation.pdf",
    file: "tejas-olympiad-2026-27-invitation.pdf",
  },
  {
    title: "Brief report of the 1st DHE English Olympiad (2025)",
    description:
      "Historical report of the 2025 English Olympiad, not the brochure or invitation for TEJAS Olympiad 2026–27. It records 10,040 students, 25 schools and the 2025 prize lists.",
    href: "/documents/dhe-english-olympiad-2025-brief-report.pdf",
    file: "dhe-english-olympiad-2025-brief-report.pdf",
  },
] as const;

export function OfficialDocumentsSection() {
  return (
    <section id="official-documents" className="tejas-section scroll-mt-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-8 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-tejas-saffron">Official documents</p>
            <h2 className="mt-2 text-2xl font-bold text-tejas-ink sm:text-3xl">Brochure, invitation and 2025 report</h2>
            <p className="mt-3 text-sm leading-relaxed text-tejas-muted">
              Read or download the official programme documents and the historical 2025 report.
            </p>
          </div>
        </FadeIn>

        <div className="grid gap-5 lg:grid-cols-3">
          {documents.map((document, index) => (
            <FadeIn key={document.href} delay={index * 0.05}>
              <article className="flex h-full flex-col rounded-2xl border border-tejas-border bg-tejas-ivory/40 p-5 shadow-tejas">
                <h3 className="text-lg font-bold text-tejas-ink">{document.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-tejas-muted">{document.description}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-tejas-blue px-4 text-sm font-semibold text-white"
                    href={document.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View
                  </a>
                  <a
                    className="inline-flex min-h-10 items-center justify-center rounded-xl border border-tejas-border px-4 text-sm font-semibold text-tejas-blue"
                    href={document.href}
                    download={document.file}
                  >
                    Download
                  </a>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>

        <FadeIn>
          <div className="mt-6 rounded-2xl border border-tejas-saffron/40 bg-tejas-saffron/5 p-6 text-sm leading-relaxed text-tejas-ink">
            <h3 className="text-lg font-bold">Confirmed programme facts</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                {registrationOpenStatusDetail()} Register at{" "}
                <Link className="font-semibold text-tejas-blue underline" href={currentCycle.registrationHref}>
                  /schools/register
                </Link>
                . Printed brochure and invitation dates describe the originally printed window only.
              </li>
              <li>{RESULT_PAGE_SENTENCE}.</li>
              <li>{AWARDS_SUMMARY}</li>
            </ul>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
