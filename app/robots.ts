import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";

/**
 * Public site content is intentionally crawlable, including major AI crawlers.
 * Owner decision (30 Nov 2026): do not block AI crawlers from public pages.
 *
 * Private surfaces are Disallowed for * and each named AI crawler group.
 * robots.txt is not a security control — authentication / authorization still apply:
 * - /api/* (APIs)
 * - student portal private routes
 * - payment, account, owner-review surfaces
 */
const PRIVATE_DISALLOW = [
  "/api/",
  "/beta",
  "/preview/",
  "/learn/pay",
  "/learn/dashboard",
  "/learn/staff",
  "/learn/account",
  "/learn/books/",
  "/learn/tests/",
  "/learn/attempts/",
  "/schools/register/review",
] as const;

const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Google-Extended",
  "Bytespider",
  "Bingbot",
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [...PRIVATE_DISALLOW],
      },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: [...PRIVATE_DISALLOW],
      })),
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
