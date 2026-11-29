import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Lightbulb, School, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FAQSection } from "@/components/shared/FAQSection";
import {
  currentCycle,
  pastEnglishOlympiad2025,
  registrationClosesDisplay,
  registrationPhase,
} from "@/content/current-cycle";
import { hallOfFameRegistry } from "@/content/hall-of-fame";
import { faqItems } from "@/data/faq";

const streams = [
  {
    href: "/olympiads/mathematics",
    syllabusHref: "/syllabus/mathematics",
    title: "TEJAS Mathematics",
    image: "/home/stream-maths.jpg",
    alt: "Illustration of a student drawing a circle and triangle with a compass",
    text: "Number sense, geometry, patterns, and reasoning through a problem.",
    when: "9 December 2026",
    classes: "Classes 3–10",
  },
  {
    href: "/olympiads/english",
    syllabusHref: "/syllabus/english",
    title: "TEJAS English",
    image: "/home/stream-english.jpg",
    alt: "Illustration of a student reading a book in an Indian classroom",
    text: "Reading, vocabulary, grammar, and the confidence to express an idea clearly.",
    when: "10 December 2026",
    classes: "Classes 3–10",
  },
  {
    href: "/olympiads/technology",
    syllabusHref: "/syllabus/technology",
    title: "TEJAS Future Tech",
    image: "/home/stream-tech.jpg",
    alt: "Illustration of two students looking at a small classroom robot and a laptop",
    text: "Digital literacy, computational thinking, and a first look at emerging technology.",
    when: "11 December 2026",
    classes: "Classes 6–10",
  },
] as const;

/** Why TEJAS — kept to three cards (P2b). */
const reasons = [
  { icon: Compass, title: "Notice a strength", text: "A school Olympiad gives students a clear task beyond the regular test." },
  { icon: Lightbulb, title: "Try a new question", text: "Students meet problems that reward thinking, not only recall." },
  { icon: BookOpen, title: "Prepare with the syllabus and e-book", text: "Class-wise syllabus and a ₹49 e-book per stream help students get ready." },
] as const;

const previewFaqs = faqItems.filter((item) =>
  ["What is TEJAS?", "Which Olympiads are active in the current TEJAS edition?", "How do schools participate?", "What is the exam format?"].includes(item.question)
);

const recognised = ["eng-b-1", "eng-c-1", "eng-e-1"]
  .map((id) => hallOfFameRegistry.find((entry) => entry.id === id))
  .filter((entry) => entry !== undefined);

