"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useFooterVisible } from "@/hooks/useFooterVisible";
import { cn } from "@/lib/utils";

interface FloatingCTAProps {
  label?: string;
  href?: string;
  className?: string;
}

export function FloatingCTA({
  label = "Register your school",
  href = "/schools/register",
  className,
}: FloatingCTAProps) {
  const pathname = usePathname();
  const footerVisible = useFooterVisible();
  if (pathname.startsWith("/schools/register")) return null;
  if (footerVisible) return null;
  return (
    <div
      className={cn(
        "fixed bottom-6 right-6 z-40 hidden md:block",
        className
      )}
    >
      <Link href={href}>
        <Button size="lg" className="shadow-tejas-lg ring-4 ring-tejas-saffron/20">
          {label}
        </Button>
      </Link>
    </div>
  );
}
