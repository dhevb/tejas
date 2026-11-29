import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  serverExternalPackages: ["xlsx", "tesseract.js", "tesseract.js-core"],
  // Include tessdata + WASM cores; Next tracing otherwise omits dynamically opened .wasm files.
  outputFileTracingIncludes: {
    "/api/register/*/payment": ["./vendor/tessdata/**/*", "./node_modules/tesseract.js-core/**/*"],
    "/api/learn/pay": ["./vendor/tessdata/**/*", "./node_modules/tesseract.js-core/**/*"],
    "/api/register/ocr-probe": ["./vendor/tessdata/**/*", "./node_modules/tesseract.js-core/**/*"],
  },
  async redirects() {
    return [
      { source: "/olympiads/future-tech", destination: "/olympiads/technology", permanent: false },
      { source: "/beta", destination: "/contact", permanent: true },
      { source: "/olympiads/science", destination: "/olympiads", permanent: true },
      { source: "/olympiads/hindi", destination: "/olympiads", permanent: true },
      { source: "/olympiads/sanskrit", destination: "/olympiads", permanent: true },
      { source: "/olympiads/gk", destination: "/olympiads", permanent: true },
      { source: "/olympiads/general-knowledge", destination: "/olympiads", permanent: true },
      { source: "/olympiads/ai", destination: "/olympiads", permanent: true },
      { source: "/olympiads/coding", destination: "/olympiads", permanent: true },
      { source: "/olympiads/innovation", destination: "/olympiads", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Content-Type",
            value: "application/xml; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain; charset=utf-8",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Content-Security-Policy-Report-Only",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com",
              "font-src 'self' data:",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.google-analytics.com https://www.googletagmanager.com",
              "frame-src 'self' blob:",
              "worker-src 'self' blob:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
