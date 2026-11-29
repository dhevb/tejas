import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/seo";

const disallow = ["/api/", "/learn/", "/beta"];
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
      {
        userAgent: "Bytespider",
        disallow: ["/"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
