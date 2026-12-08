import type { LocalizedString } from "./types";
import {
  isOlympiadRegistrationOpen,
  REGISTRATION_CLOSED_MESSAGE,
  REGISTRATION_CUTOFF_AT_ISO,
} from "@/lib/registration/registration-window";

/** Registration opened on this date. */
export const REGISTRATION_OPENS_ON = "2026-11-03";
export const REGISTRATION_OPENS_LABEL = "3 November 2026";
/**
 * Brochure originally printed a 30 November window end.
 * Kept as a historical brochure date only — live acceptance uses REGISTRATION_CUTOFF_AT_ISO (1 Dec 2026, 1:00 PM IST).
 */
export const REGISTRATION_CLOSES_ON = "2026-11-30";
export const REGISTRATION_CLOSES_SHORT = "30 Nov";
export const REGISTRATION_CLOSES_LABEL = "30 November 2026";

/** Absolute IST cutoff for new school + individual Olympiad registrations. */
export const REGISTRATION_CUTOFF_AT = REGISTRATION_CUTOFF_AT_ISO;
export const REGISTRATION_CLOSED_STATUS_MESSAGE = REGISTRATION_CLOSED_MESSAGE;

/** Live check — always prefer this over a frozen boolean in request handlers. */
export function registrationRemainsOpen(now: Date | number = new Date()): boolean {
  return isOlympiadRegistrationOpen(now);
}

/**
 * @deprecated Build/module evaluation can freeze this. Use registrationRemainsOpen() in APIs/UI.
 * Kept as a live getter alias for older imports.
 */
export const REGISTRATION_REMAINS_OPEN = registrationRemainsOpen();

export function registrationOpenStatusLabel(now: Date | number = new Date()): string {
  return registrationRemainsOpen(now) ? "Registration remains open" : REGISTRATION_CLOSED_MESSAGE;
}

export function registrationOpenStatusDetail(now: Date | number = new Date()): string {
  return registrationRemainsOpen(now)
    ? "Opened on 3 November 2026 and remains open until 1:00 PM IST on 1 December 2026."
    : "Registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026.";
}

export function registrationStatusCopy(now: Date | number = new Date()): LocalizedString {
  if (registrationRemainsOpen(now)) {
    return {
      en: "Registration opened on 3 November 2026 and remains open until 1:00 PM IST on 1 December 2026.",
      hi: "पंजीकरण 3 नवंबर 2026 को खुला और 1 दिसंबर 2026 दोपहर 1:00 IST तक खुला रहेगा।",
    };
  }
  return {
    en: REGISTRATION_CLOSED_MESSAGE,
    hi: "पंजीकरण अब बंद है।",
  };
}

/** Convenience aliases evaluated at import (prefer the functions above for request-time UI). */
export const REGISTRATION_OPEN_STATUS_LABEL = registrationOpenStatusLabel();
export const REGISTRATION_OPEN_STATUS_DETAIL = registrationOpenStatusDetail();

/** Owner-approved result declaration date for TEJAS Olympiad 2026–27. */
export const RESULT_ANNOUNCEMENT_ON = "2027-01-12";
export const RESULT_PAGE_SENTENCE = "Results to be declared on 12 January 2027";

