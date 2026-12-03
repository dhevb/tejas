import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";
import { getAllOlympiadSlugs } from "@/content/olympiads";

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const staticRoutes = [
    "",
    "/about",
    "/olympiads",
    "/prepare",
    "/prepare/mock-tests",
    "/learn",
    "/learn/register",
    "/learn/login",
    "/resources",
    "/documents",
    "/schools/register",
    "/schools/register/individual",
    "/rankings",
    "/hall-of-fame",
    "/scholarships",
    "/faq",
    "/contact",
    "/schools",
    "/results",
    "/privacy",
    "/terms",
    "/refund-policy",
  ];

  return [
    ...staticRoutes.map((path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    })),
    ...getAllOlympiadSlugs().map((slug) => ({
      url: `${base}/olympiads/${slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
