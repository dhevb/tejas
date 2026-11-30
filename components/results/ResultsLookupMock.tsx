import React from "react";
import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RESULTS_OPEN_LABEL, RESULTS_OPEN_SHORT } from "@/lib/results/demo";

/**
 * Design-only mock of the future result lookup form.
 *
 * It never submits, never calls an API and never reads student data:
 *  - no <form action>, no onSubmit, no fetch
 *  - every control is disabled and the whole form is aria-disabled
 *  - the lookup method (roll number / verification code / other) is an OWNER decision (D7, BLOCKED)
 *    so the fields below are illustrative placeholders only.
 */
export function ResultsLookupMock() {
  return (
    <section
      aria-labelledby="results-lookup-heading"
      data-testid="results-lookup-mock"
      className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="gold">Opens {RESULTS_OPEN_SHORT}</Badge>
        <Badge variant="outline">Design preview</Badge>
      </div>
      <h2 id="results-lookup-heading" className="mt-4 text-xl font-bold text-tejas-blue">
        Result lookup — opens {RESULTS_OPEN_LABEL}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
        This form is a preview of how result lookup will look. It is switched off and cannot search anything
        until results are published on {RESULTS_OPEN_LABEL}.
      </p>

      <form aria-describedby="results-lookup-note" noValidate className="mt-6">
        <fieldset disabled className="space-y-4 opacity-70">
          <legend className="sr-only">Result lookup (not yet available)</legend>
          <div>
            <label htmlFor="results-roll-number" className="block text-sm font-medium text-tejas-ink">
              TEJAS roll number
            </label>
            <input
              id="results-roll-number"
              name="rollNumber"
              type="text"
              disabled
              placeholder="Available on 12 Jan 2027"
              autoComplete="off"
              className="mt-1 w-full cursor-not-allowed rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="results-verification" className="block text-sm font-medium text-tejas-ink">
              Second lookup detail
            </label>
            <input
              id="results-verification"
              name="secondDetail"
              type="text"
              disabled
              placeholder="Lookup method to be announced"
              autoComplete="off"
              className="mt-1 w-full cursor-not-allowed rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-600"
          >
            <Lock className="h-4 w-4" aria-hidden />
            Opens {RESULTS_OPEN_SHORT}
          </button>
        </fieldset>
        <p id="results-lookup-note" className="mt-4 text-xs leading-relaxed text-tejas-muted">
          No student data is searched or shown here. Never share a roll number or verification code with anyone
          who is not the student&rsquo;s parent or school.
        </p>
      </form>
    </section>
  );
}
