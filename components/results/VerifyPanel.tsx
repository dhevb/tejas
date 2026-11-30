import React from "react";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RESULTS_OPEN_LABEL, RESULTS_OPEN_SHORT, awardLabel, type VerifyOutcome } from "@/lib/results/demo";

/**
 * Verification page body — layout/design only.
 *
 * Shows ONLY: name, class, stream, school, award. Marks, rank and date of birth are not part of the
 * data type and are never rendered. Real verification is not built (code format, lookup and
 * storage are owner decisions D7, BLOCKED) so there is no real database lookup anywhere here.
 */

const FIELD_LABELS = ["Student name", "Class", "Stream", "School", "Award"] as const;

export const NEVER_SHOWN_NOTICE = "Marks, rank and date of birth are never shown on this page.";

function PlaceholderRows() {
  return (
    <dl className="mt-6 divide-y divide-stone-200 rounded-xl border border-stone-200" data-testid="verify-placeholder-rows">
      {FIELD_LABELS.map((label) => (
        <div key={label} className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-tejas-muted">{label}</dt>
          <dd className="h-4 w-40 rounded bg-stone-200" aria-label={`${label} will appear here`} />
        </div>
      ))}
    </dl>
  );
}

export function VerifyPanel({ outcome }: { outcome: VerifyOutcome }) {
  if (outcome.state === "demo") {
    const r = outcome.record;
    const rows: Array<[string, string]> = [
      ["Student name", r.studentName],
      ["Class", r.classLabel],
      ["Stream", r.stream],
      ["School", r.schoolName],
      ["Award", awardLabel(r)],
    ];
    return (
      <div data-testid="verify-demo-record" className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="success">
            <ShieldCheck className="mr-1 h-3.5 w-3.5" aria-hidden />
            Demo record
          </Badge>
          <Badge variant="outline">Synthetic data — not a real student</Badge>
        </div>
        <dl className="mt-6 divide-y divide-stone-200 rounded-xl border border-stone-200">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-xs font-semibold uppercase tracking-wide text-tejas-muted">{label}</dt>
              <dd className="text-sm font-medium text-tejas-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-tejas-muted">{NEVER_SHOWN_NOTICE}</p>
      </div>
    );
  }

  if (outcome.state === "demo-unknown") {
    return (
      <div data-testid="verify-demo-unknown" className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <Badge variant="outline">Design preview</Badge>
        <h2 className="mt-4 text-lg font-bold text-tejas-blue">No demo record for this code</h2>
        <p className="mt-2 text-sm text-tejas-muted">
          Design preview mode only recognises the built-in sample codes. Real verification opens after results are
          published on {RESULTS_OPEN_LABEL}.
        </p>
        <p className="mt-4 text-xs text-tejas-muted">{NEVER_SHOWN_NOTICE}</p>
      </div>
    );
  }

  return (
    <div data-testid="verify-not-open" className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="gold">Opens {RESULTS_OPEN_SHORT}</Badge>
        <Badge variant="outline">Layout preview</Badge>
      </div>
      <h2 className="mt-4 text-lg font-bold text-tejas-blue">Certificate verification opens {RESULTS_OPEN_LABEL}</h2>
      <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
        No certificate has been issued yet and no record is looked up on this page. After results are published, a
        valid code will show the student&rsquo;s name, class, stream, school and award. The grey bars below show where
        each detail will appear.
      </p>
      <PlaceholderRows />
      <p className="mt-4 text-xs text-tejas-muted">{NEVER_SHOWN_NOTICE}</p>
    </div>
  );
}
