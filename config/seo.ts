import type { Metadata } from "next";
import { brand } from "@/design-system/tokens";

const defaultDescription =
  "TEJAS — Bharat's National Talent Development Ecosystem by the Department of Holistic Education. Olympiads, assessments, scholarships, and learning pathways for students across Bharat.";

export const siteConfig = {
  name: brand.name,
  fullName: brand.fullName,
  description: defaultDescription,
  url: brand.url,
  ogImage: "/opengraph-image",
  locale: "en_IN",
  alternateLocale: "hi_IN",
} as const;

export function createMetadata({
  title,
  description = defaultDescription,
  path = "",
  noIndex = false,
  titleAbsolute = false,
  ogImage = siteConfig.ogImage,
}: {
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
  /** Use `title` as written (no " | TEJAS" suffix). For keyword-first titles that already carry the brand. */
  titleAbsolute?: boolean;
  /** Path of a route-level opengraph-image (e.g. "/olympiads/opengraph-image"). Defaults to the site card. */
  ogImage?: string;
}): Metadata {
  const pageTitle = title
    ? titleAbsolute
      ? title
      : `${title} | ${brand.name}`
    : `${brand.name} — ${brand.fullName}`;
  const url = `${siteConfig.url}${path}`;
  const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

  return {
    title: pageTitle,
    description,
    metadataBase: new URL(siteConfig.url),
    ...(gscVerification && { verification: { google: gscVerification } }),
    alternates: {
      canonical: url,
      languages: {
        en: url,
      },
    },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url,
      title: pageTitle,
      description,
      siteName: brand.name,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${brand.name} — ${brand.fullName}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [ogImage],
    },
    icons: {
      icon: "/brand/tejas-logo.jpg",
      apple: "/brand/tejas-logo.jpg",
    },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
    keywords: [
      "TEJAS",
      "TEJAS Olympiad",
      "talent assessment Bharat",
      "national olympiad",
      "Department of Holistic Education",
      "student olympiad",
      "mock tests",
      "scholarships",
    ],
  };
}