/** Current TEJAS Olympiad 2026–27, as printed in the approved brochure. */
export const currentCycle = {
  editionSlug: "tejas-2026-27",
  editionName: {
    en: "TEJAS Olympiad 2026–27",
    hi: "TEJAS ओलंपियाड 2026–27",
  } satisfies LocalizedString,
  editionYear: 2026,
  independenceNote: {
    en: "TEJAS Olympiad 2026–27 is conducted in the 6th Edition of Shiksha Mahakumbh. It is organised by the Department of Holistic Education (DHE), Vidya Bharti Institute of Training & Research Trust (VBITR), Kurukshetra.",
    hi: "TEJAS ओलंपियाड 2026–27 शिक्षा महाकुंभ के 6वें संस्करण में आयोजित है। आयोजक समग्र शिक्षा विभाग (DHE), विद्या भारती इंस्टिट्यूट ऑफ ट्रेनिंग एंड रिसर्च ट्रस्ट (VBITR), कुरुक्षेत्र है।",
  } satisfies LocalizedString,
  activeStreams: ["english", "mathematics", "technology"] as const,
  grades: {
    en: "Classes 3–10",
    hi: "कक्षा 3–10",
  } satisfies LocalizedString,
  /** Prefer registrationStatusCopy() for request-time acceptance messaging. */
  registrationStatus: {
    en: "Registration opened on 3 November 2026. New school and individual registrations close at 1:00 PM IST on 1 December 2026.",
    hi: "पंजीकरण 3 नवंबर 2026 को खुला। नए विद्यालय और व्यक्तिगत पंजीकरण 1 दिसंबर 2026 दोपहर 1:00 IST पर बंद होते हैं।",
  } satisfies LocalizedString,
  examDates: {
    en: "Mathematics 9 December 2026, English 10 December 2026, Future Tech 11 December 2026.",
    hi: "गणित 9 दिसंबर 2026, अंग्रेज़ी 10 दिसंबर 2026, फ्यूचर टेक 11 दिसंबर 2026।",
  } satisfies LocalizedString,
  fee: {
    en: "The registration fee is ₹150 per student per stream. The school retains ₹30 and remits ₹120 to TEJAS. Printed-book orders are not offered in this release. The ₹49 e-book and five mock tests are paid from the student portal.",
    hi: "शुल्क ₹150 प्रति विद्यार्थी प्रति स्ट्रीम है। विद्यालय ₹30 रखता है और ₹120 TEJAS को भेजता है। इस संस्करण में मुद्रित पुस्तक का ऑर्डर नहीं है। ₹49 की ई-बुक और पाँच मॉक टेस्ट छात्र पोर्टल से लिए जाते हैं।",
  } satisfies LocalizedString,
  felicitation: {
    en: "Results to be declared on 12 January 2027",
    hi: "परिणाम 12 जनवरी 2027 को घोषित किए जाएंगे।",
  } satisfies LocalizedString,
  administeredBy: {
    en: "Department of Holistic Education (DHE), Vidya Bharti Institute of Training & Research Trust (VBITR), Kurukshetra",
    hi: "समग्र शिक्षा विभाग (DHE), विद्या भारती इंस्टिट्यूट ऑफ ट्रेनिंग एंड रिसर्च ट्रस्ट (VBITR), कुरुक्षेत्र",
  } satisfies LocalizedString,
  phones: [
    {
      display: "+91 79034 31900",
      tel: "+917903431900",
      whatsapp: "https://wa.me/917903431900",
    },
  ],
  convener: {
    name: "Sonu Agnihotri Sharma",
    titles: ["Convener, TEJAS Olympiad", "President, Department of Holistic Education"],
    phoneDisplay: "+91 79034 31900",
    phoneTel: "+917903431900",
  },
  address: "E7, Orchid Towers, Sector-125, SAS Nagar, Punjab 140301",
  academicEnquiries: "tejas@dhe.org.in",
  olympiadEmail: "tejas@dhe.org.in",
  shikshaMahakumbhReference: "https://www.shikshamahakumbh.com",
  shikshaMahakumbhOlympiadReference: "https://www.shikshamahakumbh.com",
  registrationHref: "/schools/register",
} as const;

/** Edition label used in sample papers and calendars. */
export const CURRENT_EDITION_LABEL = "TEJAS Olympiad 2026–27";

/** 1st DHE English Olympiad — past cycle under Shiksha Mahakumbh (2025 report). */
export const pastEnglishOlympiad2025 = {
  name: {
    en: "1st DHE English Olympiad",
    hi: "प्रथम DHE अंग्रेज़ी ओलंपियाड",
  } satisfies LocalizedString,
  smkEdition: 5,
  underShikshaMahakumbh: {
    en: "Conducted under the aegis of Shiksha Mahakumbh 5th Edition",
    hi: "शिक्षा महाकुंभ 5th Edition की छत्रछाया में आयोजित",
  } satisfies LocalizedString,
  examDates: {
    en: "13–16 October 2025",
    hi: "13–16 अक्टूबर 2025",
  } satisfies LocalizedString,
  regions: {
    en: "Punjab, Haryana & Chandigarh (Tricity)",
    hi: "पंजाब, हरियाणा और चंडीगढ़ (ट्राइसिटी)",
  } satisfies LocalizedString,
  totalStudents: 10040,
  totalSchools: 25,
  format: {
    en: "MCQ format using OMR sheets",
    hi: "OMR शीट द्वारा MCQ प्रारूप",
  } satisfies LocalizedString,
  partner: {
    en: "English Connection — language enhancement platform",
    hi: "English Connection — भाषा विकास मंच",
  } satisfies LocalizedString,
  overallFelicitation: {
    en: "1 November 2025 at Shiksha Mahakumbh 5th Edition, NIPER Mohali",
    hi: "1 नवंबर 2025 — शिक्षा महाकुंभ 5th Edition, NIPER मोहाली",
  } satisfies LocalizedString,
  schoolFelicitation: {
    en: "13 February 2026 at ISTC Auditorium, CSIR–CSIO, Chandigarh",
    hi: "13 फ़रवरी 2026 — ISTC Auditorium, CSIR–CSIO, Chandigarh",
  } satisfies LocalizedString,
  levels: [
    { level: "A", classes: { en: "Class I–II", hi: "कक्षा I–II" } },
    { level: "B", classes: { en: "Class III–IV", hi: "कक्षा III–IV" } },
    { level: "C", classes: { en: "Class V–VI", hi: "कक्षा V–VI" } },
    { level: "D", classes: { en: "Class VII–VIII", hi: "कक्षा VII–VIII" } },
    { level: "E", classes: { en: "Class IX–X", hi: "कक्षा IX–X" } },
  ],
} as const;
