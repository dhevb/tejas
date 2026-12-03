import { siteConfig } from "@/config/seo";
import { brand } from "@/design-system/tokens";
import type { FAQItem } from "@/types";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.name,
    alternateName: brand.fullName,
    url: siteConfig.url,
    description: siteConfig.description,
    parentOrganization: {
      "@type": "Organization",
      name: brand.parentOrg,
      url: "https://www.dhe.org.in",
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brand.name,
    url: siteConfig.url,
    description: siteConfig.description,
    publisher: { "@type": "Organization", name: brand.parentOrg },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqJsonLd(items: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/**
 * Master List B9/H8/O2: one Event object per 2026–27 examination.
 * Facts only — dates, offline mode at participating schools, organiser.
 */
export function olympiadEventJsonLd({
  name,
  startDate,
  classes,
  url,
}: {
  name: string;
  startDate: string;
  classes: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name,
    startDate,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: "Participating schools" },
    organizer: { "@type": "Organization", name: brand.parentOrg, url: "https://www.dhe.org.in" },
    description: `${name} — offline OMR examination at participating schools for ${classes}. Duration 60 minutes.`,
    url,
  };
}

export function courseJsonLd({
  name,
  description,
  url,
}: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    url,
    provider: {
      "@type": "Organization",
      name: `${brand.name} — ${brand.parentOrg}`,
      url: siteConfig.url,
    },
  };
}
