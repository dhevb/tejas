import { ogContentType, ogSize, renderOgCard } from "@/lib/seo/og-card";

export const runtime = "nodejs";
export const alt = "TEJAS Olympiad Syllabus 2026–27: class-wise Mathematics, English and Future Tech";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard({
    heading: "Official Syllabus 2026–27",
    subheading: "Class-wise chapters and exam pattern for Mathematics, English and Future Tech",
    footer: "tejas.dhe.org.in/syllabus",
  });
}
