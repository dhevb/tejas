import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { FadeIn } from "@/components/shared/FadeIn";
import { Mail, MapPin, Phone } from "lucide-react";
import { currentCycle } from "@/content/current-cycle";

export const metadata = createMetadata({
  title: "Contact TEJAS Olympiad",
  description:
    "Contact TEJAS Olympiad: email tejas@dhe.org.in, phone +91 99886 90588, or visit E7, Orchid Towers, Sector-125, SAS Nagar, Punjab.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Contact TEJAS Olympiad"
        subtitle="Questions about olympiads, school partnerships, or the student portal."
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <FadeIn>
              <a
                href={`mailto:${currentCycle.olympiadEmail}`}
                className="flex h-full flex-col rounded-2xl border border-tejas-border bg-white p-8 shadow-tejas transition hover:border-tejas-saffron"
              >
                <Mail className="h-8 w-8 text-tejas-saffron" aria-hidden />
                <h2 className="mt-4 text-xl font-bold text-tejas-ink">Email</h2>
                <p className="mt-2 break-all text-tejas-blue underline">{currentCycle.olympiadEmail}</p>
              </a>
            </FadeIn>
            <FadeIn delay={0.05}>
              <div className="flex h-full flex-col rounded-2xl border border-tejas-border bg-white p-8 shadow-tejas">
                <Phone className="h-8 w-8 text-tejas-saffron" aria-hidden />
                <h2 className="mt-4 text-xl font-bold text-tejas-ink">Call</h2>
                <ul className="mt-2 space-y-2">
                  {currentCycle.phones.map((phone) => (
                    <li key={phone.tel}>
                      <a className="text-lg font-semibold text-tejas-blue underline" href={`tel:${phone.tel}`}>
                        {phone.display}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-tejas-muted">
                  {currentCycle.convener.name}, {currentCycle.convener.titles.join("; ")}
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <div className="flex h-full flex-col rounded-2xl border border-tejas-border bg-white p-8 shadow-tejas">
                <MapPin className="h-8 w-8 text-tejas-saffron" aria-hidden />
                <h2 className="mt-4 text-xl font-bold text-tejas-ink">Address</h2>
                <p className="mt-2 text-tejas-muted">{currentCycle.administeredBy.en}</p>
                <p className="mt-2 text-tejas-ink">{currentCycle.address}</p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </>
  );
}
