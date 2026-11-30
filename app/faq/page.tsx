import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { FAQSection } from "@/components/shared/FAQSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { faqJsonLd, breadcrumbJsonLd, webPageJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/config/seo";
import { faqItems } from "@/data/faq";

const title = "TEJAS Olympiad FAQ: Registration, Exam Dates, Fees & Results";
const description =
  "Answers about TEJAS Olympiad 2026–27: which streams are open, how schools register, exam format, awards, the ₹49 e-book and the 12 January 2027 result date.";

export const metadata = createMetadata({
  title,
  titleAbsolute: true,
  description,
  path: "/faq",
});

export default function FAQPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({ name: title, description, path: "/faq" }),
          faqJsonLd(faqItems),
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "FAQ", url: `${siteConfig.url}/faq` },
          ]),
        ]}
      />
      <PageHero
        eyebrow="Support"
        title="TEJAS Olympiad 2026–27: Frequently Asked Questions"
        subtitle="Registration, exam dates, fees, awards and results — everything you need to know about TEJAS."
        primaryCta={{ label: "Contact Us", href: "/contact" }}
      />
      <FAQSection items={faqItems} showHeader={false} />
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <LastUpdated />
      </div>
    </>
  );
}
