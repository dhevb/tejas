/**
 * READ-ONLY Maths e-book blur investigation.
 * Verifies SHA-256, probes page geometry/operators/images, renders samples
 * with current (broken DPR) vs corrected (transform) viewer paths.
 */
import { createHash } from "node:crypto";
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const catalog = JSON.parse(readFileSync(path.join(root, "content/portal/catalog.json"), "utf8"));
const sourceDir = path.join(root, "content/portal/sources");
const outDir = path.join(root, "docs/qa-screenshots/maths-blur-audit");
const reportPath = path.join(root, "docs/_maths-blur-audit.json");
mkdirSync(outDir, { recursive: true });

const pdfjsPath = path.join(root, "node_modules/pdfjs-dist/legacy/build/pdf.mjs");
const pdfjs = await import(pathToFileURL(pdfjsPath).href);

const maths = catalog.books.filter((b) => b.streamId === "mathematics");
if (maths.length !== 8) {
  console.error(`Expected 8 maths books, found ${maths.length}`);
  process.exit(1);
}

/** Rough sharpness: mean absolute Laplacian on a center crop (higher = sharper). */
function sharpnessScore(ctx, w, h) {
  const cw = Math.min(320, w);
  const ch = Math.min(240, h);
  const sx = Math.max(0, Math.floor((w - cw) / 2));
  const sy = Math.max(0, Math.floor((h - ch) / 2));
  const { data } = ctx.getImageData(sx, sy, cw, ch);
  let sum = 0;
  let n = 0;
  const gray = (i) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  for (let y = 1; y < ch - 1; y += 2) {
    for (let x = 1; x < cw - 1; x += 2) {
      const i = (y * cw + x) * 4;
      const c = gray(i);
      const lap =
        Math.abs(4 * c - gray(i - 4) - gray(i + 4) - gray(i - cw * 4) - gray(i + cw * 4));
      sum += lap;
      n += 1;
    }
  }
  return n ? Number((sum / n).toFixed(3)) : 0;
}

function classifyOps(ops) {
  const names = pdfjs.OPS;
  const reverse = Object.fromEntries(Object.entries(names).map(([k, v]) => [v, k]));
  let paintImageXObject = 0;
  let paintInlineImageXObject = 0;
  let paintJpegXObject = 0;
  let showText = 0;
  let showTextArray = 0;
  let constructPath = 0;
  for (const fn of ops.fnArray) {
    const name = reverse[fn] || "";
    if (name === "paintImageXObject") paintImageXObject += 1;
    else if (name === "paintInlineImageXObject") paintInlineImageXObject += 1;
    else if (name === "paintJpegXObject") paintJpegXObject += 1;
    else if (name === "showText") showText += 1;
    else if (name === "showSpacedText" || name === "showTextArray") showTextArray += 1;
    else if (name.startsWith("constructPath") || name === "stroke" || name === "fill" || name === "eoFill") constructPath += 1;
  }
  const imageOps = paintImageXObject + paintInlineImageXObject + paintJpegXObject;
  const textOps = showText + showTextArray;
  let pageKind = "mixed";
  if (imageOps > 0 && textOps === 0 && constructPath < 5) pageKind = "raster-dominant";
  else if (textOps > 0 && imageOps === 0) pageKind = "vector-text";
  else if (imageOps > 0 && textOps > 0) pageKind = "mixed-text-image";
  return { paintImageXObject, paintInlineImageXObject, paintJpegXObject, showText, showTextArray, constructPath, imageOps, textOps, pageKind };
}

async function renderVariant(page, scale, pixelRatio, useTransform, label, outFile) {
  const viewport = page.getViewport({ scale });
  const cssW = Math.floor(viewport.width);
  const cssH = Math.floor(viewport.height);
  const canvas = createCanvas(Math.floor(cssW * pixelRatio), Math.floor(cssH * pixelRatio));
  const ctx = canvas.getContext("2d");
  const transform = useTransform && pixelRatio !== 1 ? [pixelRatio, 0, 0, pixelRatio, 0, 0] : null;
  // Node canvas path uses canvasContext (same as browser would with transform).
  await page.render({
    canvasContext: ctx,
    viewport,
    transform: transform || undefined,
    intent: "display",
  }).promise;
  const sharp = sharpnessScore(ctx, canvas.width, canvas.height);
  writeFileSync(outFile, canvas.toBuffer("image/png"));
  return {
    label,
    scale,
    pixelRatio,
    useTransform,
    cssWidth: cssW,
    cssHeight: cssH,
    canvasWidth: canvas.width,
    canvasHeight: canvas.height,
    sharpness: sharp,
    file: path.relative(root, outFile).replace(/\\/g, "/"),
  };
}

