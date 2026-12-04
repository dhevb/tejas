import { PageHero } from "@/components/shared/PageHero";
import { createMetadata } from "@/config/seo";
import { ResetForm } from "@/app/learn/reset/reset-form";
import { passwordResetEnabled } from "@/lib/portal/staff-password-reset";

export const metadata = createMetadata({
  title: "Reset password",
  description: "Set a new password for the TEJAS student portal with a staff-issued reset link.",
  path: "/learn/reset",
});

export default function ResetPasswordPage() {
  const enabled = passwordResetEnabled();
  return (
    <>
      <PageHero
        eyebrow="Student portal"
        title="Reset your password"
        subtitle={
          enabled
            ? "Use the one-time reset link shared by the TEJAS team after verifying your identity. Links expire 30 minutes after they are created."
            : "Password reset is not available here yet."
        }
      />
      <section className="py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {enabled ? (
            <ResetForm />
          ) : (
            <p className="mx-auto max-w-xl text-center text-sm text-tejas-muted">
              Password reset is not available yet. If you cannot sign in, please contact the TEJAS team for help
              with your account.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
