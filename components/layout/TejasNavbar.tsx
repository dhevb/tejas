"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Menu, X, ExternalLink, User, BookOpen, ChevronDown } from "lucide-react";
import { mainNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { brand } from "@/design-system/tokens";
import { TejasEmblem } from "@/components/brand/TejasEmblem";
import { MegaMenu } from "./MegaMenu";
import { AnalyticsEvents } from "@/lib/analytics/events";

interface TejasNavbarProps {
  /** Decided on the server in the root layout (Master List A1) — no client polling. */
  registrationOpen: boolean;
}

export function TejasNavbar({ registrationOpen }: TejasNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const registerHref = registrationOpen ? "/schools/register" : "/learn";
  const registerLabel = registrationOpen ? "Register Now" : "Student portal";
  const registerMobileLabel = registrationOpen ? "Register" : "Portal";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: scroll-lock, Escape-to-close and focus the first item (A5).
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    mobileMenuRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);

  // Close menus on navigation.
  useEffect(() => {
    setOpen(false);
    setActiveMega(null);
  }, [pathname]);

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
        className="mx-auto flex h-20 w-full max-w-7xl min-w-0 items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron rounded-lg"
        >
          <TejasEmblem size="md" />
          <div className="min-w-0 leading-none">
            <span lang="hi" className="block font-hindi text-[1.65rem] font-bold leading-none text-[#C6530A]">{brand.nameHi}</span>
            <span className="mt-0.5 block whitespace-nowrap font-sans text-[0.68rem] font-semibold leading-none tracking-[0.22em] text-tejas-blue">OLYMPIAD</span>
          </div>
        </Link>

        {/*
          Desktop link row must fit inside max-w-7xl at 1366px with the Register CTA.
          Syllabus / Learning are already in mainNav — do not duplicate them as outline buttons
          (that cluster previously forced document scrollWidth ≈ innerWidth + 70).
        */}
        <div className="hidden min-w-0 items-center gap-0.5 xl:flex">
          {mainNav.map((item) =>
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
                  "whitespace-nowrap rounded-lg px-1.5 py-2 text-xs font-medium transition-colors xl:px-2 xl:text-sm 2xl:px-2.5",
                  pathname === item.href || pathname.startsWith(item.href + "/")
                    ? "text-tejas-saffron bg-tejas-saffron-soft/50"
                    : "text-tejas-ink hover:text-tejas-saffron"
                )}
              >
                {item.label}
              </Link>
            )
          )}
        </div>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <Link href="/learn" className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-medium text-tejas-ink hover:bg-stone-100 sm:text-sm" aria-label="E-book and mock tests" title="E-book & mock tests">
            <BookOpen className="h-4 w-4" aria-hidden />
            <span>E-book</span>
          </Link>
          <Link href="/learn/login" className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium text-tejas-ink hover:bg-stone-100" aria-label="Student login">
            <User className="h-4 w-4" aria-hidden />
            <span>Login</span>
          </Link>
          <Button asChild size="sm" className="whitespace-nowrap">
            <Link
              href={registerHref}
              onClick={() => {
                if (registrationOpen) AnalyticsEvents.registerClick("navbar");
              }}
            >
              {registerLabel}
            </Link>
          </Button>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-tejas-ink xl:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-nav-menu" ref={mobileMenuRef} className="max-h-[calc(100dvh-7rem)] overflow-y-auto border-t border-stone-200 bg-white px-4 py-4 xl:hidden">
          <div className="flex flex-col gap-1">
            {mainNav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              if (!item.megaMenu?.length) {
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
              }
              const expanded = mobileSection === item.label;
              const panelId = `mobile-nav-${item.label.replace(/\s+/g, "-").toLowerCase()}`;
              return (
                <div key={item.href} className="rounded-lg">
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium",
                      active ? "bg-tejas-saffron-soft text-tejas-saffron" : "text-tejas-ink hover:bg-tejas-saffron-soft"
                    )}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setMobileSection(expanded ? null : item.label)}
                  >
                    {item.label}
                    <ChevronDown className={cn("h-4 w-4 transition", expanded && "rotate-180")} aria-hidden />
                  </button>
                  {expanded && (
                    <div id={panelId} className="pb-2 pl-4">
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-tejas-saffron hover:bg-tejas-saffron-soft"
                      >
                        View all {item.label}
                      </Link>
                      {item.megaMenu.map((section) => (
                        <div key={section.title} className="mt-1">
                          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-widest text-tejas-muted">
                            {section.title}
                          </p>
                          {section.items.map((sub) => (
                            <Link
                              key={sub.href + sub.label}
                              href={sub.href}
                              onClick={() => setOpen(false)}
                              className="block rounded-lg px-3 py-2 text-sm text-tejas-ink hover:bg-tejas-saffron-soft"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/learn" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-1.5">
                <BookOpen className="h-4 w-4" aria-hidden />
                E-book
              </Link>
            </Button>
            <Button asChild size="sm" className="w-full">
              <Link
                href={registerHref}
                onClick={() => {
                  setOpen(false);
                  if (registrationOpen) AnalyticsEvents.registerClick("navbar");
                }}
              >
                {registerMobileLabel}
              </Link>
            </Button>
          </div>
          <Link
            href="/learn/login"
            onClick={() => setOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-tejas-ink hover:bg-tejas-saffron-soft"
          >
            <User className="h-4 w-4" aria-hidden />
            Student login
          </Link>
        </div>
      )}
    </header>
  );
}
