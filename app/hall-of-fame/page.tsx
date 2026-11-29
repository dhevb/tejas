import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { HallOfFameCard } from "@/components/shared/HallOfFameCard";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { hallOfFameCategories, getHallOfFameByCategory } from "@/data/hall-of-fame";

export const metadata = createMetadata({
  title: "Hall of Fame",
  description: "Names published from the 1st DHE English Olympiad in 2025. TEJAS Olympiad 2026–27 has no Hall of Fame list yet.",
  path: "/hall-of-fame",
});

export default function HallOfFamePage() {
  const populated = hallOfFameCategories.filter((c) => getHallOfFameByCategory(c.id).length > 0);
  return (
    <>
      <PageHero
        eyebrow="Legacy Archive"
        title="Hall of Fame"
        subtitle="These names are from the 1st DHE English Olympiad in 2025, which covered Classes I–X. They are not results for TEJAS Olympiad 2026–27 (Classes 3–10)."
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {populated.map((cat, catIndex) => {
            const entries = getHallOfFameByCategory(cat.id);
            return (
              <div key={cat.id} className={catIndex === 0 ? "mt-20" : "mt-16"}>
                <FadeIn delay={0.05}>
                  <SectionHeader eyebrow="2025" title={cat.label.en} subtitle={cat.label.hi} />
                </FadeIn>
                <div className={`grid gap-6 ${cat.id === "national" ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"}`}>
                  {entries.map((entry, i) => (
                    <FadeIn key={entry.id} delay={i * 0.03}>
                      <HallOfFameCard entry={{
                        id: entry.id,
                        name: entry.name,
                        rank: entry.rank,
                        category: entry.category,
                        olympiad: entry.olympiad.en,
                        state: entry.state,
                        school: entry.school,
                        year: entry.year,
                        achievement: entry.achievement.en,
                      }} />
                    </FadeIn>
                  ))}
                </div>
              </div>
            );
          })}

          {/* TODO(owner): add 2026–27 toppers only after results are declared on 12 January 2027. */}
        </div>
      </section>
    </>
  );
}
