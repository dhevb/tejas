import { siteConfig } from "@/config/seo";
import { brand } from "@/design-system/tokens";
import {
  CONTENT_LAST_UPDATED_ON,
  REGISTRATION_OPENS_ON,
  REGISTRATION_REMAINS_OPEN,
  currentCycle,
} from "@/content/current-cycle";
import { FEE_TOTAL, EBOOK_FEE } from "@/lib/registration/fee";
import type { FAQItem } from "@/types";

const DHE_URL = "https://www.dhe.org.in";

export const ORGANIZATION_ID = `${siteConfig.url}/#organization`;
export const WEBSITE_ID = `${siteConfig.url}/#website`;

function absoluteUrl(pathOrUrl: string): string {
  return pathOrUrl.startsWith("http") ? pathOrUrl : `${siteConfig.url}${pathOrUrl}`;
}

/** Org identity: logo, published address, support contact, DHE parent link. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: brand.name,
    alternateName: brand.fullName,
    url: siteConfig.url,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/brand/tejas-logo.jpg"),
    },
    description: siteConfig.description,
    // Published office address from currentCycle.address ("E7, Orchid Towers, Sector-125, SAS Nagar, Punjab 140301").
    address: {
      "@type": "PostalAddress",
      streetAddress: "E7, Orchid Towers, Sector-125",
      addressLocality: "SAS Nagar",
      addressRegion: "Punjab",
      postalCode: "140301",
      addressCountry: "IN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: currentCycle.academicEnquiries,
        telephone: currentCycle.phones[0].tel,
        areaServed: "IN",
        availableLanguage: ["en", "hi"],
      },
    ],
    sameAs: [DHE_URL],
    // TODO(owner): foundingDate — the owner has not supplied an approved founding date for the TEJAS programme.
    // Add `foundingDate: "YYYY"` here only once confirmed. Do not guess.
    parentOrganization: {
      "@type": "Organization",
      name: brand.parentOrg,
      url: DHE_URL,
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: brand.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: ["en-IN", "hi-IN"],
    publisher: { "@id": ORGANIZATION_ID },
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

/** WebPage node with dateModified (defaults to the site-wide content review date). */
export function webPageJsonLd({
  name,
  description,
  path,
  type = "WebPage",
  dateModified = CONTENT_LAST_UPDATED_ON,
}: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "AboutPage" | "CollectionPage";
  dateModified?: string;
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    name,
    description,
    url,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    dateModified,
  };
}

/**
 * Event schema for a TEJAS Olympiad stream (replaces the old Course schema — these are
 * examinations on a fixed date, not courses). Dates come from content/current-cycle.ts.
 * Only the calendar day is published, so startDate/endDate are date-only.
 */
export function olympiadEventJsonLd({
  name,
  description,
  url,
  examDate,
  grades,
}: {
  name: string;
  description: string;
  url: string;
  /** ISO date from EXAM_DATE_BY_STREAM. */
  examDate: string;
  grades: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${name} Olympiad 2026–27 (${grades})`,
    description,
    url,
    startDate: examDate,
    endDate: examDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "en-IN",
    location: {
      "@type": "Place",
      name: "Participating schools (offline examination at the registered school)",
      address: { "@type": "PostalAddress", addressCountry: "IN" },
    },
    image: [absoluteUrl("/opengraph-image")],
    organizer: {
      "@type": "Organization",
      name: brand.parentOrg,
      url: DHE_URL,
    },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(currentCycle.registrationHref),
      price: String(FEE_TOTAL),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      validFrom: REGISTRATION_OPENS_ON,
      // Registration remains open until the owner issues closing instructions (PR #88).
      // Omit validThrough while REGISTRATION_REMAINS_OPEN so schema does not imply a hard close.
      ...(REGISTRATION_REMAINS_OPEN ? {} : {}),
    },
  };
}

/** Product schema for the ₹49-per-stream e-book + mock tests offer on /learn. No reviews or ratings. */
export function ebookProductJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "TEJAS Olympiad e-book and mock tests (per stream)",
    description:
      "Digital e-book and five mock tests for one TEJAS Olympiad stream, opened in the student portal after payment is verified.",
    url: absoluteUrl("/learn"),
    image: absoluteUrl("/opengraph-image"),
    brand: { "@type": "Brand", name: brand.name },
    category: "Educational e-book and practice tests",
    offers: {
      "@type": "Offer",
      url: absoluteUrl("/learn"),
      price: String(EBOOK_FEE),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      seller: { "@id": ORGANIZATION_ID },
    },
  };
}
