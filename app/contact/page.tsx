import { createMetadata, siteConfig } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { FadeIn } from "@/components/shared/FadeIn";
import { JsonLd } from "@/components/seo/JsonLd";
import { Mail, MapPin, Phone, UserRound } from "lucide-react";
import { currentCycle } from "@/content/current-cycle";

const phoneList = currentCycle.phones.map((phone) => phone.display).join(", ");

export const metadata = createMetadata({
  title: "Contact",
  description: `Contact TEJAS Olympiad — ${currentCycle.olympiadEmail}, ${phoneList}. Help for schools, parents and students: exams 9–11 December 2026, results 12 January 2027.`,
  path: "/contact",
});

const mailto = (subject: string) =>
  `mailto:${currentCycle.olympiadEmail}?subject=${encodeURIComponent(subject)}`;

/**
 * Master List D1: there is no contact-form backend, so the disabled form is
 * removed. Visitors get a task table with a prefilled email for each need.
 * Phone purposes, office hours and WhatsApp are Owner decisions (D2/D3) and
 * are not invented here.
 */
const needs = [
  {
    need: "School payment proof or registration status",
    checkFirst: "Your school confirmation page (proof upload and status)",
    subject: "School payment proof — TEJAS Olympiad",
  },
  {
    need: "Exam day (dates, venue, instructions)",
    checkFirst: "Exam-day box on the home page",
    subject: "Exam day question — TEJAS Olympiad",
  },
  {
    need: "E-book login or password",
    checkFirst: "Student login page in the portal",
    subject: "E-book login help — TEJAS Olympiad",
  },
  {
    need: "E-book payment not verified",
    checkFirst: "Payment status in your student dashboard",
    subject: "E-book payment verification — TEJAS Olympiad",
  },
  {
    need: "Mock test closed or finished early",
    checkFirst: "Your attempt history in the student dashboard",
    subject: "Mock test retake request — TEJAS Olympiad",
  },
  {
    need: "Results",
    checkFirst: "Declaration date — 12 January 2027",
    subject: "Results question — TEJAS Olympiad",
  },
] as const;

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact TEJAS Olympiad",
          url: `${siteConfig.url}/contact`,
          mainEntity: {
            "@type": "Organization",
            name: "TEJAS Olympiad",
            email: currentCycle.olympiadEmail,
            address: currentCycle.address,
            contactPoint: currentCycle.phones.map((phone) => ({
              "@type": "ContactPoint",
              telephone: phone.display,
              contactType: "customer support",
              availableLanguage: ["en"],
            })),
          },
        }}
      />
      <PageHero
        eyebrow="Contact"
        title="Get in Touch"
        subtitle="Help for schools, parents and students — exams 9–11 Dec, results 12 Jan."
      />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <FadeIn>
              <div className="space-y-8">
                <div className="flex gap-4">
                  <Mail className="h-6 w-6 shrink-0 text-tejas-saffron" aria-hidden />
                  <div>
                    <h2 className="font-bold text-tejas-ink">Email</h2>
                    <p className="text-tejas-muted"><a className="font-semibold text-tejas-blue underline" href={`mailto:${currentCycle.olympiadEmail}`}>{currentCycle.olympiadEmail}</a></p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Phone className="h-6 w-6 shrink-0 text-tejas-saffron" aria-hidden />
                  <div>
                    <h2 className="font-bold text-tejas-ink">Phone</h2>
                    {currentCycle.phones.map((phone) => (
                      <p key={phone.tel} className="text-tejas-muted">
                        <a className="font-semibold text-tejas-blue underline" href={`tel:${phone.tel}`}>{phone.display}</a>
                      </p>
                    ))}
                  </div>
                </div>
                <div className="flex gap-4">
                  <UserRound className="h-6 w-6 shrink-0 text-tejas-saffron" aria-hidden />
                  <div>
                    <h2 className="font-bold text-tejas-ink">Convener</h2>
                    <p className="text-tejas-muted">
                      {currentCycle.convener.name} — {currentCycle.convener.titles.join("; ")}
                    </p>
                    <p className="text-tejas-muted">
                      <a className="font-semibold text-tejas-blue underline" href={`tel:${currentCycle.convener.phoneTel}`}>{currentCycle.convener.phoneDisplay}</a>
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <MapPin className="h-6 w-6 shrink-0 text-tejas-saffron" aria-hidden />
                  <div>
                    <h2 className="font-bold text-tejas-ink">Organisation</h2>
                    <p className="text-tejas-muted">{currentCycle.administeredBy.en}</p>
                    <p className="text-sm text-tejas-muted">
                      Office: {currentCycle.address}{" "}
                      <a
                        className="font-semibold text-tejas-blue underline"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentCycle.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View on Google Maps
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <div>
                <h2 className="text-xl font-bold text-tejas-ink">What do you need?</h2>
                <p className="mt-2 text-sm text-tejas-muted">
                  There is no message form on this page. Find your topic below and email us — the button opens your
                  email app with the subject filled in.
                </p>
                <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-tejas">
                  <table className="min-w-full text-left text-sm">
                    <caption className="sr-only">Contact topics and what to check first</caption>
                    <thead className="bg-tejas-ivory text-tejas-muted">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">What you need</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Check first</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Send us</th>
                      </tr>
                    </thead>
                    <tbody>
                      {needs.map((row) => (
                        <tr key={row.need} className="border-t border-stone-200">
                          <th scope="row" className="px-4 py-3 font-medium text-tejas-ink">{row.need}</th>
                          <td className="px-4 py-3 text-tejas-muted">{row.checkFirst}</td>
                          <td className="px-4 py-3">
                            <a
                              className="inline-flex min-h-9 items-center rounded-lg bg-tejas-blue px-3 py-1.5 font-semibold text-white hover:bg-tejas-blue-dark"
                              href={mailto(row.subject)}
                            >
                              Email us
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </>
  );
}
