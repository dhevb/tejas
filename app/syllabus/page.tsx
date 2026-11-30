import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { LastUpdated } from "@/components/seo/LastUpdated";
import { createMetadata, siteConfig } from "@/config/seo";
import { officialSyllabi } from "@/content/syllabus/official-2026-27";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/seo/json-ld";

const title = "TEJAS Olympiad Syllabus 2026–27: Class-wise Maths, English & Future Tech";
const description =
  "Official TEJAS Olympiad 2026–27 syllabus: English (Classes 3–10), Mathematics (Classes 3–10) and Future Tech (Classes 6–10), with class-wise chapters and exam pattern. Free download.";

export const metadata = createMetadata({
  title,
  titleAbsolute: true,
  description,
  path: "/syllabus",
  ogImage: "/syllabus/opengraph-image",
});

export default function SyllabusIndexPage() {
  return (
    <main>
      <JsonLd
        data={[
          webPageJsonLd({ name: title, description, path: "/syllabus", type: "CollectionPage" }),
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "Syllabus", url: `${siteConfig.url}/syllabus` },
          ]),
        ]}
      />
      <PageHero
        title="TEJAS Olympiad Syllabus 2026–27 · पाठ्यक्रम"
        subtitle="Choose a subject, then your class. English (Classes 3–10), Mathematics (Classes 3–10), Future Tech (Classes 6–10). Content is taken only from the Owner-approved syllabus documents. आधिकारिक पाठ्यक्रम — केवल स्वीकृत दस्तावेज़।"
      />
      <section className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <p className="text-sm text-tejas-muted">
          यह स्कूल ओलंपियाड परीक्षा का पाठ्यक्रम है। ई-बुक खरीद (/learn) अलग प्रक्रिया है।
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {officialSyllabi.map((item) => (
            <Link
              key={item.id}
              href={`/syllabus/${item.id}`}
              className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas transition hover:border-tejas-blue"
            >
              <h2 className="text-lg font-semibold text-tejas-ink">
                {item.id === "english"
                  ? "English — Classes 3–10"
                  : item.id === "mathematics"
                    ? "Mathematics — Classes 3–10"
                    : "Future Tech — Classes 6–10"}
              </h2>
              <p className="mt-1 text-sm text-tejas-muted">{item.titleHi}</p>
              <p className="mt-3 text-sm text-tejas-ink">{item.classRange}</p>
              <p className="mt-4 text-sm font-semibold text-tejas-blue">Open class-wise syllabus →</p>
            </Link>
          ))}
        </div>
        <p className="text-sm text-tejas-muted">
          Olympiad pages:{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/olympiads/mathematics">
            Mathematics
          </Link>
          ,{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/olympiads/english">
            English
          </Link>
          ,{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/olympiads/technology">
            Future Tech
          </Link>
          . School Olympiad registration:{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/schools/register">
            /schools/register
          </Link>
          . Individual e-book purchase:{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/learn/register">
            /learn/register
          </Link>{" "}
          (see the{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/learn">
            e-book and mock tests guide
          </Link>
          ).
        </p>
        <LastUpdated />
      </section>
    </main>
  );
}
