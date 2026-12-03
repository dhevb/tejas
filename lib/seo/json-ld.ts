import { siteConfig } from "@/config/seo";
import { brand } from "@/design-system/tokens";
import { currentCycle } from "@/content/current-cycle";
import type { FAQItem } from "@/types";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.name,
    alternateName: brand.fullName,
    url: siteConfig.url,
    description: siteConfig.description,
    logo: `${siteConfig.url}/brand/tejas-logo.jpg`,
    email: currentCycle.olympiadEmail,
    address: {
      "@type": "PostalAddress",
      streetAddress: "E7, Orchid Towers, Sector-125",
      addressLocality: "SAS Nagar",
      addressRegion: "Punjab",
      postalCode: "140301",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: currentCycle.olympiadEmail,
      telephone: currentCycle.phones.map((phone) => phone.tel),
      availableLanguage: ["en"],
    },
    parentOrganization: {
      "@type": "Organization",
      name: brand.parentOrg,
      url: "https://www.dhe.org.in",
    },
  };
}

export function ebookProductJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "TEJAS Olympiad e-book + 5 mock tests (per stream)",
    description:
      "One TEJAS Olympiad e-book and five mock tests for one stream (English, Mathematics or Future Tech), opened in the student portal after payment verification. ₹49 per stream.",
    url: `${siteConfig.url}/learn`,
    brand: { "@type": "Organization", name: brand.name, url: siteConfig.url },
    offers: {
      "@type": "Offer",
      url: `${siteConfig.url}/learn`,
      priceCurrency: "INR",
      price: 49,
      availability: "https://schema.org/InStock",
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
