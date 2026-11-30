import { ogContentType, ogSize, renderOgCard } from "@/lib/seo/og-card";

export const runtime = "nodejs";
export const alt = "TEJAS Olympiad e-book and mock tests, ₹49 per stream";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard({
    heading: "E-book & Mock Tests",
    // "Rs." not the rupee sign: next/og would try to download a font for ₹ at build time.
    subheading: "Rs. 49 per stream · five mock tests per e-book · parent guide",
    footer: "tejas.dhe.org.in/learn",
  });
}
