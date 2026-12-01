import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { OlympiadCard } from "@/components/shared/OlympiadCard";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { olympiads, getActiveOlympiads } from "@/data/olympiads";
import { registrationRemainsOpen, REGISTRATION_CLOSED_STATUS_MESSAGE } from "@/content/current-cycle";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "Olympiads",
  description: "TEJAS English and TEJAS Mathematics for Classes 3–10, and TEJAS Future Tech for Classes 6–10, in TEJAS Olympiad 2026–27.",
  path: "/olympiads",
});

export default function OlympiadsPage() {
  const active = getActiveOlympiads();
  const comingSoon = olympiads.filter((o) => o.status === "coming-soon");
  const open = registrationRemainsOpen();

  return (
    <>
      <PageHero
        eyebrow="Olympiads"
        title="National Olympiad Series"
        subtitle={
          open
            ? "TEJAS Mathematics and English for Classes 3–10. TEJAS Future Tech for Classes 6–10. Registration remains open until 1:00 PM IST on 1 December 2026. Results to be declared on 12 January 2027."
            : `TEJAS Mathematics and English for Classes 3–10. TEJAS Future Tech for Classes 6–10. ${REGISTRATION_CLOSED_STATUS_MESSAGE} Results to be declared on 12 January 2027.`
        }
        primaryCta={
          open
            ? { label: "School registration", href: "/schools/register" }
            : { label: "Student portal", href: "/learn" }
        }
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

          <FadeIn delay={0.1}>
            <SectionHeader
              className="mt-20"
              eyebrow="Coming soon"
              title="Subjects not open this cycle"
              subtitle="Science, Hindi, Sanskrit, GK, AI, Coding, and Innovation are not part of TEJAS Olympiad 2026–27."
            />
          </FadeIn>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {comingSoon.map((o, i) => (
              <FadeIn key={o.slug} delay={i * 0.04}>
                <OlympiadCard {...o} status="coming-soon" registrationOpen={false} />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
