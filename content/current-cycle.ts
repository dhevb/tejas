import type { LocalizedString } from "./types";

/** Owner-approved current registration window. Display and countdown use this date. */
export const REGISTRATION_OPENS_ON = "2026-11-03";
export const REGISTRATION_CLOSES_ON = "2026-11-30";
/** End of last registration day in IST — use for countdown (date-only strings are UTC midnight). */
export const REGISTRATION_CLOSES_AT = "2026-11-30T23:59:59+05:30";
export const REGISTRATION_CLOSES_SHORT = "30 Nov";
export const REGISTRATION_CLOSES_LABEL = "30 November 2026";
export const REGISTRATION_CLOSES_LABEL_HI = "30 नवंबर 2026";

/** Display-only: form stays open after 30 Nov while this is true. No server cut-off. */
export const LATE_REGISTRATION_OPEN = true;

export type RegistrationPhase = "open" | "late" | "closed";

/** Display-only phase for banners and date copy. Does not gate registration APIs. */
export function registrationPhase(
  now: Date = new Date(),
  lateOpen: boolean = LATE_REGISTRATION_OPEN
): RegistrationPhase {
  const closesAt = new Date(REGISTRATION_CLOSES_AT).getTime();
  if (now.getTime() <= closesAt) return "open";
  if (lateOpen) return "late";
  return "closed";
}

/** End of last examination day (Future Tech) in IST — display helper only. */
export const LAST_EXAM_ENDS_AT = "2026-12-11T23:59:59+05:30";

/** Phase-aware registration closing line for public pages (display only). */
export function registrationClosesDisplay(now: Date = new Date()): { en: string; hi: string } {
  const phase = registrationPhase(now);
  if (phase === "open") {
    return {
      en: `Registration closes on ${REGISTRATION_CLOSES_LABEL}`,
      hi: `पंजीकरण ${REGISTRATION_CLOSES_LABEL_HI} को बंद होता है`,
    };
  }
  if (phase === "late") {
    return {
      en: "Late registration is open. Contact tejas@dhe.org.in or +91 99886 90588.",
      hi: "विलंब से पंजीकरण अभी खुला है।",
    };
  }
  return {
    en: "Registration is closed.",
    hi: "पंजीकरण बंद है।",
  };
}

/** Home glance card for registration / next date (display only). */
export function homeNextDateStat(now: Date = new Date()): { value: string; label: string; note: string } {
  if (now.getTime() > new Date(LAST_EXAM_ENDS_AT).getTime()) {
    return {
      value: "12 Jan",
      label: "Results",
      note: "Examinations completed — results on 12 January 2027",
    };
  }
  const phase = registrationPhase(now);
  if (phase === "open") {
    return {
      value: REGISTRATION_CLOSES_SHORT,
      label: "Last registration day",
      note: `Closes ${REGISTRATION_CLOSES_LABEL}`,
    };
  }
  if (phase === "late") {
    return {
      value: "9 Dec",
      label: "Next date",
      note: "Next: Mathematics exam, 9 December",
    };
  }
  return {
    value: "—",
    label: "Registration",
    note: "Registration is closed.",
  };
}

/** Calendar label for the registration window item (display only). */
export function registrationCalendarStatus(now: Date = new Date()): "Open" | "Completed" | "Closed" {
  const phase = registrationPhase(now);
  if (phase === "open") return "Open";
  if (phase === "late") return "Completed";
  return "Closed";
}

/** Owner-approved result declaration date for TEJAS Olympiad 2026–27. */
export const RESULT_ANNOUNCEMENT_ON = "2027-01-12";
export const RESULT_PAGE_SENTENCE = "Results to be declared on 12 January 2027";

/**
 * Examination date per active stream (ISO date, IST calendar day) for TEJAS Olympiad 2026–27.
 * Source of truth for Event JSON-LD, llms.txt and the at-a-glance page. Mirrors `currentCycle.examDates`.
 */
export const EXAM_DATE_BY_STREAM = {
  mathematics: "2026-12-09",
  english: "2026-12-10",
  technology: "2026-12-11",
} as const;

export type ExamStreamSlug = keyof typeof EXAM_DATE_BY_STREAM;

/** ISO date the public SEO copy was last reviewed. Drives dateModified, "Last updated" lines and the sitemap. */
export const CONTENT_LAST_UPDATED_ON = "2026-11-30";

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
  registrationStatus: {
    en: "Registration opens on 3 November 2026 and closes on 30 November 2026.",
    hi: "पंजीकरण 3 नवंबर 2026 से 30 नवंबर 2026 तक खुला है।",
  } satisfies LocalizedString,
  examDates: {
    en: "Mathematics 9 December 2026, English 10 December 2026, Future Tech 11 December 2026.",
    hi: "गणित 9 दिसंबर 2026, अंग्रेज़ी 10 दिसंबर 2026, फ्यूचर टेक 11 दिसंबर 2026।",
  } satisfies LocalizedString,
  fee: {
    en: "The registration fee is ₹150 per student per stream. The school retains ₹30 and remits ₹120 to TEJAS. Printed books and the ₹49 e-book are separate from this fee.",
    hi: "शुल्क ₹150 प्रति विद्यार्थी प्रति स्ट्रीम है। विद्यालय ₹30 रखता है और ₹120 TEJAS को भेजता है। मुद्रित पुस्तक और ₹49 ई-बुक इस शुल्क से अलग हैं।",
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
    { display: "+91 99886 90588", tel: "+919988690588" },
    { display: "+91 79034 31900", tel: "+917903431900" },
  ],
  convener: {
    name: "Sonu Agnihotri Sharma",
    titles: ["Convener, TEJAS Olympiad", "President, Department of Holistic Education"],
    phoneDisplay: "+91 99886 90588",
    phoneTel: "+919988690588",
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
