import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";
import { CONTENT_LAST_UPDATED_ON } from "@/content/current-cycle";

/** Fixed content-review stamp so sitemap lastModified does not change every request. */
const RELEASE_DATE = new Date(`${CONTENT_LAST_UPDATED_ON}T00:00:00.000Z`);

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const staticRoutes = [
    "",
    "/about",
    "/about/tejas-olympiad",
    "/olympiads",
    "/olympiads/mathematics",
    "/olympiads/english",
    "/olympiads/technology",
    "/prepare",
    "/prepare/mock-tests",
    "/prepare/ebook",
    "/learn",
    "/learn/register",
    "/syllabus",
    "/syllabus/english",
    "/syllabus/mathematics",
    "/syllabus/technology",
    "/resources",
    "/documents",
    "/schools/register",
    "/schools/register/individual",
    "/rankings",
    "/hall-of-fame",
    "/scholarships",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/results",
  ];

  return staticRoutes.map((path) => ({
    url: `${base}${path}`,
    lastModified: RELEASE_DATE,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path.startsWith("/syllabus") ? 0.9 : 0.8,
  }));
}
