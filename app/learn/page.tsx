import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  CreditCard,
  HelpCircle,
  KeyRound,
  LogIn,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicationStatus } from "@/components/portal/PublicationStatus";
import { JsonLd } from "@/components/seo/JsonLd";
import { ebookProductJsonLd } from "@/lib/seo/json-ld";
import { SyllabusQuickLinks } from "@/components/shared/SyllabusQuickLinks";
import { createMetadata } from "@/config/seo";
import { currentCycle } from "@/content/current-cycle";
import { PORTAL_EBOOK_FEE_INR } from "@/lib/portal/model";
import { formatInr } from "@/lib/registration/fee";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "E-book and mock tests — parent guide",
  description:
    "How parents create a TEJAS student account, pay ₹49 per stream from the dashboard, report UTR, and open entitled e-books and mock tests after verification.",
  path: "/learn",
});

const journey = [
  {
    n: "1",
    icon: UserPlus,
    titleEn: "Create student account",
    bodyEn:
      "Open Create Student Account. Enter student name, parent/guardian name, 10-digit mobile, email (used to log in), school name, one or more streams, and class. Create a password of at least 8 characters. Account creation does not take payment.",
    cta: { href: "/learn/register", label: "Create Student Account" },
  },
  {
    n: "2",
    icon: LogIn,
    titleEn: "Sign in",
    bodyEn:
      "After the account is created you are signed in automatically. Later, use Student Login (header icon or /learn/login) with the same email and password. There is no self-service forgot-password link yet — contact support if the password is lost.",
    cta: { href: "/learn/login", label: "Student Login" },
  },
  {
    n: "3",
    icon: CreditCard,
    titleEn: "Open payment inside the student dashboard",
    bodyEn:
      "Payment starts only after login, from the student dashboard (My Learning) → Payment (/learn/pay). The public registration form does not collect the e-book fee. Select the unpaid stream you want to pay for.",
    cta: { href: "/learn/dashboard", label: "Open student dashboard" },
  },
  {
    n: "4",
    icon: BookOpen,
    titleEn: `Pay ${formatInr(PORTAL_EBOOK_FEE_INR)} per applicable stream`,
    bodyEn:
      "Each applicable stream costs ₹49. Included mock tests are not charged separately. Already purchased streams are not charged again. Pay one unpaid stream at a time with its own bank transfer — one grouped transfer for several streams is not supported yet.",
  },
  {
    n: "5",
    icon: KeyRound,
    titleEn: "Report payment (UTR)",
    bodyEn:
      "After the bank transfer, enter the UTR and upload the payment screenshot on the payment page for that stream. Example only (not a real payment): UTR 123456789012. Do not invent or reuse a UTR, and do not submit the same payment repeatedly.",
  },
  {
    n: "6",
    icon: ShieldCheck,
    titleEn: "Payment verification",
    bodyEn:
      "“Payment reported” is not the same as “Payment verified”. Access opens only after staff verification and only for material that is published. The dashboard shows Pending verification until verified.",
  },
  {
    n: "7",
    icon: CheckCircle2,
    titleEn: "Open e-book and mock tests",
    bodyEn:
      "When verified and published, open the entitled e-book from My Books. Each purchased stream includes five mock tests for that book, subject to class rules. Future Tech Book 1 remains readable with a Book 2 entitlement (Book 1 mock tests stay with a Book 1 purchase).",
  },
] as const;

const mistakes = [
  {
    title: "Wrong mobile number",
    action: "Correct the number only through support with proof of identity. Do not create a second account to “fix” it.",
  },
  {
    title: "Wrong class or stream",
    action: "Class and streams are locked after registration. Ask staff for a documented correction. Do not pay again hoping it will change the class.",
  },
  {
    title: "Forgot password",
    action: "There is no automated reset yet. Email tejas@dhe.org.in or call the support numbers below with the registered email and student name.",
  },
  {
    title: "Already purchased a stream",
    action: "The pay page marks that stream as Already purchased. Do not transfer ₹49 again for it.",
  },
  {
    title: "Payment successful but not showing",
    action: "Sign in again and open Payment. Confirm you reported the UTR for the correct stream. Wait for verification — do not make a second payment while status is pending.",
  },
  {
    title: "Incorrect UTR",
    action: "Contact support with the bank SMS/receipt. Do not invent a new UTR or pay a second time solely because of a typing error.",
  },
  {
    title: "Payment reported but not verified",
    action: "Wait for staff verification. Reported ≠ verified. Do not pay again while pending.",
  },
  {
    title: "Book not yet published",
    action: "Publication status below is live from the system. Unpublished books stay locked even after verified payment.",
  },
  {
    title: "Mock test not opening",
    action: "Needs verified entitlement for that stream, a published test, and the correct class. Check dashboard status before contacting support.",
  },
] as const;

