/**
 * Pure render math for the e-book reader (extracted for regression tests).
 *
 * The Maths source PDFs are ~72 DPI full-page images (278x377 px), so the
 * reader can never invent detail — but it must never *lose* detail either:
 * the canvas backing store has to match device pixels (via the PDF.js
 * render transform), zooming must repaint at the new scale instead of
 * enlarging an old bitmap, and extreme zoom/DPR combinations must stay
 * inside canvas size limits so pages never paint blank on phones.
 */

/** Conservative canvas ceilings (older mobile Safari bitmap limits). */
export const MAX_CANVAS_DIMENSION = 4096;
export const MAX_CANVAS_AREA = 16_777_216;

export function clampReaderScale(value: number, minScale: number, maxScale: number): number {
  return Math.min(maxScale, Math.max(minScale, value));
}

/** Scale that fits a page into the scroll viewport (24px total chrome allowance). */
export function fitScaleFor(
  pageWidthPt: number,
  pageHeightPt: number,
  viewWidthPx: number,
  viewHeightPx: number,
  mode: "width" | "page",
  minScale: number,
  maxScale: number,
): number {
  const widthScale = (viewWidthPx - 24) / pageWidthPt;
  if (mode === "width") return clampReaderScale(widthScale, minScale, maxScale);
  const heightScale = (viewHeightPx - 24) / pageHeightPt;
  return clampReaderScale(Math.min(widthScale, heightScale), minScale, maxScale);
}

export type CanvasBacking = { width: number; height: number; ratio: number };

/**
 * Backing-store size for a page painted at `cssWidth`x`cssHeight` CSS pixels.
 * `ratio` is the effective device-pixel ratio after safety caps; the same
 * ratio must be passed to PDF.js as the render transform.
 */
export function canvasBackingSize(cssWidth: number, cssHeight: number, devicePixelRatio: number): CanvasBacking {
  const safeCssWidth = Math.max(1, Math.floor(cssWidth));
  const safeCssHeight = Math.max(1, Math.floor(cssHeight));
  let ratio = Math.max(1, devicePixelRatio || 1);
  const longest = Math.max(safeCssWidth, safeCssHeight);
  if (longest * ratio > MAX_CANVAS_DIMENSION) {
    ratio = MAX_CANVAS_DIMENSION / longest;
  }
  const areaRatio = Math.sqrt(MAX_CANVAS_AREA / (safeCssWidth * safeCssHeight));
  if (ratio > areaRatio) ratio = areaRatio;
  if (ratio < 1) ratio = 1;
  return {
    width: Math.max(1, Math.floor(safeCssWidth * ratio)),
    height: Math.max(1, Math.floor(safeCssHeight * ratio)),
    ratio,
  };
}

/**
 * Identity of one page paint. When this key changes, the reader must repaint
 * (new bitmap at the new resolution) rather than rescale the previous bitmap.
 */
export function readerRenderKey(pageNumber: number, scale: number, effectiveRatio: number): string {
  return `${pageNumber}:${scale.toFixed(3)}:${effectiveRatio.toFixed(3)}`;
}
