"use client";

import { Printer } from "lucide-react";

/** Opens the browser print dialog. Choose "Save as PDF" there to get a PDF copy. */
export function PrintButton({ label = "Print / Save as PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-tejas-border bg-white px-4 py-2 text-sm font-semibold text-tejas-ink hover:border-tejas-blue print:hidden"
    >
      <Printer className="h-4 w-4" aria-hidden />
      {label}
    </button>
  );
}
