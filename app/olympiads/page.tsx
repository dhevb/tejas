import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { OlympiadCard } from "@/components/shared/OlympiadCard";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { getActiveOlympiads } from "@/data/olympiads";

export const metadata = createMetadata({
  title: "Olympiads",
  description: "TEJAS English and TEJAS Mathematics for Classes 3–10, and TEJAS Future Tech for Classes 6–10, in TEJAS Olympiad 2026–27.",
  path: "/olympiads",
});

export default function OlympiadsPage() {
  const active = getActiveOlympiads();

  return (
    <>
      <PageHero
        eyebrow="Olympiads"
        title="National Olympiad Series"
        subtitle="TEJAS Mathematics and English for Classes 3–10. TEJAS Future Tech for Classes 6–10. Results to be declared on 12 January 2027."
        primaryCta={{ label: "Register your school", href: "/schools/register" }}
        secondaryCta={{ label: "Prepare Hub", href: "/prepare" }}
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader
              eyebrow="TEJAS Olympiad 2026–27"
              title="Active Olympiad Streams"
              subtitle="Mathematics 9 December, English 10 December, Future Tech 11 December 2026. Examinations are offline at the participating schools."
            />
          </FadeIn>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((o, i) => (
              <FadeIn key={o.slug} delay={i * 0.04}>
                <OlympiadCard {...o} status="active" registrationOpen={false} />
              </FadeIn>
            ))}
          </div>
          <p className="mt-12 text-center text-sm text-tejas-muted">
            More subjects will be added in future editions.
          </p>
        </div>
      </section>
    </>
  );
}