const books = [];
for (const book of maths) {
  const file = path.join(sourceDir, book.sourceFilename);
  const row = {
    id: book.id,
    title: book.title,
    sourceFilename: book.sourceFilename,
    catalogSha256: book.sourceSha256,
    publicationStatus: book.publicationStatus,
    assignedClasses: book.assignedClasses,
    exists: existsSync(file),
    sizeBytes: 0,
    actualSha256: null,
    shaMatch: false,
    pageCount: null,
    pages: [],
    renders: [],
    error: null,
  };
  try {
    const bytes = readFileSync(file);
    row.sizeBytes = bytes.length;
    row.actualSha256 = createHash("sha256").update(bytes).digest("hex");
    row.shaMatch = row.actualSha256 === book.sourceSha256;
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes), isEvalSupported: false }).promise;
    row.pageCount = pdf.numPages;

    // Sample pages: 1 (cover/text), mid, last; plus page 2 if available for content.
    const sampleIdx = Array.from(
      new Set([1, 2, Math.max(1, Math.ceil(pdf.numPages / 2)), pdf.numPages].filter((n) => n >= 1 && n <= pdf.numPages)),
    );

    for (const pageNumber of sampleIdx) {
      const page = await pdf.getPage(pageNumber);
      const vp1 = page.getViewport({ scale: 1 });
      const ops = await page.getOperatorList();
      const opStats = classifyOps(ops);
      const text = await page.getTextContent();
      const textLen = text.items.map((i) => ("str" in i ? String(i.str) : "")).join("").trim().length;
      const fonts = [...new Set(text.items.map((i) => ("fontName" in i ? String(i.fontName) : "")).filter(Boolean))];
      row.pages.push({
        pageNumber,
        widthPt: Number(vp1.width.toFixed(2)),
        heightPt: Number(vp1.height.toFixed(2)),
        rotation: page.rotate,
        textChars: textLen,
        fonts: fonts.slice(0, 12),
        ...opStats,
      });

      // Representative renders for page 2 (or 1 if short book): 100/150/200% at DPR=2.
      if (pageNumber === (pdf.numPages >= 2 ? 2 : 1)) {
        for (const scale of [1, 1.5, 2]) {
          const broken = await renderVariant(
            page,
            scale,
            2,
            false,
            `dpr2-no-transform@${Math.round(scale * 100)}%`,
            path.join(outDir, `${book.id}-p${pageNumber}-s${Math.round(scale * 100)}-broken.png`),
          );
          const fixed = await renderVariant(
            page,
            scale,
            2,
            true,
            `dpr2-with-transform@${Math.round(scale * 100)}%`,
            path.join(outDir, `${book.id}-p${pageNumber}-s${Math.round(scale * 100)}-fixed.png`),
          );
          row.renders.push(broken, fixed);
        }
        // Also 1x DPR baseline (should match between modes).
        row.renders.push(
          await renderVariant(page, 1, 1, false, "dpr1-baseline@100%", path.join(outDir, `${book.id}-p${pageNumber}-s100-dpr1.png`)),
        );
      }
      page.cleanup();
    }
    await pdf.destroy();
  } catch (error) {
    row.error = error instanceof Error ? error.message : String(error);
  }
  books.push(row);
  console.log(JSON.stringify({ id: row.id, shaMatch: row.shaMatch, pages: row.pageCount, error: row.error }));
}

const summary = {
  generatedAt: new Date().toISOString(),
  bookCount: books.length,
  allShaMatch: books.every((b) => b.shaMatch),
  allExist: books.every((b) => b.exists),
  compressionStatus: "UNVERIFIED",
  viewerHypothesis:
    "BookReader sets canvas.width/height *= devicePixelRatio but pdfPage.render() uses an unscaled viewport without transform — paint is soft on DPR>1 displays.",
  books,
};

writeFileSync(reportPath, JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ reportPath, allShaMatch: summary.allShaMatch, outDir }, null, 2));
process.exit(summary.allExist && summary.allShaMatch ? 0 : 1);
