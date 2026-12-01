import Link from "next/link";
import { createMetadata } from "@/config/seo";
import { PageHero } from "@/components/shared/PageHero";
import { RegistrationClosedNotice } from "@/components/registration/RegistrationClosedNotice";
import { IndividualRegistrationForm } from "@/app/schools/register/individual/individual-form";
import { officialPublicPayment } from "@/lib/registration/official-bank";
import { paymentProofsAccepted } from "@/lib/registration/durable";
import { isOlympiadRegistrationOpen, REGISTRATION_CLOSED_MESSAGE } from "@/lib/registration/registration-window";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "Individual registration",
  description: "Register one student for TEJAS Olympiad 2026–27 at ₹150 per selected stream, payable in full to TEJAS.",
  path: "/schools/register/individual",
});

export default function IndividualRegistrationPage() {
  const open = isOlympiadRegistrationOpen();
  const payment = officialPublicPayment(paymentProofsAccepted());
  return (
    <>
      <PageHero
        eyebrow="Individual registration"
        title={open ? "Register one student" : REGISTRATION_CLOSED_MESSAGE}
        subtitle={
          open
            ? "₹150 per selected stream. There is no school share. The full amount is payable to TEJAS. Printed books are not offered in this release."
            : "New individual registrations are no longer accepted. Existing registrations and the student portal remain available."
        }
        primaryCta={open ? { label: "School registration", href: "/schools/register" } : { label: "Student portal", href: "/learn" }}
      />
      <section className="py-12">
        <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
          {open ? (
            <>
              <p className="text-sm leading-relaxed text-tejas-muted">
                Prefer school upload for many students? Use the{" "}
                <Link className="font-semibold text-tejas-blue underline" href="/schools/register">
                  school registration form
                </Link>
                . E-book and mock-test access is a separate ₹49-per-stream purchase in the student portal.
              </p>
              <IndividualRegistrationForm payment={payment} />
            </>
          ) : (
            <RegistrationClosedNotice channel="individual" />
          )}
        </div>
      </section>
    </>
  );
}
