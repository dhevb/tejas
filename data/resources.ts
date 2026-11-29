import type { Resource } from "@/types";
import {
  resourceRegistry,
  resourceCategories,
  getResourcesByCategory,
} from "@/content/resources";

export const resources: Resource[] = resourceRegistry.map((r) => ({
  id: r.id,
  title: r.title.en,
  type: r.type,
  subject: r.subject ?? "General",
  description: r.description.en,
  href: r.href,
}));

export { resourceRegistry, resourceCategories, getResourcesByCategory };

import type { PrepareCategory } from "@/types";

export const prepareCategories: PrepareCategory[] = [
  {
    id: "portal",
    title: "Student portal",
    description: "English, Mathematics and Future Tech e-books with five mock tests per stream open here after payment is verified and the book is published.",
    href: "/learn",
    gradient: "from-tejas-saffron to-tejas-saffron-dark",
  },
  {
    id: "mock-tests",
    title: "Mock tests",
    description: "Five mock tests come with each e-book, for English, Mathematics and Future Tech. They open from the student portal.",
    href: "/prepare/mock-tests",
    gradient: "from-tejas-blue to-tejas-blue-dark",
  },
  {
    id: "ebook",
    title: "E-book status",
    description: "E-book and mock-test fee, and the books for English, Mathematics and Future Tech.",
    href: "/prepare/ebook",
    gradient: "from-tejas-emerald to-tejas-blue",
  },
  {
    id: "papers",
    title: "2025 English archive",
    description: "1st DHE English Olympiad, 13–16 October 2025. Winners and the brief report.",
    href: "/hall-of-fame",
    gradient: "from-tejas-gold-dark to-tejas-saffron",
  },
];
