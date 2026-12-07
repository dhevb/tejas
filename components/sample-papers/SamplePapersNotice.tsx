"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { samplePaperNoticeAllowed } from "@/content/sample-papers";

const DISMISS_KEY = "tejas-sample-papers-dismissed-2026-27";
const SHOWN_KEY = "tejas-sample-papers-shown";

export function SamplePapersNotice() {
  const pathname = usePathname();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!samplePaperNoticeAllowed(pathname)) return;
    let dismissed = false;
    let shown = false;
    try {
      dismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
      shown = window.sessionStorage.getItem(SHOWN_KEY) === "1";
    } catch {
      return;
    }
    if (dismissed || shown) return;
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SHOWN_KEY, "1");
      } catch {
        return;
      }
      setOpen(true);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.querySelector<HTMLElement>("button, a")?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>("button, a"));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [open]);

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
      window.sessionStorage.setItem(SHOWN_KEY, "1");
    } catch {
      // Dismissal still closes the dialog when storage is unavailable.
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-tejas-blue/45 p-4 sm:items-center">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-tejas-lg"
      >
        <div className="flex items-start justify-between gap-4">
          <p id={titleId} className="text-xl font-bold text-tejas-blue">
            Prepare for TEJAS Olympiad with Free Sample Papers!
          </p>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-lg px-2 py-1 text-sm font-semibold text-tejas-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron"
            aria-label="Close free sample papers announcement"
          >
            Close
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-tejas-muted">
          Free sample papers are now available for English, Mathematics and Future Tech. Choose your class and download your PDF.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/sample-papers"
            onClick={dismiss}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-tejas-saffron px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-blue"
          >
            Download Free Sample Papers
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-tejas-blue ring-1 ring-tejas-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron"
          >
            Explore Later
          </button>
        </div>
      </div>
    </div>
  );
}
