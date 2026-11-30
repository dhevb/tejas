import { HomeLanding } from "@/features/home/HomeLanding";
import { JsonLd } from "@/components/seo/JsonLd";
import { createMetadata } from "@/config/seo";
import { faqItems } from "@/data/faq";
import { organizationJsonLd, websiteJsonLd, faqJsonLd, webPageJsonLd } from "@/lib/seo/json-ld";

const homeTitle = "TEJAS Olympiad 2026–27 | Maths, English & Future Tech Olympiad";
const homeDescription =
  "TEJAS Olympiad 2026–27: Mathematics and English for Classes 3–10, Future Tech for Classes 6–10. School registration, syllabus, e-book and mock tests by the Department of Holistic Education (DHE).";

export const metadata = createMetadata({
  title: homeTitle,
  titleAbsolute: true,
  description: homeDescription,
  path: "",
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd(),
          websiteJsonLd(),
          webPageJsonLd({ name: homeTitle, description: homeDescription, path: "/" }),
          faqJsonLd(faqItems.slice(0, 6)),
        ]}
      />
      <HomeLanding />
    </>
  );
}
