"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Button } from "@/components/ui/button";
import {
  canonicalEbookUrl,
  ebookDownloadFilename,
  completePdfBytes,
  ebookDownloadRequest,
  ebookSharePayload,
} from "@/lib/learn/ebook-delivery";
import { canvasBackingSize, fitScaleFor } from "@/lib/learn/reader-render";

const MIN_SCALE = 0.5;
const MAX_SCALE = 2.5;

type LoadedBook = {
  pdf: PDFDocumentProxy;
  annotationMode: number;
};

type FitMode = "width" | "page" | null;

function positionKey(bookId: string) {
  return `tejas-ebook-page:${bookId}`;
}

/**
 * A failed document open can poison PDF.js for the rest of the page session
 * (its worker falls back to a fake worker that never recovers), so the only
 * reliable recovery is a full page reload. Allow at most two automatic ones
 * per book within five minutes; manual retries are never blocked.
 */
function claimAutoReload(bookId: string): boolean {
  try {
    const key = `tejas-ebook-autoreload:${bookId}`;
    const now = Date.now();
    const recent = (JSON.parse(window.sessionStorage.getItem(key) ?? "[]") as number[]).filter(
      (at) => now - at < 5 * 60_000,
    );
    if (recent.length >= 2) return false;
    recent.push(now);
    window.sessionStorage.setItem(key, JSON.stringify(recent));
    return true;
  } catch {
    return false;
  }
}

/** Map a PDF.js load failure to the reader's usual student-facing messages. */
function loadErrorMessage(reason: unknown): string {
  const status = (reason as { status?: number } | null)?.status;
  if (status === 401) return "Your session expired. Sign in again to continue reading.";
  if (status === 403) return "This e-book is not available for this account.";
  if (reason instanceof Error && reason.name === "InvalidPDFException") {
    return "The e-book file looks damaged. Ask TEJAS support to replace this PDF.";
  }
  return "The e-book could not be opened.";
}

/** Track the live device pixel ratio (changes with browser zoom / moving across monitors). */
function useDevicePixelRatio(): number {
  const [ratio, setRatio] = useState(1);
  useEffect(() => {
    let media: MediaQueryList | null = null;
    const update = () => {
      const next = Math.max(1, window.devicePixelRatio || 1);
      setRatio(next);
      media?.removeEventListener("change", update);
      media = window.matchMedia(`(resolution: ${next}dppx)`);
      media.addEventListener("change", update);
    };
    update();
    return () => media?.removeEventListener("change", update);
  }, []);
  return ratio;
}

