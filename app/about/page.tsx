import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { FadeIn } from "@/components/shared/FadeIn";
import { FeatureGrid } from "@/components/shared/FeatureGrid";
import { QuoteCard } from "@/components/shared/QuoteCard";
import { TejasEmblem } from "@/components/brand/TejasEmblem";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/config/seo";
import { brand } from "@/design-system/tokens";
import { brandContent } from "@/content/brand";
import { currentCycle, pastEnglishOlympiad2025 } from "@/content/current-cycle";
import { BookOpen, Brain, Shield, Lightbulb, Users } from "lucide-react";
import { OfficialDocumentsSection } from "@/components/shared/OfficialDocumentsSection";

export const metadata = createMetadata({
  title: "About TEJAS",
  description:
    "About TEJAS Olympiad — run by the Department of Holistic Education (DHE): subjects, classes, exam dates, awards and organisers.",
  path: "/about",
});

const pillars = [
  {
    icon: BookOpen,
    title: "Bharatiya Knowledge + Modern Education",
    description: "Integrating contemporary education with rich knowledge traditions, ethical values, and life skills.",
  },
  {
    icon: Brain,
    title: "Concept-Based Assessment",
    description: "Logical reasoning, analytical thinking, creativity, and real-world application — not rote memorization.",
  },
  {
    icon: Shield,
    title: "Offline OMR exams at your school",
    description: "The examinations are offline OMR exams, conducted at the participating schools. This website is not the examination hall. Online mock tests are practice in the student portal.",
  },
  {
    icon: Lightbulb,
    title: "This cycle, in brief",
    description: "60-minute OMR examinations, class-wise prizes, and an e-certificate for participants. Results on 12 January 2027.",
  },
  {
    icon: Users,
    title: "For participating schools",
    description: "Schools receive question papers and OMR sheets and conduct the exam on campus.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd(),
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "About TEJAS", url: `${siteConfig.url}/about` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About TEJAS Olympiad",
            url: `${siteConfig.url}/about`,
            mainEntity: {
              "@type": "Organization",
              name: brand.parentOrg,
              url: "https://www.dhe.org.in",
              address: currentCycle.address,
              contactPoint: {
                "@type": "ContactPoint",
                email: currentCycle.olympiadEmail,
                telephone: currentCycle.phones[0]?.display,
                contactType: "customer support",
                availableLanguage: ["en"],
              },
            },
          },
        ]}
      />
      <PageHero
        eyebrow="About TEJAS"
        title={brand.name}
        subtitle="A multi-subject Olympiad for Classes 3–10 by the Department of Holistic Education (DHE) — the 2026–27 edition has Mathematics, English and Future Tech."
        primaryCta={{ label: "Explore Olympiads", href: "/olympiads" }}
        secondaryCta={{ label: "Exam dates", href: "/olympiads" }}
      />

      <section className="tejas-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex items-start gap-6">
              <TejasEmblem size="lg" />
              <div className="max-w-3xl">
                <h2 className="text-2xl font-bold text-tejas-ink">From the first DHE Olympiad to TEJAS</h2>
                <ol className="mt-6 space-y-4">
                  <li className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tejas-blue text-xs font-bold text-white">2025</span>
                    <p className="text-base leading-relaxed text-tejas-muted">
                      <strong className="text-tejas-ink">1st DHE English Olympiad</strong> — held 13–16 October 2025 with{" "}
                      {pastEnglishOlympiad2025.totalStudents.toLocaleString("en-IN")} students from{" "}
                      {pastEnglishOlympiad2025.totalSchools} schools.
                    </p>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tejas-saffron text-xs font-bold text-white">2026</span>
                    <p className="text-base leading-relaxed text-tejas-muted">
                      <strong className="text-tejas-ink">TEJAS Olympiad 2026–27</strong> — three subjects: Mathematics and
                      English (Classes 3–10) and Future Tech (Classes 6–10), examined on 9, 10 and 11 December 2026 at
                      participating schools.
                    </p>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tejas-blue text-xs font-bold text-white">2027</span>
                    <p className="text-base leading-relaxed text-tejas-muted">
                      <strong className="text-tejas-ink">Results</strong> — declared on 12 January 2027.
                    </p>
                  </li>
                </ol>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="tejas-section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title="What Makes TEJAS Different?" subtitle="Offline OMR examinations at your school, class-wise prizes and e-certificates." />
          </FadeIn>
          <FeatureGrid items={pillars} columns={3} />
        </div>
      </section>

      <OfficialDocumentsSection />

      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <p className="rounded-xl border border-tejas-border bg-tejas-ivory px-4 py-3 text-sm text-tejas-muted">
          E-book access is ₹49 per stream (subject), through the student portal — separate from the school
          registration fee described in the invitation.
        </p>
      </section>

      <section className="tejas-section bg-tejas-blue text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <QuoteCard
              quote={brandContent.vision.en}
              author="Our Vision"
              role={`${brand.parentOrg} (DHE)`}
              className="max-w-4xl mx-auto border-white/10 bg-white/5 [&_p]:text-white/90 [&_span]:text-tejas-gold"
            />
          </FadeIn>
        </div>
      </section>

      <section className="tejas-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <FadeIn>
              <h2 className="text-2xl font-bold text-tejas-ink">For Outstanding Students</h2>
              <ul className="mt-4 space-y-3 text-tejas-muted">
                <li>TEJAS Mathematics and TEJAS English for Classes 3–10, and TEJAS Future Tech for Classes 6–10</li>
                <li>Hall of Fame names are from the 1st DHE English Olympiad in 2025, not from TEJAS Olympiad 2026–27</li>
                <li>Class prizes are listed on each Olympiad page. Scholarship amounts have not been announced.</li>
              </ul>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="text-2xl font-bold text-tejas-ink">For Schools</h2>
              <ul className="mt-4 space-y-3 text-tejas-muted">
                <li>School registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026. Results to be declared on 12 January 2027.</li>
                <li>The registration fee is ₹150 per student per stream. The school retains ₹30 and remits ₹120.</li>
                <li>The registration form collects the registration fee only. The ₹49 e-book is a separate payment.</li>
              </ul>
            </FadeIn>
          </div>
        </div>
      </section>
    </>
  );
}
