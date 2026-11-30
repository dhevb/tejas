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

/** Presentational five-step overview. The detailed steps below stay the source of truth. */
const flowSteps = [
  { icon: UserPlus, titleEn: "Account", titleHi: "खाता बनाएँ" },
  { icon: LogIn, titleEn: "Log in", titleHi: "लॉग इन करें" },
  { icon: CreditCard, titleEn: `Pay ${formatInr(PORTAL_EBOOK_FEE_INR)}`, titleHi: `${formatInr(PORTAL_EBOOK_FEE_INR)} भुगतान करें` },
  { icon: KeyRound, titleEn: "Upload screenshot + UTR", titleHi: "स्क्रीनशॉट और UTR भेजें" },
  { icon: BookOpen, titleEn: "Book opens", titleHi: "पुस्तक खुलती है" },
] as const;

const journey = [
  {
    n: "1",
    icon: UserPlus,
    titleEn: "Create student account",
    titleHi: "छात्र खाता बनाएँ",
    bodyEn:
      "Open Create Student Account. Enter student name, parent/guardian name, 10-digit mobile, email (used to log in), school name, one or more streams, and class. Create a password of at least 8 characters. Account creation does not take payment.",
    bodyHi:
      "«Create Student Account» खोलें। विद्यार्थी का नाम, अभिभावक का नाम, 10 अंकों का मोबाइल, ईमेल (लॉगिन के लिए), स्कूल, एक या अधिक विषय (stream) और कक्षा भरें। कम से कम 8 अक्षर का पासवर्ड बनाएँ। खाता बनाने पर भुगतान नहीं होता।",
    cta: { href: "/learn/register", label: "Create Student Account" },
  },
  {
    n: "2",
    icon: LogIn,
    titleEn: "Sign in",
    titleHi: "साइन इन करें",
    bodyEn:
      "After the account is created you are signed in automatically. Later, use Student Login (header icon or /learn/login) with the same email and password. There is no self-service forgot-password link yet — contact support if the password is lost.",
    bodyHi:
      "खाता बनने के बाद आप स्वतः साइन इन हो जाते हैं। बाद में Student Login (/learn/login) से उसी ईमेल और पासवर्ड से प्रवेश करें। फॉरगॉट-पासवर्ड लिंक अभी नहीं है — पासवर्ड भूलने पर सहायता से संपर्क करें।",
    cta: { href: "/learn/login", label: "Student Login" },
  },
  {
    n: "3",
    icon: CreditCard,
    titleEn: "Open payment inside the student dashboard",
    titleHi: "डैशबोर्ड से भुगतान खोलें",
    bodyEn:
      "Payment starts only after login, from the student dashboard (My Learning) → Payment (/learn/pay). The public registration form does not collect the e-book fee. Select the unpaid stream you want to pay for.",
    bodyHi:
      "भुगतान केवल लॉगिन के बाद छात्र डैशबोर्ड → Payment (/learn/pay) से शुरू होता है। सार्वजनिक रजिस्ट्रेशन फ़ॉर्म ई-बुक शुल्क नहीं लेता। जिस unpaid विषय का भुगतान करना है उसे चुनें।",
    cta: { href: "/learn/dashboard", label: "Open student dashboard" },
  },
  {
    n: "4",
    icon: BookOpen,
    titleEn: `Pay ${formatInr(PORTAL_EBOOK_FEE_INR)} per applicable stream`,
    titleHi: `प्रत्येक लागू विषय के लिए ${formatInr(PORTAL_EBOOK_FEE_INR)}`,
    bodyEn:
      "Each applicable stream costs ₹49. Included mock tests are not charged separately. Already purchased streams are not charged again. Each stream is paid with its own ₹49 transfer.",
    bodyHi:
      "प्रत्येक लागू विषय का शुल्क ₹49 है। शामिल मॉक टेस्ट अलग से नहीं लगते। पहले खरीदे गए विषय दोबारा नहीं लगते। प्रत्येक विषय का भुगतान अलग ₹49 ट्रांसफ़र से करें।",
  },
  {
    n: "5",
    icon: KeyRound,
    titleEn: "Pay and upload proof",
    titleHi: "भुगतान करें और प्रमाण अपलोड करें",
    bodyEn:
      "Pay ₹49 for each stream by bank transfer, then upload the payment screenshot and enter the UTR. Each stream is paid with its own ₹49 transfer. Example only (not a real payment): UTR 123456789012.",
    bodyHi:
      "प्रत्येक विषय के लिए ₹49 बैंक ट्रांसफ़र करें, फिर भुगतान स्क्रीनशॉट अपलोड करें और UTR दर्ज करें। प्रत्येक विषय का अलग ₹49 ट्रांसफ़र आवश्यक है। केवल उदाहरण: UTR 123456789012।",
  },
  {
    n: "6",
    icon: ShieldCheck,
    titleEn: "Access opens",
    titleHi: "पहुँच खुलती है",
    bodyEn:
      "Access usually opens at once. If the screenshot cannot be read automatically, staff check it and open access. The dashboard shows Pending verification until then.",
    bodyHi:
      "पहुँच आमतौर पर तुरंत खुल जाती है। यदि स्क्रीनशॉट स्वतः नहीं पढ़ा जा सके, तो कर्मचारी जाँच कर पहुँच खोलते हैं। तब तक डैशबोर्ड पर Pending verification दिखता है।",
  },
  {
    n: "7",
    icon: CheckCircle2,
    titleEn: "Open e-book and mock tests",
    titleHi: "ई-बुक और मॉक टेस्ट खोलें",
    bodyEn:
      "When verified and published, open the entitled e-book from My Books. Each purchased stream includes five mock tests for that book, subject to class rules. Future Tech Book 1 remains readable with a Book 2 entitlement (Book 1 mock tests stay with a Book 1 purchase).",
    bodyHi:
      "सत्यापन और प्रकाशन के बाद My Books से अधिकृत ई-बुक खोलें। प्रत्येक खरीदे गए विषय में उस पुस्तक के पाँच मॉक टेस्ट शामिल हैं (कक्षा नियमों के साथ)। Future Tech Book 2 पात्रता के साथ Book 1 पढ़ने के लिए उपलब्ध रहता है।",
  },
] as const;

