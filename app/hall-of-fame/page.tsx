import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { HallOfFameCard } from "@/components/shared/HallOfFameCard";
import { CertificatePreview } from "@/components/shared/CertificatePreview";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ComingSoonCard } from "@/components/shared/ComingSoonCard";
import { hallOfFameCategories, getHallOfFameByCategory } from "@/data/hall-of-fame";
import { HOF_SOURCE_NOTE, HOF_SOURCE_PDF, hallOfFameRegistry } from "@/content/hall-of-fame";

export const metadata = createMetadata({
  title: "Hall of Fame",
  description: "Names published from the 1st DHE English Olympiad in 2025. TEJAS Olympiad 2026–27 has no Hall of Fame list yet.",
  path: "/hall-of-fame",
});

export default function HallOfFamePage() {
  const populated = hallOfFameCategories.filter((c) => getHallOfFameByCategory(c.id).length > 0);
  const upcoming = hallOfFameCategories.filter((c) => getHallOfFameByCategory(c.id).length === 0);
  const ownerReviewCount = hallOfFameRegistry.filter((e) => e.achievement.en.includes("[Owner review:")).length;

  return (
    <>
      <PageHero
        eyebrow="Legacy Archive"
        title="Hall of Fame"
        subtitle="These names are from the 1st DHE English Olympiad in 2025. They are not results for TEJAS Olympiad 2026–27."
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-8 text-sm text-tejas-muted">
            {HOF_SOURCE_NOTE} Source:{" "}
            <a className="font-semibold text-tejas-blue underline" href={HOF_SOURCE_PDF}>
              2025 brief report (PDF)
            </a>
            . Overall Level A–E winners (PDF page 5) and school-wise 1st/2nd/3rd tables (PDF page 7) are listed below.
            {ownerReviewCount > 0 ? (
              <>
                {" "}
                {ownerReviewCount} entries are marked for owner review where the PDF print was irregular or incomplete.
              </>
            ) : null}
          </p>
          <FadeIn>
            <CertificatePreview studentName="Kanav Goyal" olympiad="1st DHE English Olympiad" rank="Overall 1st — Level D" edition="2025" />
          </FadeIn>

          {populated.map((cat, catIndex) => {
            const entries = getHallOfFameByCategory(cat.id);
            return (
              <div key={cat.id} className={catIndex === 0 ? "mt-20" : "mt-16"}>
                <FadeIn delay={0.05}>
                  <SectionHeader eyebrow="2025" title={cat.label.en} subtitle={`${entries.length} published names`} />
                </FadeIn>
                <div className={`grid gap-6 ${cat.id === "national" ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-3"}`}>
                  {entries.map((entry, i) => (
                    <FadeIn key={entry.id} delay={Math.min(i, 12) * 0.02}>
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

          {upcoming.length > 0 && (
            <>
              <FadeIn delay={0.1}>
                <SectionHeader
                  className="mt-20"
                  eyebrow="Growing Archive"
                  title="Future Categories"
                  subtitle="These categories have no published names in the 2025 brief report."
                />
              </FadeIn>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((cat) => (
                  <ComingSoonCard
                    key={cat.id}
                    title={cat.label.en}
                    description="No name is listed in this category."
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
