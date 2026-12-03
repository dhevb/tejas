import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { FAQAccordion } from "@/components/ui/accordion";
import { FadeIn } from "@/components/shared/FadeIn";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/config/seo";
import { faqItems } from "@/data/faq";

export const metadata = createMetadata({
  title: "FAQ",
  description: "Frequently asked questions about TEJAS olympiads, registration, exams, and results.",
  path: "/faq",
});

/** Master List J2: questions are grouped under category headings with anchors. */
const categoryOrder = ["General", "Olympiads", "Registration", "Exams", "Preparation", "Portal", "Awards", "Results", "Future"] as const;

export default function FAQPage() {
  const categories = categoryOrder.filter((category) => faqItems.some((item) => item.category === category));
  return (
    <>
      <JsonLd
        data={[
          faqJsonLd(faqItems),
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "FAQ", url: `${siteConfig.url}/faq` },
          ]),
        ]}
      />
      <PageHero
        eyebrow="Support"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about TEJAS."
        primaryCta={{ label: "Contact Us", href: "/contact" }}
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-3xl space-y-14 px-4 sm:px-6 lg:px-8">
          {categories.map((category) => (
            <FadeIn key={category}>
              <h2 className="mb-4 text-xl font-bold text-tejas-ink">{category}</h2>
              <FAQAccordion
                items={faqItems
                  .filter((item) => item.category === category)
                  .map((item) => ({ question: item.question, answer: item.answer, id: item.id }))}
              />
            </FadeIn>
          ))}
        </div>
      </section>
    </>
  );
}
