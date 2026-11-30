import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { FadeIn } from "@/components/shared/FadeIn";
import { FeatureGrid } from "@/components/shared/FeatureGrid";
import { TejasEmblem } from "@/components/brand/TejasEmblem";
import { JsonLd } from "@/components/seo/JsonLd";
import Link from "next/link";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { organizationJsonLd, breadcrumbJsonLd, webPageJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/config/seo";
import { brand } from "@/design-system/tokens";
import { brandContent } from "@/content/brand";
import { BookOpen, Brain, Shield, Lightbulb, Users } from "lucide-react";

const aboutTitle = "About TEJAS Olympiad 2026–27 | Department of Holistic Education (DHE)";
const aboutDescription =
  "About TEJAS Olympiad 2026–27 by the Department of Holistic Education (DHE), Vidya Bharti Institute of Training & Research Trust.";

export const metadata = createMetadata({
  title: aboutTitle,
  titleAbsolute: true,
  description: aboutDescription,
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
    title: "Offline exams, online practice",
    description: "The examinations are offline at participating schools. Students can practise with the e-book and mock tests in the student portal.",
  },
  {
    icon: Lightbulb,
    title: "Innovation & Entrepreneurship",
    description: "Inspiring job creators — nurturing future innovators and entrepreneurs.",
  },
  {
    icon: Users,
    title: "Opportunities for Schools",
    description: "School registration for TEJAS Olympiad 2026–27, with Mathematics, English, and Future Tech.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd(),
          webPageJsonLd({ name: aboutTitle, description: aboutDescription, path: "/about", type: "AboutPage" }),
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "About TEJAS", url: `${siteConfig.url}/about` },
          ]),
        ]}
      />
      <PageHero
        eyebrow="About"
        title="About TEJAS Olympiad 2026–27"
        subtitle={`${brand.fullName} — organised by the ${brand.parentOrg}. Standalone. Long-term. National.`}
        primaryCta={{ label: "Explore Olympiads", href: "/olympiads" }}
        secondaryCta={{ label: "Register your school", href: "/schools/register" }}
      />

      <section className="tejas-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex items-start gap-6">
              <TejasEmblem size="lg" />
              <div className="max-w-3xl">
                <h2 className="text-2xl font-bold text-tejas-ink">The Movement</h2>
                <p className="mt-4 text-lg text-tejas-muted leading-relaxed">{brandContent.movement.en}</p>
                <p className="mt-4 font-hindi text-tejas-muted">{brandContent.movement.hi}</p>
                <p className="mt-6 text-lg text-tejas-muted leading-relaxed">
                  While some activities were previously organized under the Shiksha Mahakumbh Abhiyan,
                  TEJAS is a <strong className="text-tejas-ink">standalone, long-term national initiative</strong> with
                  its own identity, vision, and mission — the flagship talent development platform of DHE.
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="tejas-section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title="What Makes TEJAS Different?" subtitle="Beyond rankings and certificates — a comprehensive ecosystem." />
          </FadeIn>
          <FeatureGrid items={pillars} columns={3} />
        </div>
      </section>

      {/* TODO(owner): D4 vision statement — restore a vision section when text is confirmed. */}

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
                <li>School registration opened on 3 November 2026. Late registration remains available through the published form. Results to be declared on 12 January 2027.</li>
                <li>The registration fee is ₹150 per student per stream. The school retains ₹30 and remits ₹120.</li>
                <li>The registration form collects the registration fee only. Printed books and the ₹49 e-book are separate payments.</li>
              </ul>
            </FadeIn>
          </div>
          <p className="mt-8 text-sm text-tejas-muted">
            Quick facts, dates and fees:{" "}
            <Link href="/about/tejas-olympiad" className="font-semibold text-tejas-blue underline">
              TEJAS Olympiad 2026–27 at a glance
            </Link>
            .
          </p>
          <LastUpdated className="mt-4" />
        </div>
      </section>
    </>
  );
}
