import { PageHero } from "@/components/shared/PageHero";
import { createMetadata } from "@/config/seo";
import { ResetForm } from "@/app/learn/reset/reset-form";

export const metadata = createMetadata({
  title: "Reset password",
  description: "Set a new password for the TEJAS student portal with a staff-issued reset link.",
  path: "/learn/reset",
});

export default function ResetPasswordPage() {
  return (
    <>
      <PageHero
        eyebrow="Student portal"
        title="Reset your password"
        subtitle="Use the one-time reset link shared by the TEJAS team after verifying your identity. Links expire 30 minutes after they are created."
      />
      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <ResetForm />
        </div>
      </section>
    </>
  );
}
