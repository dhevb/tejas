import { createMetadata, siteConfig } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { OlympiadCard } from "@/components/shared/OlympiadCard";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { getActiveOlympiads } from "@/data/olympiads";
import { registrationRemainsOpen, REGISTRATION_CLOSED_STATUS_MESSAGE } from "@/content/current-cycle";

// Master List G5: cached listing, revalidated periodically.
export const revalidate = 300;

export const metadata = createMetadata({
  title: "TEJAS Olympiad 2026–27 — Mathematics, English, Future Tech",
  description: "TEJAS English and TEJAS Mathematics for Classes 3–10, and TEJAS Future Tech for Classes 6–10, in TEJAS Olympiad 2026–27.",
  path: "/olympiads",
});

const CARD_FACTS =
  "60 min (OMR 10 + 50) · Offline at your school · Prizes ₹3,100 / 2,100 / 1,500 per class · Syllabus PDF · E-book + 5 mock tests (₹49)";

export default function OlympiadsPage() {
  const active = getActiveOlympiads();
  const open = registrationRemainsOpen();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "TEJAS Olympiad 2026–27 streams",
          itemListElement: active.map((o, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: o.name,
            url: `${siteConfig.url}/olympiads/${o.slug}`,
          })),
        }}
      />
      <PageHero
        eyebrow="Olympiads"
        title="TEJAS Olympiad 2026–27 — Mathematics, English, Future Tech"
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
        secondaryCta={{ label: "Syllabus", href: "/syllabus" }}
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
                <OlympiadCard {...o} status="active" registrationOpen={false} facts={CARD_FACTS} />
              </FadeIn>
            ))}
          </div>

          <p className="mt-16 max-w-3xl text-sm leading-relaxed text-tejas-muted">
            Future subjects under consideration: Science, Hindi, Sanskrit, GK, AI, Coding and Innovation — no dates announced.
          </p>
        </div>
      </section>
    </>
  );
}
