"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFooterVisible } from "@/hooks/useFooterVisible";

const actions = [
  { href: "/syllabus", label: "Syllabus", aria: "Syllabus" },
  { href: "/learn", label: "E-book", aria: "E-book" },
  { href: "/schools/register", label: "Register", aria: "Register your school" },
] as const;

/** Paths where a fixed bar would cover form controls or portal screens. */
function isHidden(pathname: string): boolean {
  if (pathname.startsWith("/schools/register")) return true;
  if (pathname.startsWith("/learn/")) return true;
  return false;
}

/** Fixed bottom bar for phones and small tablets (≤768px): Syllabus | E-book | Register. */
export function MobileActionBar() {
  const pathname = usePathname();
  const footerVisible = useFooterVisible();
  if (isHidden(pathname) || footerVisible) return null;

  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-tejas-border bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-tejas-lg backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-3 divide-x divide-tejas-border">
        {actions.map((action, index) => (
          <li key={action.href}>
            <Link
              href={action.href}
              aria-label={action.aria}
              className={
                index === actions.length - 1
                  ? "flex min-h-14 items-center justify-center bg-tejas-saffron px-2 text-base font-semibold text-white"
                  : "flex min-h-14 items-center justify-center px-2 text-base font-semibold text-tejas-blue"
              }
            >
              {action.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
