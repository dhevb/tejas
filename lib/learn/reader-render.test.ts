import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_CANVAS_AREA,
  MAX_CANVAS_DIMENSION,
  canvasBackingSize,
  fitScaleFor,
  readerRenderKey,
} from "@/lib/learn/reader-render";

// Representative Maths page at scale 1 (Classes 3-6, 8, 9): 278x377 pt.
const PAGE_W = 278;
const PAGE_H = 377;

test("DPR 1: canvas backing matches CSS pixels exactly (no hidden upscale)", () => {
  const backing = canvasBackingSize(PAGE_W, PAGE_H, 1);
  assert.equal(backing.ratio, 1);
  assert.equal(backing.width, PAGE_W);
  assert.equal(backing.height, PAGE_H);
});

test("DPR 2: backing doubles so PDF.js paints at device resolution", () => {
  const backing = canvasBackingSize(PAGE_W, PAGE_H, 2);
  assert.equal(backing.ratio, 2);
  assert.equal(backing.width, PAGE_W * 2);
  assert.equal(backing.height, PAGE_H * 2);
});

test("Zoom repaints at higher resolution instead of enlarging the old bitmap", () => {
  // Same page at reader scale 1 vs scale 2 (CSS size doubles), DPR 2.
  const at100 = canvasBackingSize(PAGE_W * 1, PAGE_H * 1, 2);
  const at200 = canvasBackingSize(PAGE_W * 2, PAGE_H * 2, 2);
  assert.equal(at200.width, at100.width * 2);
  assert.equal(at200.height, at100.height * 2);
  // …and the render identity changes, forcing a fresh paint.
  assert.notEqual(readerRenderKey(5, 1, at100.ratio), readerRenderKey(5, 2, at200.ratio));
});

test("Render key changes with DPR so a monitor/zoom DPR switch repaints", () => {
  assert.notEqual(readerRenderKey(5, 1.5, 1), readerRenderKey(5, 1.5, 2));
  assert.equal(readerRenderKey(5, 1.5, 2), readerRenderKey(5, 1.5, 2));
});

test("Extreme zoom on a DPR 3 phone stays inside canvas limits (never blank)", () => {
  // Oversized paint (large tablet fit-width scaled up, DPR 3): the raw backing
  // would be 4500x6000 — beyond mobile canvas limits, which paints blank.
  const backing = canvasBackingSize(1500, 2000, 3);
  assert.ok(backing.width <= MAX_CANVAS_DIMENSION, `width ${backing.width}`);
  assert.ok(backing.height <= MAX_CANVAS_DIMENSION, `height ${backing.height}`);
  assert.ok(backing.width * backing.height <= MAX_CANVAS_AREA, `area ${backing.width * backing.height}`);
  assert.ok(backing.ratio < 3, "ratio is capped below the raw DPR");
  assert.ok(backing.ratio >= 1, "ratio never drops below 1");
});

test("Fit width uses the viewport width; fit page also respects height", () => {
  const width = fitScaleFor(PAGE_W, PAGE_H, 390, 700, "width", 0.5, 2.5);
  assert.equal(width, (390 - 24) / PAGE_W);
  const page = fitScaleFor(PAGE_W, PAGE_H, 390, 700, "page", 0.5, 2.5);
  assert.equal(page, Math.min((390 - 24) / PAGE_W, (700 - 24) / PAGE_H));
});

test("Resize recomputes fit scale from the new viewport (rotation-safe)", () => {
  const portrait = fitScaleFor(PAGE_W, PAGE_H, 390, 700, "width", 0.5, 2.5);
  const landscape = fitScaleFor(PAGE_W, PAGE_H, 700, 390, "width", 0.5, 2.5);
  assert.ok(landscape > portrait, "wider viewport fits the page larger");
});

test("Fit scale is clamped to the reader zoom bounds", () => {
  assert.equal(fitScaleFor(PAGE_W, PAGE_H, 100000, 100000, "width", 0.5, 2.5), 2.5);
  assert.equal(fitScaleFor(PAGE_W, PAGE_H, 10, 10, "page", 0.5, 2.5), 0.5);
});
