import { RESULT_PAGE_SENTENCE } from "@/content/current-cycle";
import { ogContentType, ogSize, renderOgCard } from "@/lib/seo/og-card";

export const runtime = "nodejs";
export const alt = "TEJAS Olympiad 2026–27 results";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard({
    heading: "Results",
    subheading: RESULT_PAGE_SENTENCE,
    footer: "tejas.dhe.org.in/results",
  });
}
