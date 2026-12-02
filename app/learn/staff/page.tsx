import { createMetadata } from "@/config/seo";
import { StaffConsole } from "@/app/learn/staff/staff-console";
import { learnStaffEnvironment, reviewerLoginEnabled } from "@/lib/registration/learn-staff-auth";

export const dynamic = "force-dynamic";

export const metadata = createMetadata({
  title: "TEJAS Olympiad e-book inventory",
  description: "Staff inventory for TEJAS Olympiad e-books and mock tests.",
  path: "/learn/staff",
  noIndex: true,
});

export default function StaffPage() {
  const environment = learnStaffEnvironment();
  const envLabel =
    environment === "production"
      ? "Production"
      : environment === "preview"
        ? "Preview"
        : "This development";
  const dbCopy =
    environment === "production"
      ? "Saving a publication status writes that status to the Production publication store."
      : environment === "preview"
        ? "Saving a publication status writes that status to this Preview environment’s publication overlay / database."
        : "Saving a publication status writes that status to this environment’s local or configured portal store.";

  return (
    <section className="min-h-[70vh] bg-gradient-to-b from-tejas-ivory via-white to-tejas-ivory/40 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#C6530A]">TEJAS Olympiad</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-tejas-blue sm:text-4xl">
          Learning content management
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-tejas-muted sm:text-base">
          Owner and authorised content reviewers manage e-book inventory, quality flags, publication, student
          stream/class corrections, and payment verification. {dbCopy} A published book or mock test then opens for
          a student who has the matching stream and class and a verified ₹49 payment. This action does not deploy the
          website. School staff do not receive inventory accounts. Environment: {envLabel}.
        </p>
        <div className="mt-8">
          <StaffConsole reviewerLoginEnabled={reviewerLoginEnabled()} environment={environment} />
        </div>
      </div>
    </section>
  );
}
