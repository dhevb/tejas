import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeader } from "@/components/shared/SectionHeader";

export const metadata = createMetadata({
  title: "How Mock Tests Work — 90 Tests, ₹49 per Stream",
  description:
    "How TEJAS mock tests work: 90 online mock tests (5 per e-book) in the student portal, ₹49 per stream. Rules, class coverage and how to start.",
  path: "/prepare/mock-tests",
});

const streams = [
  { name: "TEJAS English", classes: "Classes 3–10", href: "/olympiads/english" },
  { name: "TEJAS Mathematics", classes: "Classes 3–10", href: "/olympiads/mathematics" },
  { name: "TEJAS Future Tech", classes: "Book 1 = Classes 6–8 · Book 2 = Classes 9–10", href: "/olympiads/technology" },
] as const;

/** Master List F2: how mock tests work — facts and rules from the portal. */
export default function MockTestsPage() {
  return (
    <>
      <PageHero
        eyebrow="Mock Tests"
        title="How mock tests work"
        subtitle="90 online mock tests — 5 with every e-book — in the student portal. ₹49 per stream, which includes the e-book and its 5 mock tests."
        primaryCta={{ label: "Create student account", href: "/learn/register" }}
        secondaryCta={{ label: "Student login", href: "/learn/login" }}
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title="Before you start a mock test" subtitle="The rules are the same for every mock test." />
          </FadeIn>
          <div className="max-w-3xl rounded-2xl border border-tejas-gold/40 bg-tejas-gold/10 p-6">
            <p className="text-base leading-relaxed text-tejas-ink">
              25 questions · 30 minutes · one attempt · answer every question before submitting · do not close the
              page, switch device or let the phone lock · score and answer key appear after submit.
            </p>
          </div>

          <FadeIn>
            <SectionHeader title="Choose your stream" subtitle="Mock tests open from the student portal for your class and stream." />
          </FadeIn>
          <div className="grid gap-6 sm:grid-cols-3">
            {streams.map((stream) => (
              <article key={stream.name} className="rounded-2xl border border-tejas-border bg-white p-6 shadow-tejas">
                <h3 className="text-lg font-bold text-tejas-blue">{stream.name}</h3>
                <p className="mt-2 text-sm text-tejas-muted">{stream.classes}</p>
                <p className="mt-2 text-sm text-tejas-muted">5 mock tests with the e-book · ₹49 per stream</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/learn" className="text-sm font-semibold text-tejas-blue hover:text-tejas-saffron">
                    Open in the student portal
                  </Link>
                  <Link href={stream.href} className="text-sm font-semibold text-tejas-blue hover:text-tejas-saffron">
                    Subject page
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-tejas-border bg-white shadow-tejas">
            <table className="min-w-full text-left text-sm">
              <caption className="sr-only">Which classes each stream covers</caption>
              <thead className="bg-tejas-ivory text-tejas-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Stream</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Classes</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Mock tests</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-tejas-border"><th scope="row" className="px-4 py-3 font-medium">English</th><td className="px-4 py-3">Classes 3–10</td><td className="px-4 py-3">5 per e-book · 40 total</td></tr>
                <tr className="border-t border-tejas-border"><th scope="row" className="px-4 py-3 font-medium">Mathematics</th><td className="px-4 py-3">Classes 3–10</td><td className="px-4 py-3">5 per e-book · 40 total</td></tr>
                <tr className="border-t border-tejas-border"><th scope="row" className="px-4 py-3 font-medium">Future Tech Book 1</th><td className="px-4 py-3">Classes 6–8</td><td className="px-4 py-3">5 per e-book</td></tr>
                <tr className="border-t border-tejas-border"><th scope="row" className="px-4 py-3 font-medium">Future Tech Book 2</th><td className="px-4 py-3">Classes 9–10</td><td className="px-4 py-3">5 per e-book</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-tejas-muted">90 mock tests in total across the 18 e-books.</p>
        </div>
      </section>
    </>
  );
}
