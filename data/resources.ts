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

/**
 * Master List F3/F4: the "E-book status" card is gone (the portal itself shows
 * status) and the 2025 papers card is removed until the Owner approves
 * publishing the 2025 papers.
 */
export const prepareCategories: PrepareCategory[] = [
  {
    id: "portal",
    title: "Student portal",
    description: "English, Mathematics and Future Tech e-books with five mock tests per e-book open here after payment is verified.",
    href: "/learn",
    gradient: "from-tejas-saffron to-tejas-saffron-dark",
  },
  {
    id: "mock-tests",
    title: "Mock tests",
    description: "How mock tests work: 25 questions, 30 minutes, one attempt — 90 tests across the 18 e-books.",
    href: "/prepare/mock-tests",
    gradient: "from-tejas-blue to-tejas-blue-dark",
  },
];
