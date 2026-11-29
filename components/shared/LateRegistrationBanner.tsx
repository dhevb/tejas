import { registrationPhase } from "@/content/current-cycle";

/** Site-wide display banner after 30 Nov while late registration remains open. */
export function LateRegistrationBanner() {
  if (registrationPhase() !== "late") return null;

  return (
    <div className="border-b border-tejas-gold/40 bg-tejas-gold/15 px-4 py-2 text-center text-sm text-tejas-ink">
      <p>
        Late registration is open. Contact{" "}
        <a className="font-semibold underline" href="mailto:tejas@dhe.org.in">
          tejas@dhe.org.in
        </a>{" "}
        or{" "}
        <a className="font-semibold underline" href="tel:+919988690588">
          +91 99886 90588
        </a>
        .
      </p>
      <p lang="hi" className="font-hindi mt-0.5 text-tejas-muted">
        विलंब से पंजीकरण अभी खुला है।
      </p>
    </div>
  );
}