export function HomeLanding() {
  const registrationWhen = registrationPhase() === "open" ? "3–30 November 2026" : "Late registration open";
  const timeline = [
    { label: "Registration", date: registrationWhen, text: "A school submits the form and uploads the student sheet with a stream for each student.", tone: "blue" },
    { label: "Preparation", date: "Now", text: "Students use the class-wise syllabus and the ₹49 e-book for each stream.", tone: "plain" },
    { label: "Mathematics exam", date: "9 December 2026", text: "Classes 3–10", tone: "plain" },
    { label: "English exam", date: "10 December 2026", text: "Classes 3–10", tone: "plain" },
    { label: "Future Tech exam", date: "11 December 2026", text: "Classes 6–10", tone: "plain" },
    { label: "Results", date: "12 January 2027", text: "Results to be declared on 12 January 2027.", tone: "plain" },
  ] as const;

  return (
    <>
      {/* 1 · Hero with two paths + stat strip */}
      <section className="relative overflow-hidden bg-tejas-ivory" aria-labelledby="hero-heading">
        <div className="pointer-events-none absolute inset-0 tejas-pattern opacity-70" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:px-8 lg:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-tejas-saffron">TEJAS Olympiad 2026–27</p>
            <h1 id="hero-heading" className="mt-3 text-balance text-4xl font-bold tracking-tight text-tejas-blue sm:text-5xl lg:text-6xl">
              Find your spark...
            </h1>
            <p className="mt-4 text-xl font-medium text-tejas-ink sm:text-2xl">
              Discover your talent. Explore your potential. Build your future.
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-tejas-muted">
              Talent Exploration for Junior Aspiring Scholars. Mathematics and English for Classes 3–10, and Future Tech for Classes 6–10, organised by the Department of Holistic Education (DHE), VBITR, Kurukshetra.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2" role="group" aria-label="Choose your path">
              <div className="rounded-2xl bg-white p-5 shadow-tejas ring-1 ring-tejas-border">
                <School className="h-6 w-6 text-tejas-saffron" aria-hidden />
                <h2 className="mt-2 text-lg font-bold text-tejas-ink">I am a school</h2>
                <p lang="hi" className="font-hindi text-tejas-muted">मैं स्कूल हूँ</p>
                <Link href="/schools/register" className="mt-4 block">
                  <Button size="lg" className="w-full">Register your school</Button>
                </Link>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-tejas ring-1 ring-tejas-border">
                <Users className="h-6 w-6 text-tejas-saffron" aria-hidden />
                <h2 className="mt-2 text-lg font-bold text-tejas-ink">I am a parent or student</h2>
                <p lang="hi" className="font-hindi text-tejas-muted">मैं अभिभावक / विद्यार्थी हूँ</p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link href="/learn">
                    <Button size="lg" variant="outline" className="w-full">E-book · ₹49</Button>
                  </Link>
                  <Link href="/syllabus">
                    <Button size="lg" variant="outline" className="w-full">Syllabus · पाठ्यक्रम</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div>
            <img
              src="/home/hero-learning.jpg"
              alt="Illustration of an Indian classroom, with a teacher and students writing at wooden desks"
              width={1280}
              height={720}
              className="aspect-video w-full rounded-3xl object-cover shadow-tejas-lg ring-1 ring-tejas-border"
            />
          </div>
        </div>

        <div className="relative border-y border-tejas-border bg-white">
          <dl className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-tejas-border px-4 sm:px-6 md:grid-cols-4 lg:px-8">
            {[
              [pastEnglishOlympiad2025.totalStudents.toLocaleString("en-IN"), "students in 2025"],
              [String(pastEnglishOlympiad2025.totalSchools), "schools in 2025"],
              ["3", "streams in 2026–27"],
              ["₹49", "e-book per stream"],
            ].map(([value, label]) => (
              <div key={label} className="px-3 py-4 text-center md:py-5">
                <dd className="text-2xl font-bold text-tejas-blue sm:text-3xl">{value}</dd>
                <dt className="mt-1 text-sm text-tejas-muted">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2 · Three streams */}
      <section className="bg-tejas-ivory py-14 md:py-20" aria-labelledby="streams-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="streams-heading" className="text-3xl font-bold tracking-tight text-tejas-ink md:text-4xl">Three Olympiad streams</h2>
          <p className="mt-3 max-w-2xl text-base text-tejas-muted">Each stream has its own examination day. A school chooses the stream for each student.</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {streams.map((stream) => (
              <article key={stream.href} className="flex flex-col overflow-hidden rounded-3xl border border-tejas-border bg-white shadow-tejas">
                <img src={stream.image} alt={stream.alt} width={1000} height={750} className="aspect-[4/3] w-full object-cover" />
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-bold text-tejas-blue">
                    <Link href={stream.href} className="hover:text-tejas-saffron">{stream.title}</Link>
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-tejas-muted">{stream.text}</p>
                  <p className="mt-4 text-sm font-semibold text-tejas-ink">{stream.classes}</p>
                  <p className="text-sm text-tejas-saffron">{stream.when}</p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link href={stream.syllabusHref}>
                      <Button variant="outline" className="w-full">Syllabus</Button>
                    </Link>
                    <Link href="/learn">
                      <Button variant="outline" className="w-full">E-book ₹49</Button>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3 · Why TEJAS (≤3 cards) */}
      <section className="bg-white py-14 md:py-16" aria-labelledby="why-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="why-heading" className="text-3xl font-bold tracking-tight text-tejas-ink md:text-4xl">Why TEJAS Olympiad?</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {reasons.map((item) => (
              <li key={item.title} className="rounded-2xl border border-tejas-border bg-tejas-ivory p-5">
                <item.icon className="h-6 w-6 text-tejas-saffron" aria-hidden />
                <h3 className="mt-3 text-lg font-bold text-tejas-ink">{item.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-tejas-muted">{item.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-base text-tejas-muted">
            A student whose school is not registering can use{" "}
            <Link href="/schools/register/individual" className="font-semibold text-tejas-blue underline">individual registration</Link>.
          </p>
        </div>
      </section>

      {/* 4 · One timeline: process + dates */}
      <section className="bg-tejas-ivory py-14 md:py-20" aria-labelledby="timeline-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="timeline-heading" className="text-3xl font-bold tracking-tight text-tejas-ink md:text-4xl">How it works and when</h2>
          <p className="mt-3 max-w-2xl text-base text-tejas-muted">{registrationClosesDisplay().en}.</p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {timeline.map((item, index) => (
              <li
                key={item.label}
                className={
                  item.tone === "blue"
                    ? "rounded-2xl bg-tejas-blue p-5 text-white"
                    : "rounded-2xl border border-tejas-border bg-white p-5"
                }
              >
                <span
                  className={
                    item.tone === "blue"
                      ? "flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-sm font-bold"
                      : "flex h-9 w-9 items-center justify-center rounded-full bg-tejas-blue text-sm font-bold text-white"
                  }
                >
                  {index + 1}
                </span>
                <h3 className={item.tone === "blue" ? "mt-3 text-lg font-bold" : "mt-3 text-lg font-bold text-tejas-ink"}>{item.label}</h3>
                <p className={item.tone === "blue" ? "mt-1 text-base font-semibold text-tejas-gold" : "mt-1 text-base font-semibold text-tejas-saffron"}>{item.date}</p>
                <p className={item.tone === "blue" ? "mt-2 text-sm text-white/80" : "mt-2 text-sm text-tejas-muted"}>{item.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-tejas-muted">{currentCycle.felicitation.en}</p>
        </div>
      </section>

      {/* 5 · Be a part (blue CTA) */}
      <section className="bg-tejas-blue py-14 text-white md:py-20" aria-labelledby="join-heading">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-tejas-gold">For schools</p>
            <h2 id="join-heading" className="mt-3 text-3xl font-bold md:text-4xl">Be a part of TEJAS Olympiad 2026–27</h2>
            <p className="mt-4 text-lg text-white/85">Give your students an opportunity to explore their abilities, strengthen their skills and discover their potential.</p>
            <p className="mt-3 text-base text-white/75">
              The school collects ₹150 for each student-stream, retains ₹30, and remits ₹120. The ₹49 e-book is a separate purchase made by the parent or student.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/schools/register">
              <Button size="lg" className="w-full sm:w-auto">Register your school</Button>
            </Link>
            <Link href="/faq">
              <Button variant="outline" size="lg" className="w-full border-white/40 text-white hover:bg-white/10 sm:w-auto">Registration Guidelines</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6 · Recognition 2025 */}
      <section className="bg-tejas-ivory py-14 md:py-20" aria-labelledby="recognition-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="recognition-heading" className="text-3xl font-bold tracking-tight text-tejas-ink md:text-4xl">Recognition from the 2025 English Olympiad</h2>
          <p className="mt-3 max-w-2xl text-base text-tejas-muted">Overall first places in the 1st DHE English Olympiad. These are not results for TEJAS 2026–27.</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {recognised.map((entry) => (
              <li key={entry.id} className="rounded-2xl border border-tejas-border bg-white p-5">
                <p className="text-sm font-semibold uppercase tracking-widest text-tejas-saffron">{entry.achievement.en}</p>
                <p className="mt-2 text-xl font-bold text-tejas-blue">{entry.name}</p>
                <p className="mt-1 text-base text-tejas-muted">{entry.school}</p>
              </li>
            ))}
          </ul>
          <Link href="/hall-of-fame" className="mt-6 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-tejas-blue hover:text-tejas-saffron">
            Hall of Fame <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* 7 · FAQ */}
      <div className="bg-white">
        <FAQSection
          items={previewFaqs}
          title="Questions schools ask first"
          subtitle="Registration, streams, and the examination format."
        />
        <div className="pb-16 text-center">
          <Link href="/faq" className="inline-flex min-h-11 items-center gap-2 font-semibold text-tejas-saffron hover:underline">
            Read all questions <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </>
  );
}
