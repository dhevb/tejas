"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Button } from "@/components/ui/button";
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

export function BookReader({ bookId, title, streamName }: { bookId: string; title: string; streamName?: string }) {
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
    setPage(Number.isInteger(saved) && saved > 0 ? saved : 1);
    (async () => {
      try {
        // Load from /public (not the webpack-bundled package) so Next.js eval
        // source maps cannot break pdfjs-dist ESM exports in development.
        // Public path is resolved at runtime; ambient types live in types/pdfjs-public.d.ts.
        // @ts-expect-error /pdfjs/pdf.min.mjs is copied to public/ by copy-pdfjs-assets.mjs
        const pdfjs = (await import(/* webpackIgnore: true */ "/pdfjs/pdf.min.mjs")) as typeof import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
        const response = await fetch(`/api/learn/books/${encodeURIComponent(bookId)}/file`, {
          cache: "no-store",
          credentials: "same-origin",
          headers: { Accept: "application/pdf" },
        });
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string; reason?: string } | null;
          if (response.status === 401) throw new Error("Your session expired. Sign in again to continue reading.");
          if (response.status === 403) throw new Error(body?.error || "This e-book is not available for this account.");
          throw new Error(body?.error || "The e-book could not be opened.");
        }
        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.includes("application/pdf") && !contentType.includes("octet-stream")) {
          throw new Error("The file response was not a PDF. Try again or contact TEJAS support.");
        }
        const data = new Uint8Array(await response.arrayBuffer());
        if (data.length < 5 || String.fromCharCode(data[0], data[1], data[2], data[3]) !== "%PDF") {
          throw new Error("The e-book file looks damaged. Ask TEJAS support to replace this PDF.");
        }
        if (cancelled) return;
        const task = pdfjs.getDocument({
          data,
          isEvalSupported: false,
          disableRange: true,
          disableStream: true,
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
        if (!cancelled) setError(reason instanceof Error ? reason.message : "The e-book could not be opened.");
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

  function goTo(next: number) {
    const target = Math.min(pageCount, Math.max(1, next));
    setPage(target);
    const scroller = scrollerRef.current;
    const node = scroller?.querySelector<HTMLElement>(`[data-ebook-page="${target}"]`);
    if (!scroller || !node) return;
    const top = node.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTo({ top, behavior: "smooth" });
  }

  function showPage(next: number) {
    setPage((current) => (current === next ? current : next));
  }

  function manualZoom(direction: 1 | -1) {
    setFitMode(null);
    setScale((value) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number((value + direction * 0.2).toFixed(2)))));
  }

  return (
    <div data-testid="ebook-reader" className="overflow-hidden rounded-2xl border border-tejas-border bg-stone-100">
      <style>{`
        @media print {
          .tejas-ebook-toolbar, .tejas-ebook-pages { display: none !important; }
          .tejas-ebook-paper-note { display: block !important; }
        }
      `}</style>
      <p className="tejas-ebook-paper-note hidden px-4 py-6 text-sm text-tejas-ink">This e-book stays in the TEJAS reader.</p>
      <div className="border-b border-tejas-border bg-white px-3 py-2">
        <p className="text-sm font-semibold text-tejas-blue">{streamName ? `${streamName} · ${title}` : title}</p>
        <p className="text-xs text-tejas-muted">In-browser reading only. Download and print stay closed.</p>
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
      </div>
      {error ? (
        <div className="space-y-3 px-4 py-6" role="alert">
          <p className="text-sm text-tejas-error">{error}</p>
          <Button type="button" variant="outline" onClick={() => setReloadToken((value) => value + 1)}>Try again</Button>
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
}: {
  book: LoadedBook;
  pageNumber: number;
  scale: number;
  devicePixelRatio: number;
  pageSize: { width: number; height: number } | null;
  title: string;
  onVisible: (pageNumber: number) => void;
}) {
  const holderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Paint only near the viewport; release the bitmap again once the page is
  // far away so a long reading session cannot accumulate full-resolution
  // canvases on memory-constrained phones.
  const [near, setNear] = useState(pageNumber <= 2);
  const visibleRef = useRef(onVisible);
  visibleRef.current = onVisible;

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
    (async () => {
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
      } catch (error) {
        if (error instanceof Error && error.name === "RenderingCancelledException") return;
      } finally {
        pdfPage.cleanup();
      }
    })();
    return () => {
      cancelled = true;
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
