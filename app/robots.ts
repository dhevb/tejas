import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";

const disallow = ["/api/", "/learn/", "/beta"];
// /learn/opengraph-image is the public social-preview card for /learn; the rest of /learn/ stays blocked.
const allow = ["/", "/learn$", "/learn/register", "/learn/opengraph-image"];

const aiBots = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Bingbot",
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow,
        disallow,
      },
      ...aiBots.map((userAgent) => ({
        userAgent,
        allow,
        disallow,
      })),
      // BLOCKED — OWNER DECISION D6: do not add Bytespider (or GPTBot/ClaudeBot) disallow
      // until the owner confirms crawler policy. Unapproved site-wide bot blocks are not shipped.
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
