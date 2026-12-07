import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { createMetadata } from "@/config/seo";
import { currentCycle, registrationOpenStatusDetail, registrationStatusCopy } from "@/content/current-cycle";
import { SyllabusQuickLinks } from "@/components/shared/SyllabusQuickLinks";
import { RegistrationClosedNotice } from "@/components/registration/RegistrationClosedNotice";
import { isOlympiadRegistrationOpen } from "@/lib/registration/registration-window";
import { SchoolRegistrationForm } from "./school-registration-form";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "School registration",
  description:
    "Register a school for TEJAS Olympiad 2026–27. New registrations close at 1:00 PM IST on 1 December 2026. Results to be declared on 12 January 2027.",
  path: "/schools/register",
});

const steps = [
  ["1", "School details", "Name, address, PAN, principal, and coordinator"],
  ["2", "Student sheet", "Excel or CSV, with a stream for each student"],
  ["3", "Fee summary", "Server-calculated registration fee"],
  ["4", "Submit", "Receive a registration reference"],
] as const;

export default function SchoolRegisterPage() {
  const open = isOlympiadRegistrationOpen();
  const status = registrationStatusCopy();

  return (
    <div className="bg-tejas-ivory">
      <section className="bg-tejas-blue text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-tejas-gold">TEJAS Olympiad 2026–27</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">School Registration</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/85">
            Empowering students to discover their potential and explore new opportunities.
          </p>
          <dl className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <dt className="text-xs font-semibold uppercase tracking-widest text-tejas-gold">Registration opened</dt>
              <dd className="mt-1 text-2xl font-bold">3 November 2026</dd>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <dt className="text-xs font-semibold uppercase tracking-widest text-tejas-gold">Registration status</dt>
              <dd className="mt-1 text-2xl font-bold">{open ? "Remains open" : "Closed"}</dd>
              <p className="mt-2 text-sm text-white/75">{status.en}</p>
              {!open ? <p className="mt-2 text-sm text-white/75">{registrationOpenStatusDetail()}</p> : null}
            </div>
          </dl>
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-white/75">{currentCycle.examDates.en} The examinations are offline, at the participating schools.</p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75">{currentCycle.administeredBy.en}.</p>
        </div>
      </section>

      {!open ? (
        <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <RegistrationClosedNotice channel="school" />
        </section>
      ) : (
        <>
          <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8" aria-label="Registration steps">
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([n, title, text]) => (
                <li key={n} className="rounded-2xl border border-tejas-border bg-white p-4 shadow-sm">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-tejas-blue text-sm font-bold text-white">{n}</span>
                  <p className="mt-3 font-semibold text-tejas-ink">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-tejas-muted">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mx-auto max-w-5xl px-4 pb-2 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-tejas-border bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-tejas-blue">Examination arrangements</h2>
              <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-tejas-muted sm:grid-cols-2">
                <li>Examinations are offline, at the participating school, on the allotted date.</li>
                <li>Question papers and OMR sheets are sent in advance.</li>
                <li>Completed OMR sheets are couriered to the designated evaluation centre on the same day.</li>
                <li>The evaluation-centre address is shared with the examination instructions.</li>
              </ul>
            </div>
          </section>

          <section className="mx-auto max-w-5xl px-4 pb-4 sm:px-6 lg:px-8">
            <SyllabusQuickLinks compact />
            <aside className="mt-4 rounded-3xl border border-tejas-saffron/30 bg-white p-5 shadow-tejas">
              <h2 className="text-lg font-bold text-tejas-blue">School registration ≠ E-book purchase</h2>
              <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
                This form is for Olympiad participation through the school (₹150 per student-stream). It does not buy the ₹49 e-book or open mock tests.
                Parents who want e-books use a separate student account at{" "}
                <Link href="/learn" className="font-semibold text-tejas-blue underline">
                  /learn
                </Link>
                , then pay from inside that account after login. Do not mix the two fees.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href="/syllabus" className="text-sm font-semibold text-tejas-blue underline">
                  Syllabus
                </Link>
                <Link href="/learn" className="text-sm font-semibold text-tejas-blue underline">
                  E-book parent guide
                </Link>
              </div>
            </aside>
          </section>

          <section className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
            <p className="mb-6 text-sm text-tejas-muted">
              Registering one student only? Use{" "}
              <Link href="/schools/register/individual" className="font-semibold text-tejas-blue underline">
                individual registration
              </Link>{" "}
              (₹150 per stream, no school share). Printed-book orders are not offered in this release.
            </p>
            <SchoolRegistrationForm />
            <aside className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-tejas-border bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-tejas-blue">Registration support</h2>
                <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
                  Use these published contact details if the school needs help with the form or the student sheet.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-tejas-ink">
                  {currentCycle.phones.map((phone) => (
                    <li key={phone.tel} className="flex items-start gap-2">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-tejas-saffron" aria-hidden />
                      <span>
                        <a className="font-semibold text-tejas-blue underline" href={`tel:${phone.tel}`}>{phone.display}</a>
                        {" · "}
                        <a className="font-semibold text-tejas-blue underline" href={phone.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                      </span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-tejas-saffron" aria-hidden />
                    <a className="break-all font-semibold text-tejas-blue underline" href={`mailto:${currentCycle.olympiadEmail}`}>{currentCycle.olympiadEmail}</a>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-tejas-saffron" aria-hidden />
                    <span>{currentCycle.address}</span>
                  </li>
                </ul>
              </div>
              <div className="rounded-2xl border border-tejas-border bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-tejas-blue">After you submit</h2>
                <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
                  The confirmation page shows the registration reference and the net amount payable to TEJAS. The school retains its share. Payment proof, when that step is open, is uploaded against that net amount. Submitting this form does not by itself mark a payment as verified.
                </p>
                <p className="mt-4 text-sm">
                  <Link href="/schools/register/review" className="font-semibold text-tejas-blue underline">Owner review</Link>
                </p>
              </div>
            </aside>
          </section>
        </>
      )}
    </div>
  );
}
