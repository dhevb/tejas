/**
 * Pure helpers for marking Hindi (Devanagari) text so screen readers pick the
 * right voice. Kept free of React so it can be unit-tested directly.
 */

const DEVANAGARI = "\\u0900-\\u097F\\u200C\\u200D";

/**
 * A Devanagari run: starts and ends with a Devanagari character and may contain
 * spaces, digits and light punctuation in between ("कक्षा 3–10", "गणित — कक्षा 3–10").
 */
const RUN = new RegExp(
  `[${DEVANAGARI}](?:[${DEVANAGARI}\\s0-9,.\\-\\u2013\\u2014()]*[${DEVANAGARI}])?`,
  "g",
);

export type HindiSegment = { text: string; hindi: boolean };

export function containsDevanagari(text: string): boolean {
  return new RegExp(`[${DEVANAGARI}]`).test(text);
}

/** Split a string into alternating non-Hindi and Hindi segments. Joining the segments returns the input. */
export function splitHindi(text: string): HindiSegment[] {
  const segments: HindiSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(RUN)) {
    const start = match.index ?? 0;
    if (start > last) segments.push({ text: text.slice(last, start), hindi: false });
    segments.push({ text: match[0], hindi: true });
    last = start + match[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last), hindi: false });
  return segments;
}
