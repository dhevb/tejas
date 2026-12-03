"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FloatingCTAProps {
  label?: string;
  href?: string;
  className?: string;
  /** Decided on the server in the root layout (Master List A1) — no client polling. */
  registrationOpen: boolean;
}

export function FloatingCTA({
  label = "School registration",
  href = "/schools/register",
  className,
  registrationOpen,
}: FloatingCTAProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/schools/register")) return null;
  if (!registrationOpen) {
    if (pathname.startsWith("/learn") || pathname.startsWith("/prepare")) return null;
    return (
      <div className={cn("fixed bottom-6 right-6 z-40 hidden md:block", className)}>
        <Button asChild size="lg" className="shadow-tejas-lg ring-4 ring-tejas-saffron/20">
          <Link href="/learn">Student portal</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className={cn("fixed bottom-6 right-6 z-40 hidden md:block", className)}>
      <Button asChild size="lg" className="shadow-tejas-lg ring-4 ring-tejas-saffron/20">
        <Link href={href}>{label}</Link>
      </Button>
    </div>
  );
}
