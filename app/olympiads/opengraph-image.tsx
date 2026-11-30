import { ogContentType, ogSize, renderOgCard } from "@/lib/seo/og-card";

export const runtime = "nodejs";
export const alt = "TEJAS Olympiad 2026–27 streams: Mathematics, English and Future Tech";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard({
    heading: "Mathematics, English & Future Tech",
    subheading: "Exams 9–11 December 2026 · Classes 3–10 (Future Tech Classes 6–10)",
    footer: "tejas.dhe.org.in/olympiads",
  });
}
