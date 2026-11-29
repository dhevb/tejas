"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ExternalLink, Menu, User, X } from "lucide-react";
import { mainNav, moreNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { brand } from "@/design-system/tokens";
import { TejasEmblem } from "@/components/brand/TejasEmblem";
import { MegaMenu } from "./MegaMenu";
import { AnalyticsEvents } from "@/lib/analytics/events";

const primaryHrefs = new Set(["/olympiads", "/syllabus", "/learn", "/schools/register", "/about"]);

export function TejasNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  const primaryNav = mainNav.filter((item) => primaryHrefs.has(item.href));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onDoc = (event: MouseEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-stone-200/80 bg-white/95 shadow-sm backdrop-blur-xl"
          : "border-b border-transparent bg-tejas-ivory/90 backdrop-blur-md"
      )}
    >
      <div className="border-b border-stone-200/60 bg-tejas-blue px-4 py-1.5 text-center text-xs text-white/90">
        <span lang="hi" className="font-hindi">
          समग्र शिक्षा विभाग
        </span>
        <span className="mx-2 opacity-50">·</span>
        <span>Proudly powered by </span>
        <a
          href="https://www.dhe.org.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-semibold text-tejas-gold hover:underline"
        >
          {brand.parentOrg}
          <ExternalLink className="h-3 w-3" aria-hidden />
        </a>
      </div>

      <nav
        className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron"
        >
          <TejasEmblem size="md" />
          <div className="min-w-0 leading-none">
            <span lang="hi" className="block font-hindi text-[1.65rem] font-bold leading-none text-[#C6530A]">
              {brand.nameHi}
            </span>
            <span className="mt-0.5 block whitespace-nowrap font-sans text-[0.68rem] font-semibold leading-none tracking-[0.22em] text-tejas-blue">
              OLYMPIAD
            </span>
          </div>
        </Link>

        <div className="hidden items-center gap-0.5 2xl:flex">
          {primaryNav.map((item) =>
            item.megaMenu ? (
              <MegaMenu
                key={item.href}
                item={item}
                isOpen={activeMega === item.label}
                onOpen={() => setActiveMega(item.label)}
                onClose={() => setActiveMega(null)}
              />
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                  pathname === item.href || pathname.startsWith(item.href + "/")
                    ? "bg-tejas-saffron-soft/50 text-tejas-saffron"
                    : "text-tejas-ink hover:text-tejas-saffron"
                )}
              >
                {item.href === "/schools/register" ? "Schools" : item.href === "/learn" ? "E-book" : item.label}
              </Link>
            )
          )}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-tejas-ink hover:text-tejas-saffron"
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              onClick={() => setMoreOpen((value) => !value)}
            >
              More
              <ChevronDown className="h-4 w-4" aria-hidden />
            </button>
            {moreOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 rounded-xl border border-tejas-border bg-white p-2 shadow-tejas"
              >
                {moreNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setMoreOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-tejas-ink hover:bg-tejas-saffron-soft"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="hidden items-center gap-2 2xl:flex">
          <Link
            href="/learn/login"
            className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-tejas-ink hover:bg-stone-100"
            aria-label="Student sign in"
          >
            <User className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/schools/register" onClick={() => AnalyticsEvents.registerClick("navbar")}>
            <Button size="sm" className="whitespace-nowrap">
              Register your school
            </Button>
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-tejas-ink 2xl:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open ? (
        <div className="border-t border-stone-200 bg-white px-4 py-4 2xl:hidden">
          <div className="flex flex-col gap-1">
            {primaryNav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              const label = item.href === "/schools/register" ? "Schools" : item.href === "/learn" ? "E-book" : item.label;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-3 text-sm font-medium",
                    active ? "bg-tejas-saffron-soft text-tejas-saffron" : "text-tejas-ink hover:bg-tejas-saffron-soft"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {label}
                </Link>
              );
            })}
            <p className="mt-3 px-3 text-xs font-semibold uppercase tracking-wide text-tejas-muted">More</p>
            {moreNav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-3 text-sm font-medium",
                    active ? "bg-tejas-saffron-soft text-tejas-saffron" : "text-tejas-ink hover:bg-tejas-saffron-soft"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-4">
            <Link
              href="/schools/register"
              onClick={() => {
                setOpen(false);
                AnalyticsEvents.registerClick("navbar");
              }}
            >
              <Button size="sm" className="w-full">
                Register your school
              </Button>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