const mistakes = [
  {
    title: "Wrong mobile number / गलत मोबाइल",
    action: "Correct the number only through support with proof of identity. Do not create a second account to “fix” it.",
  },
  {
    title: "Wrong class or stream / गलत कक्षा या विषय",
    action: "Class and streams are locked after registration. Ask staff for a documented correction. Do not pay again hoping it will change the class.",
  },
  {
    title: "Forgot password / पासवर्ड भूल गए",
    action: "There is no automated reset yet. Email tejas@dhe.org.in or call the support numbers below with the registered email and student name.",
  },
  {
    title: "Already purchased a stream / विषय पहले खरीदा",
    action: "The pay page marks that stream as Already purchased. Do not transfer ₹49 again for it.",
  },
  {
    title: "Payment successful but not showing / भुगतान हुआ पर नहीं दिख रहा",
    action: "Sign in again and open Payment. Confirm you reported the UTR for the correct stream. Wait for verification — do not make a second payment while status is pending.",
  },
  {
    title: "Incorrect UTR / गलत UTR",
    action: "Contact support with the bank SMS/receipt. Do not invent a new UTR or pay a second time solely because of a typing error.",
  },
  {
    title: "Payment reported but not verified / रिपोर्ट हुआ, सत्यापित नहीं",
    action: "Wait for staff verification. Reported ≠ verified. Do not pay again while pending.",
  },
  {
    title: "Book not yet published / पुस्तक अभी प्रकाशित नहीं",
    action: "Publication status below is live from the system. Unpublished books stay locked even after verified payment.",
  },
  {
    title: "Mock test not opening / मॉक टेस्ट नहीं खुल रहा",
    action: "Needs verified entitlement for that stream, a published test, and the correct class. Check dashboard status before contacting support.",
  },
] as const;

