import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";

/**
 * Public site content is intentionally crawlable, including major AI crawlers.
 * Owner decision (30 Nov 2026): do not block AI crawlers from public pages.
 *
 * Private surfaces stay protected by authentication / app routing — not by robots:
 * - /api/* (APIs)
 * - /learn/* student portal (except marketing entry points already gated in-app)
 * Owner dashboards, payment flows, UTR and personal data remain auth-protected.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/beta",
          "/learn/pay",
          "/learn/dashboard",
          "/learn/staff",
          "/learn/account",
          "/learn/books/",
          "/learn/tests/",
          "/learn/attempts/",
          "/schools/register/review",
        ],
      },
      // Explicit allow entries — do not add new AI-crawler blocks.
      { userAgent: "GPTBot", allow: "/" },
      { userAgent: "ChatGPT-User", allow: "/" },
      { userAgent: "OAI-SearchBot", allow: "/" },
      { userAgent: "ClaudeBot", allow: "/" },
      { userAgent: "Claude-SearchBot", allow: "/" },
      { userAgent: "Claude-User", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      { userAgent: "Google-Extended", allow: "/" },
      { userAgent: "Bytespider", allow: "/" },
      { userAgent: "Bingbot", allow: "/" },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
