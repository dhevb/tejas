"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import type { OlympiadPortalContent } from "@/content/types";
import { StickySubNav } from "@/components/shared/StickySubNav";
import { formatDisplayDate } from "@/lib/format-date";
import { RESULT_PAGE_SENTENCE, registrationRemainsOpen } from "@/content/current-cycle";
import { ResourceCard } from "@/components/shared/ResourceCard";
import { FAQAccordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FadeIn } from "@/components/shared/FadeIn";
import { ComingSoonCard } from "@/components/shared/ComingSoonCard";
import type { FAQItem } from "@/types";

interface Props {
  olympiad: OlympiadPortalContent;
}

const portalNav = [
  { id: "overview", label: "Overview" },
  { id: "why", label: "Why" },
  { id: "skills", label: "Skills" },
  { id: "outcomes", label: "Outcomes" },
  { id: "careers", label: "Careers" },
  { id: "eligibility", label: "Eligibility" },
  { id: "pattern", label: "Exam Pattern" },
  { id: "samples", label: "Samples" },
  { id: "roadmap", label: "Roadmap" },
  { id: "books", label: "Books" },
  { id: "mock-tests", label: "Mock Tests" },
  { id: "awards", label: "Awards" },
  { id: "guides", label: "Guides" },
  { id: "faq", label: "FAQ" },
];

const EXAM_DAY_BY_SLUG: Record<string, string> = {
  mathematics: "9 December 2026",
  english: "10 December 2026",
  technology: "11 December 2026",
};

