import type { LucideIcon } from "lucide-react";

export interface MegaMenuItem {
  label: string;
  labelHi?: string;
  href: string;
  description?: string;
  descriptionHi?: string;
  badge?: string;
}

export interface MegaMenuSection {
  title: string;
  titleHi?: string;
  items: MegaMenuItem[];
}

export interface NavItem {
  label: string;
  labelHi?: string;
  href: string;
  megaMenu?: MegaMenuSection[];
}

/** Platform-first navigation — TEJAS as ecosystem, Olympiads as one vertical */
export const mainNav: NavItem[] = [
  {
    label: "Olympiads",
    labelHi: "ओलंपियाड",
    href: "/olympiads",
    megaMenu: [
      {
        title: "Active Streams",
        titleHi: "सक्रिय streams",
        items: [
          { label: "TEJAS Mathematics", labelHi: "गणित", href: "/olympiads/mathematics", description: "9 December 2026", badge: "Active" },
          { label: "TEJAS English", labelHi: "अंग्रेज़ी", href: "/olympiads/english", description: "10 December 2026", badge: "Active" },
          { label: "TEJAS Future Tech", labelHi: "फ्यूचर टेक", href: "/olympiads/technology", description: "11 December 2026", badge: "Active" },
        ],
      },
      {
        title: "Syllabus",
        titleHi: "पाठ्यक्रम",
        items: [
          { label: "All syllabi", href: "/syllabus", description: "English, Mathematics, Future Tech" },
          { label: "View all olympiads", href: "/olympiads", description: "Open streams for 2026–27" },
        ],
      },
    ],
  },
  {
    label: "E-book",
    labelHi: "ई-बुक",
    href: "/learn",
    megaMenu: [
      {
        title: "Prepare",
        items: [
          { label: "E-book & mock tests", href: "/learn", description: "Parent guide, ₹49/stream, student portal" },
          { label: "Create student account", href: "/learn/register", description: "Register before payment" },
          { label: "Student login", href: "/learn/login", description: "Sign in to pay and read" },
          { label: "Prepare Hub", href: "/prepare", description: "Routes that are actually published" },
          { label: "Mock Tests", href: "/prepare/mock-tests", description: "Mock tests in the student portal" },
          { label: "Resources", href: "/resources", description: "Only pages and attached files" },
        ],
      },
    ],
  },
  {
    label: "Syllabus",
    labelHi: "पाठ्यक्रम",
    href: "/syllabus",
    megaMenu: [
      {
        title: "Official 2026–27",
        titleHi: "आधिकारिक 2026–27",
        items: [
          { label: "All subjects", labelHi: "सभी विषय", href: "/syllabus", description: "English, Mathematics, Future Tech" },
          { label: "English — Classes 3–10", labelHi: "अंग्रेज़ी — कक्षा 3–10", href: "/syllabus/english", description: "Official English Olympiad syllabus" },
          { label: "Mathematics — Classes 3–10", labelHi: "गणित — कक्षा 3–10", href: "/syllabus/mathematics", description: "Official Mathematics Olympiad syllabus" },
          { label: "Future Tech — Classes 6–10", labelHi: "फ्यूचर टेक — कक्षा 6–10", href: "/syllabus/technology", description: "Official Future Tech Olympiad syllabus" },
        ],
      },
    ],
  },
  {
    label: "Resources",
    labelHi: "संसाधन",
    href: "/resources",
  },
  {
    label: "Documents",
    labelHi: "दस्तावेज़",
    href: "/documents",
  },
  {
    label: "School Registration",
    labelHi: "स्कूल पंजीकरण",
    href: "/schools/register",
  },
  {
    label: "Hall of Fame",
    labelHi: "हॉल ऑफ फेम",
    href: "/hall-of-fame",
  },
  {
    label: "About",
    labelHi: "परिचय",
    href: "/about",
  },
];

/** Secondary links for the navbar "More" menu and footer. */
export const moreNav = [
  { label: "Resources", href: "/resources" },
  { label: "Documents", href: "/documents" },
  { label: "Hall of Fame", href: "/hall-of-fame" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
] as const;

export const futureModules = [
  { label: "AI Mentor", labelHi: "AI मेंटर", comingSoon: true },
  { label: "Student portal", labelHi: "छात्र पोर्टल", href: "/learn", comingSoon: false },
  { label: "Scholarships", labelHi: "छात्रवृत्ति", href: "/scholarships", comingSoon: false },
  { label: "Rankings", labelHi: "रैंकिंग", href: "/rankings", comingSoon: false },
  { label: "National Talent Index", labelHi: "राष्ट्रीय प्रतिभा सूचकांक", comingSoon: true },
  { label: "Mobile App", labelHi: "मोबाइल ऐप", comingSoon: true },
] as const;

export const footerNav = {
  platform: [
    { label: "About TEJAS", href: "/about" },
    { label: "TEJAS at a glance", href: "/about/tejas-olympiad" },
    { label: "Olympiads", href: "/olympiads" },
    { label: "School registration", href: "/schools/register" },
    { label: "Contact", href: "/contact" },
  ],
  olympiads: [
    { label: "Mathematics", href: "/olympiads/mathematics" },
    { label: "English", href: "/olympiads/english" },
    { label: "Future Tech", href: "/olympiads/technology" },
    { label: "School registration", href: "/schools/register" },
    { label: "All Olympiads", href: "/olympiads" },
  ],
  learning: [
    { label: "E-book & mock tests", href: "/learn" },
    { label: "Syllabus / पाठ्यक्रम", href: "/syllabus" },
    { label: "Prepare Hub", href: "/prepare" },
    { label: "Mock Tests", href: "/prepare/mock-tests" },
    { label: "Resources", href: "/resources" },
    { label: "Official documents", href: "/documents" },
    { label: "Hall of Fame", href: "/hall-of-fame" },
  ],
  support: [
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
    { label: "School registration", href: "/schools/register" },
    { label: "Individual registration", href: "/schools/register/individual" },
    { label: "Official documents", href: "/documents" },
    { label: "English syllabus", href: "/syllabus/english" },
    { label: "Mathematics syllabus", href: "/syllabus/mathematics" },
    { label: "Future Tech syllabus", href: "/syllabus/technology" },
    { label: "Privacy (draft)", href: "/privacy" },
    { label: "Terms (draft)", href: "/terms" },
    { label: "Refund policy (draft)", href: "/refund-policy" },
  ],
  dhe: [
    { label: "DHE Website", href: "https://www.dhe.org.in", external: true },
    { label: "Shiksha Mahakumbh", href: "https://www.shikshamahakumbh.com", external: true },
  ],
} as const;
