import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { SyllabusQuickLinks } from "@/components/shared/SyllabusQuickLinks";
import { createMetadata } from "@/config/seo";
import { RegisterForm } from "@/app/learn/register/register-form";

export const metadata = createMetadata({
  title: "Student registration",
  description: "Register a TEJAS student account with stream(s) and class. Payment is done later from the signed-in dashboard.",
  path: "/learn/register",
});

export default function RegisterPage() {
  return (
    <>
      <PageHero
        eyebrow="Student portal"
        title="Create a student account"
        subtitle="Enter student details, choose one or more streams and a class, then set a password. This form does not take payment — after sign-in, open Payment in the dashboard to pay ₹49 per unpaid stream."
      />
      <section className="py-8">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
          <SyllabusQuickLinks compact />
          <p className="rounded-2xl border border-tejas-border bg-white px-4 py-3 text-sm text-tejas-muted shadow-sm">
            Full parent journey (Hindi + English):{" "}
            <Link className="font-semibold text-tejas-blue underline" href="/learn#how-to-register">
              How to Register and Access E-books
            </Link>
            . Already have an account?{" "}
            <Link className="font-semibold text-tejas-blue underline" href="/learn/login">
              Student Login
            </Link>
            .
          </p>
          <RegisterForm />
        </div>
      </section>
    </>
  );
}
