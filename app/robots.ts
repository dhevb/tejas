import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";

const disallow = ["/api/", "/learn/", "/beta", "/verify/", "/results/certificate-specimens"];
const allow = ["/", "/learn$", "/learn/register"];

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
