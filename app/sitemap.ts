import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";

export const revalidate = 86400;

/**
 * Master List I2/I3/O5/G3: only live, indexable routes are listed, each with a
 * fixed content date (not "now" on every request). Coming-soon Olympiad pages,
 * Retired routes are excluded — they redirect.
 */
const CONTENT_UPDATED = new Date("2026-12-03T00:00:00+05:30");

const staticRoutes = [
  "",
  "/about",
  "/olympiads",
  "/results",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/prepare",
  "/prepare/mock-tests",
  "/learn",
  "/learn/register",
  "/learn/login",
  "/resources",
  "/documents",
  "/schools",
  "/schools/register",
  "/schools/register/individual",
  "/hall-of-fame",
  "/faq",
  "/contact",
  "/syllabus",
  "/syllabus/english",
  "/syllabus/mathematics",
  "/syllabus/technology",
] as const;

const activeOlympiadSlugs = ["mathematics", "english", "technology"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  return [
    ...staticRoutes.map((path) => ({
      url: `${base}${path}`,
      lastModified: CONTENT_UPDATED,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    })),
    ...activeOlympiadSlugs.map((slug) => ({
      url: `${base}/olympiads/${slug}`,
      lastModified: CONTENT_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
