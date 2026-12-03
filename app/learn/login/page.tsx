import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { createMetadata } from "@/config/seo";
import { LoginForm } from "@/app/learn/login/login-form";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Student sign in",
    description: "Sign in to the TEJAS e-book and mock-test portal.",
    path: "/learn/login",
  }),
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return (
    <>
      <PageHero eyebrow="Student portal" title="Sign in" subtitle="Sign in with the email and password used when the student account was created." />
      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="mx-auto mb-4 max-w-md rounded-2xl border border-tejas-border bg-tejas-ivory px-4 py-3 text-sm text-tejas-ink" role="note">
            One account works on one device at a time. Signing in on a second device signs out the first.
          </p>
          <LoginForm />
          <p className="mx-auto mt-4 max-w-md text-sm text-tejas-muted">
            Forgot password? Email <a className="font-semibold text-tejas-blue underline" href="mailto:tejas@dhe.org.in?subject=TEJAS%20portal%20password%20reset">tejas@dhe.org.in</a> from the registered email with the student&apos;s name and class. Do not create a second account.
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm text-tejas-muted">New student? <Link className="font-semibold text-tejas-blue underline" href="/learn/register">Create an account</Link></p>
        </div>
      </section>
    </>
  );
}
