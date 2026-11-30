"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import type { OlympiadPortalContent } from "@/content/types";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { StickySubNav } from "@/components/shared/StickySubNav";
import { Countdown } from "@/components/shared/Countdown";
import { formatDisplayDate } from "@/lib/format-date";
import {
  REGISTRATION_CLOSES_AT,
  REGISTRATION_CLOSES_ON,
  RESULT_PAGE_SENTENCE,
  registrationCalendarStatus,
} from "@/content/current-cycle";
import { CertificatePreview } from "@/components/shared/CertificatePreview";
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

export function OlympiadPortal({ olympiad }: Props) {
  const { t } = useI18n();
  const isComingSoon = olympiad.status === "coming-soon";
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
                {t(olympiad.name)} Olympiad{isComingSoon ? "" : " 2026–27"}
              </h1>
              <p className="mt-2 font-hindi text-lg text-white/70">{olympiad.name.hi}</p>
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
                ) : (
                  <Link href="/schools/register">
                    <Button>Register a school</Button>
                  </Link>
                )}
                {["english", "mathematics", "technology"].includes(olympiad.slug) ? (
                  <Link href={`/syllabus/${olympiad.slug}`}>
                    <Button variant="outline" className="border-white/40 text-white hover:bg-white/10">
                      Syllabus · पाठ्यक्रम
                    </Button>
                  </Link>
                ) : null}
                <Link href="/learn">
                  <Button variant="outline" className="border-white/40 text-white hover:bg-white/10">
                    E-book guide
                  </Button>
                </Link>
              </div>
            </div>
            {!isComingSoon && (
              <Countdown targetDate={REGISTRATION_CLOSES_AT} label="Registration closes" />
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
            <p className="mt-2 font-hindi text-tejas-muted">{t(olympiad.tagline)}</p>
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
              ? "This stream is not open. No examination pattern, duration, or question count has been published."
              : "The question-paper pattern, duration, and number of questions have not been published in the TEJAS Olympiad 2026–27 notes on this website. The examination date and class range above are the published schedule."}
          </p>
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
              <CertificatePreview olympiad={`${t(olympiad.name)} Olympiad`} />
            )}
          </div>
        </section>

        {olympiad.calendar.length > 0 && (
          <section id="calendar" className="scroll-mt-32 border-t border-stone-200 py-16">
            <h2 className="text-2xl font-bold text-tejas-ink">Calendar</h2>
            <div className="mt-6 space-y-3">
              {olympiad.calendar.map((event) => {
                const isRegistrationClose = event.date === REGISTRATION_CLOSES_ON || /registration closes/i.test(event.label.en);
                const isRegistrationOpen = /registration opens/i.test(event.label.en);
                const phaseStatus = registrationCalendarStatus();
                const status =
                  event.status === "completed" ||
                  (isRegistrationClose && phaseStatus !== "Open") ||
                  (isRegistrationOpen && phaseStatus !== "Open")
                    ? "completed"
                    : event.status;
                return (
                <div key={event.label.en} className="flex items-center justify-between rounded-xl border border-stone-200 p-4">
                  <div>
                    <p className="font-medium text-tejas-ink">{t(event.label)}</p>
                    <p className="text-sm text-tejas-muted">
                      {formatDisplayDate(event.date)}
                    </p>
                  </div>
                  <Badge variant={status === "completed" ? "outline" : status === "upcoming" ? "success" : "gold"}>
                    {status === "completed" ? "Completed" : status === "upcoming" ? "Upcoming" : "TBA"}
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

        {!isComingSoon && ["english", "mathematics", "technology"].includes(olympiad.slug) ? (
          <section id="related" className="scroll-mt-32 border-t border-stone-200 py-16" aria-labelledby="related-heading">
            <h2 id="related-heading" className="text-2xl font-bold text-tejas-ink">
              Prepare for {t(olympiad.name)} Olympiad
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              <li>
                <Link
                  href={`/syllabus/${olympiad.slug}`}
                  className="block rounded-xl border border-stone-200 p-4 text-sm font-semibold text-tejas-blue hover:border-tejas-blue"
                >
                  {t(olympiad.name)} Olympiad syllabus 2026–27, class-wise
                </Link>
              </li>
              <li>
                <Link
                  href="/learn"
                  className="block rounded-xl border border-stone-200 p-4 text-sm font-semibold text-tejas-blue hover:border-tejas-blue"
                >
                  E-book and five mock tests, ₹49 per stream
                </Link>
              </li>
              <li>
                <Link
                  href="/about/tejas-olympiad"
                  className="block rounded-xl border border-stone-200 p-4 text-sm font-semibold text-tejas-blue hover:border-tejas-blue"
                >
                  TEJAS Olympiad 2026–27 at a glance
                </Link>
              </li>
            </ul>
            <LastUpdated className="mt-6" />
          </section>
        ) : null}

        <section id="register" className="scroll-mt-32 border-t border-stone-200 py-16 text-center">
          <h2 className="text-2xl font-bold text-tejas-ink">{isComingSoon ? "This stream is not open" : "Ready to Participate?"}</h2>
          <p className="mt-2 text-tejas-muted">{isComingSoon ? "School registration for TEJAS Olympiad 2026–27 covers Mathematics, English, and Future Tech only." : "Register through your school on the TEJAS Olympiad website. The organiser is the Department of Holistic Education (DHE)."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            {isComingSoon ? <Button disabled>Coming Soon</Button> : (
              <Link href="/schools/register"><Button>Register a school</Button></Link>
            )}
            <Link href="/schools/register">
              <Button variant="outline">School registration</Button>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
