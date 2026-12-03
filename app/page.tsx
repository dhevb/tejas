import { createMetadata } from "@/config/seo";
import { HomeLanding } from "@/features/home/HomeLanding";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqItems } from "@/data/faq";
import { organizationJsonLd, websiteJsonLd, faqJsonLd, olympiadEventJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/config/seo";

export const metadata = createMetadata({
  title: "TEJAS Olympiad 2026–27 — Mathematics, English & Future Tech",
  description:
    "TEJAS Olympiad 2026–27 by DHE — Maths & English (Classes 3–10), Future Tech (6–10). Exams 9–11 Dec 2026; results 12 Jan 2027.",
  path: "",
});

// Master List B8: cache the homepage and revalidate periodically instead of
// rendering it dynamically on every request.
export const revalidate = 300;

export default function HomePage() {
  const events = [
    olympiadEventJsonLd({
      name: "TEJAS Mathematics Olympiad 2026–27",
      startDate: "2026-12-09",
      classes: "Classes 3–10",
      url: `${siteConfig.url}/olympiads/mathematics`,
    }),
    olympiadEventJsonLd({
      name: "TEJAS English Olympiad 2026–27",
      startDate: "2026-12-10",
      classes: "Classes 3–10",
      url: `${siteConfig.url}/olympiads/english`,
    }),
    olympiadEventJsonLd({
      name: "TEJAS Future Tech Olympiad 2026–27",
      startDate: "2026-12-11",
      classes: "Classes 6–10",
      url: `${siteConfig.url}/olympiads/technology`,
    }),
  ];
  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd(), faqJsonLd(faqItems.slice(0, 6)), ...events]} />
      <HomeLanding />
    </>
  );
}
