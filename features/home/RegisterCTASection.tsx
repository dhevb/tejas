"use client";

import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackgroundPattern } from "@/components/shared/BackgroundPattern";
import { currentCycle } from "@/content/current-cycle";
import { AnalyticsEvents } from "@/lib/analytics/events";

/**
 * Registration state is decided on the server and passed in (Master List A1);
 * this section never polls /api/register/status.
 */
export function RegisterCTASection({ registrationOpen }: { registrationOpen: boolean }) {
  const registration = { open: registrationOpen, message: "Registration is now closed." };
  return (
    <section id="register" className="relative scroll-mt-24 overflow-hidden py-20 md:py-28">
      <BackgroundPattern variant="mandala" className="opacity-20" />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-tejas-saffron">
          {registration.open ? "Ready to Participate?" : "Registration update"}
        </p>
        <h2 className="mt-4 text-3xl font-bold text-tejas-ink md:text-4xl">
          {registration.open ? `Join the ${currentCycle.editionName.en}` : registration.message}
        </h2>
        <p className="mt-4 text-lg text-tejas-muted leading-relaxed">
          {registration.open
            ? `Schools register on this website. TEJAS English and TEJAS Mathematics are for Classes 3–10. TEJAS Future Tech is for Classes 6–10. ${currentCycle.registrationStatus.en} ${currentCycle.fee.en}`
            : "New school and individual Olympiad registrations are no longer accepted. Existing registrations, e-book access, and the student portal remain available."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {registration.open ? (
            <>
              <Button asChild size="lg">
                <Link href="/schools/register" onClick={() => AnalyticsEvents.registerClick("homepage_cta")}>
                  Register Now
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/schools/register">School registration</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="lg">
                <Link href="/learn">Open student portal</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/prepare/ebook">E-book and mock tests</Link>
              </Button>
            </>
          )}
        </div>
        <a
          href={`mailto:${currentCycle.olympiadEmail}`}
          className="mt-6 inline-flex items-center gap-2 text-sm text-tejas-muted hover:text-tejas-saffron"
        >
          <Mail className="h-4 w-4" aria-hidden />
          {currentCycle.olympiadEmail}
        </a>
        <Link
          href="/contact"
          className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-tejas-blue hover:underline"
        >
          Contact TEJAS Olympiad
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