export default function LearnHomePage() {
  return (
    <div className="bg-tejas-ivory">
      <section className="bg-tejas-blue text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-tejas-gold">Student portal · अभिभावक मार्गदर्शिका</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            E-book and mock tests
          </h1>
          <p className="mt-2 font-hindi text-xl text-white/85">ई-बुक और मॉक टेस्ट</p>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">
            {formatInr(PORTAL_EBOOK_FEE_INR)} per stream gives you the e-book and five mock tests. Five simple steps below.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/learn/register">
              <Button size="lg" className="h-16 w-full bg-tejas-saffron px-10 text-lg text-white hover:bg-tejas-saffron/90 sm:w-auto">
                Create account · खाता बनाएँ
              </Button>
            </Link>
            <Link href="/learn/login">
              <Button size="lg" variant="outline" className="w-full border-white/40 text-white hover:bg-white/10 sm:w-auto">
                Student Login
              </Button>
            </Link>
            <Link href="/syllabus">
              <Button size="lg" variant="outline" className="w-full border-white/40 text-white hover:bg-white/10 sm:w-auto">
                Syllabus · पाठ्यक्रम
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8" aria-labelledby="flow-heading">
        <h2 id="flow-heading" className="text-3xl font-bold tracking-tight text-tejas-ink">
          How it works
        </h2>
        <p lang="hi" className="mt-1 font-hindi text-lg text-tejas-muted">पाँच आसान चरण</p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {flowSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.titleEn}
                className="relative rounded-3xl border border-tejas-border bg-white p-5 text-center shadow-tejas"
              >
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tejas-blue text-lg font-bold text-white">
                  {index + 1}
                </span>
                <Icon className="mx-auto mt-3 h-6 w-6 text-tejas-saffron" aria-hidden />
                <h3 className="mt-2 text-lg font-bold text-tejas-ink">{step.titleEn}</h3>
                <p lang="hi" className="font-hindi font-semibold text-tejas-blue">{step.titleHi}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 text-center">
          <Link href="/learn/register">
            <Button size="lg" className="h-16 w-full px-10 text-lg sm:w-auto">
              Create account · खाता बनाएँ
            </Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <SyllabusQuickLinks />
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-4 sm:px-6 lg:px-8" aria-label="Key facts">
        <div className="grid gap-3 sm:grid-cols-3">
          <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-blue">Price · शुल्क</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              {formatInr(PORTAL_EBOOK_FEE_INR)} per applicable stream. Included mock tests are not billed again. Separate from school Olympiad registration (₹150/stream).
            </p>
          </article>
          <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-blue">Eligibility · पात्रता</h2>
            <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
              English & Mathematics: Classes 3–10. Future Tech: Classes 6–10. One account, one class; multiple streams may be purchased when eligible.
            </p>
          </article>
          <article className="rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas">
            <h2 className="text-lg font-bold text-tejas-blue">Payment location · भुगतान कहाँ</h2>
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
        <p className="mt-2 font-hindi text-lg text-tejas-muted">ई-बुक के लिए रजिस्ट्रेशन और पढ़ने की प्रक्रिया</p>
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
                    <p className="mt-1 font-hindi text-sm font-semibold text-tejas-blue">{step.titleHi}</p>
                    <p className="mt-3 text-sm leading-relaxed text-tejas-muted">{step.bodyEn}</p>
                    <p className="mt-2 font-hindi text-sm leading-relaxed text-tejas-muted">{step.bodyHi}</p>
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
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-10 sm:px-6 lg:px-8" aria-labelledby="publication-heading">
        <div className="rounded-3xl border border-tejas-border bg-white p-6 shadow-tejas">
          <h2 id="publication-heading" className="text-xl font-bold text-tejas-blue">
            Live publication status · प्रकाशन स्थिति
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
          <h2 id="help-heading" className="text-2xl font-bold text-tejas-ink">Common mistakes · सामान्य गलतियाँ</h2>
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
              <h3 className="font-bold text-tejas-ink">Support · सहायता</h3>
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
              Register your school
            </Link>
            . That form does not purchase an e-book. Official syllabus:{" "}
            <Link className="font-semibold text-tejas-blue underline" href="/syllabus">
              Syllabus · पाठ्यक्रम
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
