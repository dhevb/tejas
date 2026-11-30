import { Bilingual } from "@/components/shared/Hindi";
import Link from "next/link";

const SUBJECTS = [
  { href: "/syllabus/english", en: "English — Classes 3–10", hi: "अंग्रेज़ी — कक्षा 3–10" },
  { href: "/syllabus/mathematics", en: "Mathematics — Classes 3–10", hi: "गणित — कक्षा 3–10" },
  { href: "/syllabus/technology", en: "Future Tech — Classes 6–10", hi: "फ्यूचर टेक — कक्षा 6–10" },
] as const;

/** Compact three-choice syllabus strip for landing and portal pages. */
export function SyllabusQuickLinks({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <aside
      className={`rounded-3xl border border-tejas-border bg-white p-4 shadow-tejas sm:p-5 ${className}`}
      aria-label="Syllabus"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-tejas-saffron"><Bilingual text="Syllabus · पाठ्यक्रम" /></p>
          {!compact ? (
            <p className="mt-1 text-sm text-tejas-muted">
              Official 2026–27 Olympiad syllabus. Open a subject, then your class. <Bilingual text="/ आधिकारिक पाठ्यक्रम — विषय चुनें।" />
            </p>
          ) : null}
        </div>
        <Link href="/syllabus" className="text-sm font-semibold text-tejas-blue underline">
          <Bilingual text="All subjects · सभी विषय" />
        </Link>
      </div>
      <div className={`mt-3 grid gap-2 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3"}`}>
        {SUBJECTS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-2xl border border-tejas-border bg-tejas-ivory/60 px-3 py-3 text-sm font-semibold text-tejas-ink transition hover:border-tejas-blue hover:bg-white"
          >
            <span className="block">{item.en}</span>
            <span lang="hi" className="mt-0.5 block text-xs font-medium text-tejas-muted">{item.hi}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