export function OlympiadPortal({ olympiad }: Props) {
  const { t } = useI18n();
  const isComingSoon = olympiad.status === "coming-soon";
  // Master List H1: never hard-code "registration remains open" — derive it.
  const registrationOpen = !isComingSoon && registrationRemainsOpen();
  const examDay = EXAM_DAY_BY_SLUG[olympiad.slug] ?? "December 2026";
  const visibleNav = portalNav.filter((item) => {
    if (item.id === "skills") return olympiad.skillsDeveloped.length > 0;
    if (item.id === "outcomes") return olympiad.learningOutcomes.length > 0;
    if (item.id === "careers") return olympiad.careerPathways.length > 0;
    if (item.id === "roadmap") return olympiad.preparationRoadmap.length > 0;
    if (item.id === "books") return olympiad.books.length > 0;
    if (item.id === "mock-tests") return olympiad.mockTests.length > 0;
    if (item.id === "samples") return olympiad.sampleQuestions.length > 0;
    if (item.id === "guides") return olympiad.teacherGuide.length + olympiad.parentGuide.length + olympiad.schoolGuide.length > 0;
    return true;
  });
  const faqItems: FAQItem[] = olympiad.faqs.map((f) => ({
    question: t(f.question),
    answer: t(f.answer),
  }));

  return (
    <>
      <section className="bg-tejas-blue py-16 text-white md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-tejas-saffron text-white">{t(olympiad.grades)}</Badge>
                {isComingSoon ? (
                  <Badge variant="outline" className="border-white/40 text-white">Coming Soon</Badge>
                ) : (
                  <Badge variant="outline" className="border-emerald-400 text-emerald-300">Current Edition</Badge>
                )}
              </div>
              <h1 className="mt-4 text-4xl font-bold md:text-5xl">
                {t(olympiad.name)} Olympiad
              </h1>
              <p className="mt-4 max-w-2xl text-white/80 leading-relaxed">{t(olympiad.description)}</p>
              {!isComingSoon && <p className="mt-4 max-w-2xl text-sm font-semibold text-white">{RESULT_PAGE_SENTENCE}</p>}
              <div className="mt-6 flex flex-wrap gap-4 text-sm">
                <span>{t(olympiad.grades)}</span>
                {olympiad.partner && (
                  <>
                    <span>·</span>
                    <span>{t(olympiad.partner)}</span>
                  </>
                )}
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                {isComingSoon ? (
                  <Button disabled>Coming Soon</Button>
                ) : registrationOpen ? (
                  <Button asChild>
                    <Link href="/schools/register">Register a school</Link>
                  </Button>
                ) : (
                  <Button asChild>
                    <Link href={`/syllabus/${olympiad.slug}`}>Syllabus</Link>
                  </Button>
                )}
                {registrationOpen && ["english", "mathematics", "technology"].includes(olympiad.slug) ? (
                  <Button asChild variant="outline" className="border-white/40 text-white hover:bg-white/10">
                    <Link href={`/syllabus/${olympiad.slug}`}>Syllabus</Link>
                  </Button>
                ) : null}
                <Button asChild variant="outline" className="border-white/40 text-white hover:bg-white/10">
                  <Link href="/learn">E-book & mock tests</Link>
                </Button>
              </div>
            </div>
            {!isComingSoon && (
              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 text-center text-white">
                {registrationOpen ? (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-widest text-tejas-gold">Registration</p>
                    <p className="mt-2 text-lg font-bold">Open now</p>
                    <p className="mt-2 text-sm text-white/80">Opened 3 November 2026. Closes 1:00 PM IST on 1 December 2026.</p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-widest text-tejas-gold">Examination</p>
                    <p className="mt-2 text-lg font-bold">Exam — {examDay}</p>
                    <p className="mt-2 text-sm text-white/80">60 min · at your school · registration closed on 1 December 2026</p>
                    {olympiad.slug === "technology" && (
                      <p className="mt-2 text-sm text-white/80">OMR-based exam — no computer lab is needed on exam day.</p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <StickySubNav items={visibleNav} />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {isComingSoon && (
          <ComingSoonCard
            title={`${t(olympiad.name)} Olympiad`}
            description="This stream is not part of TEJAS Olympiad 2026–27. The active streams are TEJAS Mathematics, TEJAS English, and TEJAS Future Tech."
          />
        )}

        <section id="overview" className="scroll-mt-32 pb-16">
          <FadeIn>
            <h2 className="text-2xl font-bold text-tejas-ink">Overview</h2>
            <p className="mt-2 text-tejas-muted">{t(olympiad.tagline)}</p>
            <p className="mt-4 max-w-3xl text-tejas-muted leading-relaxed">{t(olympiad.description)}</p>
          </FadeIn>
        </section>

        <section id="why" className="scroll-mt-32 border-t border-stone-200 py-16">
          <h2 className="text-2xl font-bold text-tejas-ink">Why {t(olympiad.name)}?</h2>
          <p className="mt-4 max-w-3xl text-tejas-muted leading-relaxed">{t(olympiad.whySubject)}</p>
        </section>

        {olympiad.skillsDeveloped.length > 0 && (
        <section id="skills" className="scroll-mt-32 border-t border-stone-200 py-16">
          <h2 className="text-2xl font-bold text-tejas-ink">Skills Developed</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {olympiad.skillsDeveloped.map((s) => (
              <li key={s.en} className="rounded-xl border border-stone-200 p-4 text-sm text-tejas-muted">{t(s)}</li>
            ))}
          </ul>
        </section>
        )}

        {olympiad.learningOutcomes.length > 0 && (
        <section id="outcomes" className="scroll-mt-32 border-t border-stone-200 py-16">
          <h2 className="text-2xl font-bold text-tejas-ink">Learning Outcomes</h2>
          <ul className="mt-6 space-y-3">
            {olympiad.learningOutcomes.map((o) => (
              <li key={o.en} className="flex items-start gap-3 text-tejas-muted">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-tejas-emerald" aria-hidden />
                {t(o)}
              </li>
            ))}
          </ul>
        </section>
        )}

        {olympiad.careerPathways.length > 0 && (
        <section id="careers" className="scroll-mt-32 border-t border-stone-200 py-16">
          <h2 className="text-2xl font-bold text-tejas-ink">Career Pathways</h2>
          <p className="mt-2 text-sm text-tejas-muted">Subject excellence opens doors across disciplines:</p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {olympiad.careerPathways.map((c) => (
              <li key={c.en} className="rounded-full border border-tejas-blue/20 bg-tejas-blue/5 px-4 py-2 text-sm text-tejas-blue">{t(c)}</li>
            ))}
          </ul>
        </section>
        )}

        <section id="eligibility" className="scroll-mt-32 border-t border-stone-200 py-16">
          <h2 className="text-2xl font-bold text-tejas-ink">Eligibility</h2>
          <ul className="mt-6 space-y-3">
            {olympiad.eligibility.map((item) => (
              <li key={item.en} className="flex items-start gap-3 text-tejas-muted">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-tejas-saffron" aria-hidden />
                {t(item)}
              </li>
            ))}
          </ul>
        </section>

        <section id="pattern" className="scroll-mt-32 border-t border-stone-200 py-16">
          <h2 className="text-2xl font-bold text-tejas-ink">Exam Pattern</h2>
          <p className="mt-4 max-w-3xl text-tejas-muted leading-relaxed">
            {isComingSoon
              ? "This stream is not open. No examination marks or duration have been published."
              : "Published marks and duration by class or group. Full chapter lists are on the syllabus pages."}{" "}
            {!isComingSoon ? (
              <a className="font-semibold text-tejas-blue underline" href={`/syllabus/${olympiad.slug === "technology" ? "technology" : olympiad.slug}`}>
                Open syllabus
              </a>
            ) : null}
          </p>
          {!isComingSoon && olympiad.examPattern.length > 0 ? (
            <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-tejas-ivory/80 text-tejas-ink">
                  <tr>
                    <th className="px-3 py-2">Classes / Group</th>
                    <th className="px-3 py-2">Total marks</th>
                    <th className="px-3 py-2">OMR Filling</th>
                    <th className="px-3 py-2">Answering</th>
                    <th className="px-3 py-2">Total Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {olympiad.examPattern.map((band) => (
                    <tr key={band.section.en} className="border-t border-stone-200">
                      <td className="px-3 py-2">{band.section.en}</td>
                      <td className="px-3 py-2">{band.marks}</td>
                      <td className="px-3 py-2">10 min</td>
                      <td className="px-3 py-2">50 min</td>
                      <td className="px-3 py-2">60 min</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>

        {olympiad.sampleQuestions.length > 0 && (
          <section id="samples" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Sample Questions</h2>
            <div className="mt-6 space-y-4">
              {olympiad.sampleQuestions.map((sq, i) => (
                <div key={sq.question.en} className="rounded-xl border border-stone-200 bg-tejas-ivory/50 p-5">
                  <p className="font-medium text-tejas-ink"><span className="text-tejas-saffron">Q{i + 1}.</span> {t(sq.question)}</p>
                  {sq.hint && <p className="mt-2 text-xs text-tejas-muted">{t(sq.hint)}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {olympiad.preparationRoadmap.length > 0 && (
          <section id="roadmap" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Preparation Roadmap</h2>
            <div className="mt-6 space-y-4">
              {olympiad.preparationRoadmap.map((step, i) => (
                <div key={step.phase.en} className="flex gap-4 rounded-xl border border-stone-200 p-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tejas-saffron text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-tejas-ink">{t(step.phase)}</p>
                    <p className="mt-1 text-sm text-tejas-muted">{t(step.description)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {olympiad.books.length > 0 && (
          <section id="books" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Recommended Books</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {olympiad.books.map((book) => (
                <li key={book.title.en} className="rounded-xl border border-stone-200 p-5">
                  <p className="font-semibold text-tejas-ink">{t(book.title)}</p>
                  <p className="text-sm text-tejas-muted">{t(book.author)} · {t(book.publisher)}</p>
                  {book.description && <p className="mt-2 text-sm text-tejas-muted">{t(book.description)}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {olympiad.mockTests.length > 0 && (
          <section id="mock-tests" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Mock Test Previews</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {olympiad.mockTests.map((mock) => (
                <div key={mock.id} className="rounded-xl border border-stone-200 p-5">
                  <Badge className="mb-2">{t(mock.level)}</Badge>
                  <p className="font-semibold text-tejas-ink">{t(mock.title)}</p>
                  <p className="mt-2 text-sm text-tejas-muted">{mock.questions} Q · {mock.duration}</p>
                  <Link href="/prepare/mock-tests" className="mt-3 inline-block text-sm font-semibold text-tejas-saffron hover:underline">
                    Preview →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {(olympiad.samplePapers.length > 0 || olympiad.previousPapers.length > 0) && (
          <section id="papers" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Sample & Previous Papers</h2>
            <p className="mt-2 max-w-3xl text-sm text-tejas-muted">Listed for identification. The paper file is not attached on this website.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[...olympiad.samplePapers, ...olympiad.previousPapers].map((paper) => (
                <div key={paper.id} className="rounded-xl border border-stone-200 p-5">
                  <p className="font-semibold text-tejas-ink">{t(paper.title)}</p>
                  <p className="mt-1 text-sm text-tejas-muted">{t(paper.level)} · {paper.edition} · {paper.year}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {olympiad.videoLectures.length > 0 && (
          <section id="videos" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Video Lectures</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {olympiad.videoLectures.map((vid) => (
                <div key={vid.id} className="rounded-xl border border-stone-200 p-5">
                  <p className="font-semibold text-tejas-ink">{t(vid.title)}</p>
                  <p className="mt-1 text-sm text-tejas-muted">{t(vid.speaker)} · {vid.duration}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="awards" className="scroll-mt-32 border-t border-stone-200 py-16">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold text-tejas-ink">Awards & Recognition</h2>
              {olympiad.awards.length === 0 ? (
                <p className="mt-4 text-tejas-muted">No award has been published for this stream.</p>
              ) : (
              <ul className="mt-6 space-y-4">
                {olympiad.awards.map((award) => (
                  <li key={award.level.en} className="rounded-xl border border-stone-200 p-4">
                    <p className="font-semibold text-tejas-saffron">{t(award.level)}</p>
                    <p className="mt-1 text-sm text-tejas-muted">{t(award.description)}</p>
                  </li>
                ))}
              </ul>
              )}
              {olympiad.hallOfFameHighlights.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-bold text-tejas-ink">Hall of Fame Highlights</h3>
                  <ul className="mt-4 space-y-2">
                    {olympiad.hallOfFameHighlights.map((h) => (
                      <li key={h.name} className="text-sm text-tejas-muted">
                        <span className="font-semibold text-tejas-ink">{h.name}</span> — {h.school} ({t(h.level)}, {h.year})
                      </li>
                    ))}
                  </ul>
                  <Link href="/hall-of-fame" className="mt-3 inline-block text-sm font-semibold text-tejas-saffron hover:underline">
                    View Hall of Fame →
                  </Link>
                </div>
              )}
            </div>
            {isComingSoon ? (
              <p className="text-sm text-tejas-muted">No certificate is shown for a stream that has not been announced.</p>
            ) : (
              <div className="rounded-2xl border border-stone-200 bg-tejas-ivory/60 p-6">
                <h3 className="text-lg font-bold text-tejas-ink">Prepare for {examDay}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-tejas-muted">
                  <li>Offline OMR examination at your own school — 60 minutes (OMR 10 + answering 50).</li>
                  <li>E-book + 5 mock tests: ₹49 (student portal).</li>
                  <li>Class-wise prizes and an e-certificate for participants.</li>
                </ul>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button asChild size="sm">
                    <Link href={`/syllabus/${olympiad.slug}`}>Syllabus</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/learn">E-book & mock tests</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {olympiad.calendar.length > 0 && (
          <section id="calendar" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Calendar</h2>
            <div className="mt-6 space-y-3">
              {[
                ...olympiad.calendar,
                ...(isComingSoon
                  ? []
                  : [
                      { label: { en: "Registration closed", hi: "पंजीकरण बंद" }, date: "2026-12-01", status: "completed" as const },
                      { label: { en: "Results", hi: "परिणाम" }, date: "2027-01-12", status: "upcoming" as const },
                    ]),
              ].map((event) => {
                // Master List H3: derive the status from the date, not hard-coded data.
                const derivedStatus = new Date(`${event.date}T23:59:59+05:30`).getTime() < Date.now() ? "completed" : event.status;
                return (
                <div key={event.label.en} className="flex items-center justify-between rounded-xl border border-stone-200 p-4">
                  <div>
                    <p className="font-medium text-tejas-ink">{t(event.label)}</p>
                    <p className="text-sm text-tejas-muted">
                      {formatDisplayDate(event.date)}
                      {event.date === "2026-12-01" ? " · 1:00 PM IST" : ""}
                    </p>
                  </div>
                  <Badge variant={derivedStatus === "completed" ? "outline" : derivedStatus === "upcoming" ? "success" : "gold"}>
                    {derivedStatus === "completed" ? "Completed" : derivedStatus === "upcoming" ? "Upcoming" : "TBA"}
                  </Badge>
                </div>
                );
              })}
            </div>
          </section>
        )}

        {(olympiad.teacherGuide.length > 0 || olympiad.parentGuide.length > 0 || olympiad.schoolGuide.length > 0) && (
          <section id="guides" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Guides</h2>
            <div className="mt-6 grid gap-8 md:grid-cols-3">
              {[
                { title: "Teacher Guide", sections: olympiad.teacherGuide },
                { title: "Parent Guide", sections: olympiad.parentGuide },
                { title: "School Guide", sections: olympiad.schoolGuide },
              ].filter((g) => g.sections.length > 0).map((guide) => (
                <div key={guide.title}>
                  <h3 className="text-lg font-bold text-tejas-saffron">{guide.title}</h3>
                  {guide.sections.map((section) => (
                    <div key={section.title.en} className="mt-4">
                      <p className="font-semibold text-tejas-ink">{t(section.title)}</p>
                      <ul className="mt-2 space-y-1">
                        {section.points.map((point) => (
                          <li key={point.en} className="text-sm text-tejas-muted">• {t(point)}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="faq" className="scroll-mt-32 border-t border-stone-200 py-16">
          <h2 className="mb-6 text-2xl font-bold text-tejas-ink">FAQs</h2>
          <FAQAccordion items={faqItems} />
        </section>

        <section id="register" className="scroll-mt-32 border-t border-stone-200 py-16 text-center">
          <h2 className="text-2xl font-bold text-tejas-ink">{isComingSoon ? "This stream is not open" : registrationOpen ? "Ready to Participate?" : `Prepare for ${examDay}`}</h2>
          <p className="mt-2 text-tejas-muted">{isComingSoon ? "School registration for TEJAS Olympiad 2026–27 covers Mathematics, English, and Future Tech only." : registrationOpen ? "Register through your school on the TEJAS Olympiad website. The organiser is the Department of Holistic Education (DHE)." : "Registration closed on 1 December 2026. Prepare with the syllabus and the e-book mock tests in the student portal."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            {isComingSoon ? (
              <Button disabled>Coming Soon</Button>
            ) : registrationOpen ? (
              <>
                <Button asChild>
                  <Link href="/schools/register">Register a school</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/schools/register">School registration</Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild>
                  <Link href={`/syllabus/${olympiad.slug}`}>Syllabus</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/learn">E-book & mock tests</Link>
                </Button>
              </>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