export function BookReader({
  bookId,
  title,
  streamName,
  assignedClasses,
}: {
  bookId: string;
  title: string;
  streamName?: string;
  assignedClasses: readonly number[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [book, setBook] = useState<LoadedBook | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [scale, setScale] = useState(1);
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [fitMode, setFitMode] = useState<FitMode>(null);
  const [pageSize, setPageSize] = useState<{ width: number; height: number } | null>(null);
  const pixelRatio = useDevicePixelRatio();
  const pageCount = book?.pdf.numPages ?? 0;
  const [actionError, setActionError] = useState("");
  const [shareNote, setShareNote] = useState("");
  const [busy, setBusy] = useState<"download" | "print" | "share" | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: { destroy: () => Promise<void> } | null = null;
    let pdf: PDFDocumentProxy | null = null;
    setBook(null);
    setError("");
    setLoading(true);
    setFitMode(null);
    setPageSize(null);
    const saved = Number(typeof window !== "undefined" ? window.sessionStorage.getItem(positionKey(bookId)) : 0);
    const initial = Number.isInteger(saved) && saved > 0 ? saved : 1;
    setPage(initial);
    // Resume where the student left off once the book is open (also used to
    // land back on the same page after an automatic recovery reload).
    if (initial > 1) resumeRef.current = initial;
    (async () => {
      try {
        // Load from /public (not the webpack-bundled package) so Next.js eval
        // source maps cannot break pdfjs-dist ESM exports in development.
        // Public path is resolved at runtime; ambient types live in types/pdfjs-public.d.ts.
        // @ts-expect-error /pdfjs/pdf.min.mjs is copied to public/ by copy-pdfjs-assets.mjs
        const pdfjs = (await import(/* webpackIgnore: true */ "/pdfjs/pdf.min.mjs")) as typeof import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
        if (cancelled) return;
        // Load the book through the private file API with HTTP ranges only:
        // PDF.js fetches just the byte ranges needed for the pages being
        // painted (1 MiB chunks, no background auto-fetch, streaming off so
        // no progressive whole-file download runs underneath), letting a
        // 50-95 MB book open on its first pages. The session cookie rides
        // along (same-origin); every range request still passes the
        // server-side session and entitlement checks.
        const fileUrl = new URL(`/api/learn/books/${encodeURIComponent(bookId)}/file`, window.location.origin).href;
        const task = pdfjs.getDocument({
          url: fileUrl,
          withCredentials: true,
          rangeChunkSize: 1024 * 1024,
          disableAutoFetch: true,
          disableRange: false,
          disableStream: true,
          isEvalSupported: false,
          enableXfa: false,
          wasmUrl: "/pdfjs/wasm/",
          standardFontDataUrl: "/pdfjs/standard_fonts/",
        });
        loadingTask = task;
        const opened = await task.promise;
        if (cancelled) {
          await opened.destroy();
          return;
        }
        pdf = opened;
        try {
          const first = await opened.getPage(1);
          const viewport = first.getViewport({ scale: 1 });
          if (!cancelled) setPageSize({ width: viewport.width, height: viewport.height });
          first.cleanup();
        } catch {
          // Page-size hint is best-effort; rendering still works without it.
        }
        if (!cancelled) setBook({ pdf: opened, annotationMode: pdfjs.AnnotationMode.DISABLE });
      } catch (reason) {
        if (!cancelled) setError(loadErrorMessage(reason));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      if (pdf) void pdf.destroy();
      else void loadingTask?.destroy();
    };
  }, [bookId, reloadToken]);

  const applyFit = useCallback(
    async (opened: PDFDocumentProxy, mode: Exclude<FitMode, null>) => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const first = await opened.getPage(1);
      const viewport = first.getViewport({ scale: 1 });
      const next = fitScaleFor(
        viewport.width,
        viewport.height,
        scroller.clientWidth,
        scroller.clientHeight,
        mode,
        MIN_SCALE,
        MAX_SCALE,
      );
      first.cleanup();
      setScale(next);
    },
    [],
  );

  const fitWidth = useCallback(
    (opened: PDFDocumentProxy) => {
      setFitMode("width");
      void applyFit(opened, "width");
    },
    [applyFit],
  );

  const fitPage = useCallback(
    (opened: PDFDocumentProxy) => {
      setFitMode("page");
      void applyFit(opened, "page");
    },
    [applyFit],
  );

  useEffect(() => {
    if (!book) return;
    fitWidth(book.pdf);
  }, [book, fitWidth]);

  // Keep an active fit mode fitted when the viewport changes (rotate, resize,
  // browser zoom). Manual zoom clears the fit mode, so user zoom is never
  // overridden by a resize.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !book || !fitMode) return;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => void applyFit(book.pdf, fitMode));
    });
    observer.observe(scroller);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [book, fitMode, applyFit]);

  useEffect(() => {
    if (!book || pageCount < 1) return;
    const safe = Math.min(pageCount, Math.max(1, page));
    window.sessionStorage.setItem(positionKey(bookId), String(safe));
  }, [book, bookId, page, pageCount]);

  function jumpTo(target: number, behavior: ScrollBehavior) {
    const scroller = scrollerRef.current;
    const node = scroller?.querySelector<HTMLElement>(`[data-ebook-page="${target}"]`);
    if (!scroller || !node) return;
    const top = node.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTo({ top, behavior });
  }

  function goTo(next: number) {
    const target = Math.min(pageCount, Math.max(1, next));
    setPage(target);
    jumpTo(target, "smooth");
  }

  // A page whose chunks cannot be fetched (dropped connection, stalled
  // range request) never recovers inside PDF.js: the failed page promise
  // stays cached. Re-open the document instead, which re-runs the range
  // flow from scratch, and scroll back to where the student was reading.
  // Bounded (30 s apart, 3 per open book) so a dead network cannot loop.
  const pageRef = useRef(page);
  pageRef.current = page;
  const resumeRef = useRef(1);
  const recoveryRef = useRef({ count: 0, last: 0 });
  const handleHardFailure = useCallback((_failedPage: number) => {
    const now = Date.now();
    const recovery = recoveryRef.current;
    if (now - recovery.last < 30_000 || recovery.count >= 3) return;
    recovery.last = now;
    recovery.count += 1;
    resumeRef.current = pageRef.current;
    setReloadToken((value) => value + 1);
  }, []);

  useEffect(() => {
    recoveryRef.current = { count: 0, last: 0 };
  }, [bookId]);

  // If opening failed while the connection was down, retry automatically:
  // instantly when the browser reports it is back online, otherwise on a
  // bounded backoff while the error is shown. In-page retries come first;
  // the last resort is a guarded full page reload, because a failed open
  // can leave PDF.js unable to start its worker again in this session.
  const errorRef = useRef(error);
  errorRef.current = error;
  useEffect(() => {
    const onOnline = () => {
      if (!errorRef.current) return;
      if (claimAutoReload(bookId)) window.location.reload();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [bookId]);

  const [autoRetryCount, setAutoRetryCount] = useState(0);
  useEffect(() => {
    setAutoRetryCount(0);
  }, [bookId]);
  useEffect(() => {
    if (book) setAutoRetryCount(0);
  }, [book]);
  useEffect(() => {
    if (!error || autoRetryCount >= 3) return;
    const delays = [5_000, 10_000, 20_000];
    const timer = window.setTimeout(() => {
      setAutoRetryCount((value) => value + 1);
      // Never reload the page itself while offline: the browser would land
      // on its own error page. Stay with in-page retries until the browser
      // reports connectivity again (the `online` listener reloads then).
      if (autoRetryCount >= 2 && navigator.onLine && claimAutoReload(bookId)) {
        window.location.reload();
      } else {
        setReloadToken((value) => value + 1);
      }
    }, delays[autoRetryCount]);
    return () => window.clearTimeout(timer);
  }, [error, autoRetryCount, bookId]);

  useEffect(() => {
    if (!book) return;
    const target = resumeRef.current;
    resumeRef.current = 1;
    if (target <= 1) return;
    const timer = window.setTimeout(() => jumpTo(target, "auto"), 60);
    return () => window.clearTimeout(timer);
    // jumpTo reads live refs; re-running it for the same book is harmless.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book]);

  function showPage(next: number) {
    setPage((current) => (current === next ? current : next));
  }

  function manualZoom(direction: 1 | -1) {
    setFitMode(null);
    setScale((value) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number((value + direction * 0.2).toFixed(2)))));
  }

  async function fetchCompletePdf(): Promise<Blob> {
    const request = ebookDownloadRequest(bookId);
    const response = await fetch(request.path, { credentials: request.credentials });
    if (!response.ok) throw new Error("The e-book file was refused.");
    const bytes = new Uint8Array(await response.arrayBuffer());
    const declared = response.headers.get("content-length");
    completePdfBytes(bytes, declared === null ? null : Number(declared));
    return new Blob([bytes], { type: "application/pdf" });
  }

  async function downloadPdf() {
    setActionError("");
    setShareNote("");
    setBusy("download");
    try {
      const blob = await fetchCompletePdf();
      const filename = ebookDownloadFilename({ streamName: streamName ?? "TEJAS", title, assignedClasses });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.rel = "noopener";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setActionError("The PDF could not be downloaded. Sign in again if your session expired.");
    } finally {
      setBusy(null);
    }
  }

  async function printPdf() {
    setActionError("");
    setShareNote("");
    setBusy("print");
    let url = "";
    try {
      const blob = await fetchCompletePdf();
      url = URL.createObjectURL(blob);
      const frame = document.createElement("iframe");
      frame.title = `${title} print`;
      frame.setAttribute("data-testid", "ebook-print-frame");
      frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
      frame.src = url;
      frame.onload = () => {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
        window.setTimeout(() => {
          frame.remove();
          URL.revokeObjectURL(url);
        }, 60_000);
      };
      document.body.appendChild(frame);
    } catch {
      if (url) URL.revokeObjectURL(url);
      setActionError("The PDF could not be prepared for printing.");
    } finally {
      setBusy(null);
    }
  }

  async function shareBook() {
    setActionError("");
    setShareNote("");
    setBusy("share");
    try {
      const payload = ebookSharePayload(window.location.origin, {
        id: bookId,
        title,
        streamName: streamName ?? "TEJAS",
      });
      if (typeof navigator.share === "function") {
        try {
          await navigator.share(payload);
          return;
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") return;
        }
      }
      await navigator.clipboard.writeText(payload.url);
      setShareNote("Link copied. The recipient must sign in and meet the same access rules.");
    } catch {
      setActionError("The link could not be shared. Copy the address from the browser bar.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div data-testid="ebook-reader" className="overflow-hidden rounded-2xl border border-tejas-border bg-stone-100">
      <style>{`
        @media print {
          .tejas-ebook-toolbar { display: none !important; }
        }
      `}</style>
      <div className="border-b border-tejas-border bg-white px-3 py-2">
        <p className="text-sm font-semibold text-tejas-blue">{streamName ? `${streamName} · ${title}` : title}</p>
        <p className="text-xs text-tejas-muted">Download and print use the full PDF. A shared link does not skip sign-in or payment checks. Anyone who receives the PDF can save or pass it on.</p>
      </div>
      <div className="tejas-ebook-toolbar flex flex-wrap items-center gap-2 border-b border-tejas-border bg-white px-3 py-2">
        <Button type="button" variant="outline" size="sm" className="h-11 px-3" onClick={() => goTo(page - 1)} disabled={!book || page <= 1} data-testid="ebook-previous">Previous</Button>
        <p className="min-w-28 text-center text-sm font-semibold text-tejas-ink" data-testid="ebook-page-label" aria-live="polite">
          {book ? `Page ${page} of ${pageCount}` : loading ? "Opening" : "Unavailable"}
        </p>
        <Button type="button" variant="outline" size="sm" className="h-11 px-3" onClick={() => goTo(page + 1)} disabled={!book || page >= pageCount} data-testid="ebook-next">Next</Button>
        <Button type="button" variant="outline" size="sm" className="h-11 px-3" onClick={() => manualZoom(-1)} disabled={!book} data-testid="ebook-zoom-out">Zoom out</Button>
        <p className="min-w-14 text-center text-sm text-tejas-ink" data-testid="ebook-zoom-label">{Math.round(scale * 100)}%</p>
        <Button type="button" variant="outline" size="sm" className="h-11 px-3" onClick={() => manualZoom(1)} disabled={!book} data-testid="ebook-zoom-in">Zoom in</Button>
        <Button type="button" variant="ghost" size="sm" className="h-11 px-3" onClick={() => book && fitWidth(book.pdf)} disabled={!book}>Fit width</Button>
        <Button type="button" variant="ghost" size="sm" className="h-11 px-3" onClick={() => book && fitPage(book.pdf)} disabled={!book}>Fit page</Button>
        <Button type="button" variant="outline" size="sm" className="h-11 px-3" onClick={() => void downloadPdf()} disabled={!book || busy !== null} data-testid="ebook-download">Download PDF</Button>
        <Button type="button" variant="outline" size="sm" className="h-11 px-3" onClick={() => void printPdf()} disabled={!book || busy !== null} data-testid="ebook-print">Print</Button>
        <Button type="button" variant="outline" size="sm" className="h-11 px-3" onClick={() => void shareBook()} disabled={busy !== null} data-testid="ebook-share">Share</Button>
      </div>
      {shareNote ? <p className="px-3 py-2 text-xs text-tejas-ink" data-testid="ebook-share-note">{shareNote}</p> : null}
      {actionError ? <p className="px-3 py-2 text-xs text-tejas-error" role="alert">{actionError}</p> : null}
      {error ? (
        <div className="space-y-3 px-4 py-6" role="alert">
          <p className="text-sm text-tejas-error">{error}</p>
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>Try again</Button>
        </div>
      ) : null}
      {loading ? <p className="px-4 py-6 text-sm text-tejas-muted">Opening {title}…</p> : null}
      <div
        ref={scrollerRef}
        className="tejas-ebook-pages h-[70vh] overflow-auto overscroll-contain px-3 py-4 sm:h-[78vh]"
        onContextMenu={(event) => event.preventDefault()}
      >
        {book ? (
          <div className="mx-auto w-max max-w-full space-y-4">
            {Array.from({ length: pageCount }, (_, index) => (
              <BookPage
                key={index + 1}
                book={book}
                pageNumber={index + 1}
                scale={scale}
                devicePixelRatio={pixelRatio}
                pageSize={pageSize}
                title={title}
                onVisible={showPage}
                onHardFailure={handleHardFailure}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function BookPage({
  book,
  pageNumber,
  scale,
  devicePixelRatio,
  pageSize,
  title,
  onVisible,
  onHardFailure,
}: {
  book: LoadedBook;
  pageNumber: number;
  scale: number;
  devicePixelRatio: number;
  pageSize: { width: number; height: number } | null;
  title: string;
  onVisible: (pageNumber: number) => void;
  onHardFailure: (pageNumber: number) => void;
}) {
  const holderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Paint only near the viewport; release the bitmap again once the page is
  // far away so a long reading session cannot accumulate full-resolution
  // canvases on memory-constrained phones.
  const [near, setNear] = useState(pageNumber <= 2);
  const visibleRef = useRef(onVisible);
  visibleRef.current = onVisible;
  const hardFailureRef = useRef(onHardFailure);
  hardFailureRef.current = onHardFailure;

  useEffect(() => {
    const node = holderRef.current;
    const root = node?.parentElement?.parentElement ?? null;
    if (!node || !root) return;
    const labelObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.6) visibleRef.current(pageNumber);
      }
    }, { root, threshold: [0.6] });
    const paintObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) setNear(entry.isIntersecting);
    }, { root, rootMargin: "150% 0px 150% 0px", threshold: [0] });
    labelObserver.observe(node);
    paintObserver.observe(node);
    return () => {
      labelObserver.disconnect();
      paintObserver.disconnect();
    };
  }, [pageNumber]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!near) {
      // Far off-screen: drop the bitmap so its memory can be reclaimed.
      canvas.width = 1;
      canvas.height = 1;
      return;
    }
    let cancelled = false;
    let task: { cancel: () => void } | null = null;
    let retryTimer: number | undefined;
    // Paint with bounded retries: a dropped range request (network blip)
    // must not leave a permanent blank page. Retrying re-fetches the chunk;
    // if the page still cannot paint, PDF.js has cached the failure, so
    // escalate to the reader-level document recovery instead.
    const paint = async (attempt: number): Promise<void> => {
      try {
        const pdfPage = await book.pdf.getPage(pageNumber);
        if (cancelled) {
          pdfPage.cleanup();
          return;
        }
        // Match canvas backing-store pixels to device pixels. Without `transform`,
        // PDF.js paints at CSS scale into a larger bitmap and the browser upscales
        // a sparse paint — soft/blurry on DPR>1 (Retina, most phones). The backing
        // size is capped (canvasBackingSize) so high zoom on high-DPR phones can
        // never exceed canvas limits and paint a blank page. Because this effect
        // re-runs on every scale/pixelRatio change, zooming always repaints at the
        // new resolution instead of enlarging the previous bitmap.
        const viewport = pdfPage.getViewport({ scale });
        const cssWidth = Math.floor(viewport.width);
        const cssHeight = Math.floor(viewport.height);
        const backing = canvasBackingSize(cssWidth, cssHeight, devicePixelRatio);
        const pixelRatio = backing.ratio;
        canvas.width = backing.width;
        canvas.height = backing.height;
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
        const transform = pixelRatio !== 1 ? [pixelRatio, 0, 0, pixelRatio, 0, 0] : undefined;
        const renderTask = pdfPage.render({
          canvas,
          viewport,
          transform,
          intent: "display",
          annotationMode: book.annotationMode,
        });
        task = renderTask;
        try {
          await renderTask.promise;
        } finally {
          pdfPage.cleanup();
        }
      } catch (error) {
        if (cancelled) return;
        if (error instanceof Error && error.name === "RenderingCancelledException") return;
        if (attempt < 2) {
          retryTimer = window.setTimeout(() => void paint(attempt + 1), 1200 * (attempt + 1));
        } else {
          hardFailureRef.current(pageNumber);
        }
      }
    };
    void paint(0);
    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      task?.cancel();
    };
  }, [book, pageNumber, scale, devicePixelRatio, near]);

  return (
    <div
      ref={holderRef}
      data-ebook-page={pageNumber}
      data-testid="ebook-page"
      className="flex min-h-24 w-full max-w-full justify-center overflow-x-auto"
      style={pageSize ? { minHeight: Math.floor(pageSize.height * scale) } : undefined}
    >
      <canvas ref={canvasRef} aria-label={`${title}, page ${pageNumber}`} className="max-w-none select-none bg-white shadow-sm" />
    </div>
  );
}