export default function LearnHomePage() {
  return (
    <div className="bg-tejas-ivory">
      <JsonLd data={ebookProductJsonLd()} />
      <section className="bg-tejas-blue text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-tejas-gold">Student portal · parent guide</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            E-book and mock tests
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">
            Create a student account → sign in → pay {formatInr(PORTAL_EBOOK_FEE_INR)} per stream from the dashboard → report UTR → wait for verification → open published books and included mock tests.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/learn/register">
              <Button size="lg" className="w-full bg-tejas-saffron text-white hover:bg-tejas-saffron/90 sm:w-auto">
                Create Student Account
              </Button>
            </Link>
            <Link href="/learn/login">
              <Button size="lg" variant="outline" className="w-full border-white/40 text-white hover:bg-white/10 sm:w-auto">
                Student Login
              </Button>
            </Link>
            <Link href="/syllabus">
              <Button size="lg" variant="outline" className="w-full border-white/40 text-white hover:bg-white/10 sm:w-auto">
                Syllabus
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <SyllabusQuickLinks />
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-4 sm:px-6 lg:px-8" aria-label="Key facts">
        <div className="grid gap-3 sm:grid-cols-3">
          <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-blue">Price</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              {formatInr(PORTAL_EBOOK_FEE_INR)} per applicable stream. Included mock tests are not billed again. Separate from school Olympiad registration (₹150/stream).
            </p>
          </article>
          <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-blue">Eligibility</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              English & Mathematics: Classes 3–10. Future Tech: Classes 6–10. One account, one class; multiple streams may be purchased when eligible.
            </p>
          </article>
          <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-blue">Payment location</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              Only inside the signed-in student dashboard → Payment. Not on the public create-account form, and not on school registration.
            </p>
          </article>
        </div>
      </section>

      <section id="how-to-register" className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-tejas-ink">
          How to Register and Access E-books
        </h2>
        <ol className="mt-8 space-y-4">
          {journey.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.n} className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas sm:p-6">
                <div className="flex flex-wrap items-start gap-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-tejas-blue text-lg font-bold text-white">
                    {step.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Icon className="h-5 w-5 text-tejas-saffron" aria-hidden />
                      <h3 className="text-lg font-bold text-tejas-ink">{step.titleEn}</h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-tejas-muted">{step.bodyEn}</p>
                    {"cta" in step && step.cta ? (
                      <Link href={step.cta.href} className="mt-4 inline-block">
                        <Button size="sm">{step.cta.label}</Button>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 rounded-3xl border border-tejas-border bg-tejas-ivory p-5 text-sm leading-relaxed text-tejas-ink sm:p-6">
          <h3 className="font-bold text-tejas-blue">Before you start — portal rules</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>One account works on one device at a time. Signing in on a second device signs out the first.</li>
            <li>Mock tests: 30 minutes, one attempt. Do not close the test page while a test is running.</li>
            <li>Payment opens only the subject you paid for. Pay ₹49 for each subject separately.</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-10 sm:px-6 lg:px-8" aria-labelledby="publication-heading">
        <div className="rounded-3xl border border-tejas-border bg-white p-6 shadow-tejas">
          <h2 id="publication-heading" className="text-xl font-bold text-tejas-blue">
            Live publication status
          </h2>
          <p className="mt-2 text-sm text-tejas-muted">
            Subject totals below are read from the live publication table for this environment. Counts are not hardcoded. Reading still needs verified payment plus publication.
          </p>
          <div className="mt-4 text-sm leading-relaxed text-tejas-ink">
            <PublicationStatus />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-10 sm:px-6 lg:px-8" aria-labelledby="help-heading">
        <div className="mb-4 flex items-center gap-2">
          <HelpCircle className="h-6 w-6 text-tejas-saffron" aria-hidden />
          <h2 id="help-heading" className="text-2xl font-bold text-tejas-ink">Common mistakes</h2>
        </div>
        <p className="mb-4 text-sm text-tejas-muted">
          Do not make a second payment only because verification is still pending.
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {mistakes.map((item) => (
            <li key={item.title} className="rounded-2xl border border-tejas-border bg-white p-4 shadow-sm">
              <p className="font-semibold text-tejas-ink">{item.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-tejas-muted">{item.action}</p>
            </li>
          ))}
        </ul>
        <aside className="mt-6 rounded-3xl border border-tejas-saffron/30 bg-white p-5 shadow-tejas">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-tejas-saffron" aria-hidden />
            <div>
              <h3 className="font-bold text-tejas-ink">Support</h3>
              <p className="mt-2 text-sm text-tejas-muted">
                Email:{" "}
                <a className="font-semibold text-tejas-blue underline" href={`mailto:${currentCycle.academicEnquiries}`}>
                  {currentCycle.academicEnquiries}
                </a>
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {currentCycle.phones.map((phone) => (
                  <li key={phone.tel}>
                    <a className="font-semibold text-tejas-blue underline" href={`tel:${phone.tel}`}>
                      {phone.display}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </section>

      <section className="border-t border-tejas-border bg-white py-10">
        <div className="mx-auto max-w-5xl px-4 text-sm text-tejas-muted sm:px-6 lg:px-8">
          <p>
            School Olympiad registration is separate:{" "}
            <Link className="font-semibold text-tejas-blue underline" href="/schools/register">
              /schools/register
            </Link>
            . That form does not purchase an e-book. Official syllabus:{" "}
            <Link className="font-semibold text-tejas-blue underline" href="/syllabus">
              /syllabus
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
