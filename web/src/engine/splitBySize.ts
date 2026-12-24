import { PDFBool, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef } from 'pdf-lib';
import type { SplitBySizePartMeta, SplitBySizeSummary } from '../core/types';
import { sanitizeBaseName } from '../app/naming';

/** Decimal megabyte (matches Finder, macOS, Gmail, and web portal upload limits). */
export const BYTES_PER_MB = 1_000_000;

export const MIN_SPLIT_SIZE_MB = 0.1;

const MIN_COMPRESSIBLE_IMAGE_BYTES = 4096;

interface CompressionStep {
  quality: number;
  scale: number;
}

const COMPRESSION_STEPS: readonly CompressionStep[] = [
  { quality: 75, scale: 1.0 },
  { quality: 60, scale: 1.0 },
  { quality: 50, scale: 1.0 },
  { quality: 40, scale: 1.0 },
  { quality: 30, scale: 1.0 },
  { quality: 25, scale: 0.75 },
  { quality: 20, scale: 0.6 },
  { quality: 18, scale: 0.45 },
  { quality: 15, scale: 0.35 },
  { quality: 15, scale: 0.25 },
];

export interface SplitBySizePart {
  name: string;
  bytes: Uint8Array;
  meta: SplitBySizePartMeta;
}

export interface SplitBySizeOutput {
  parts: SplitBySizePart[];
  summary: SplitBySizeSummary;
  cancelled: boolean;
}

export interface SplitBySizeOptions {
  onProgress?: (processedPages: number, totalPages: number) => void;
  isCancelled?: () => boolean;
}

function collectMaskRefs(pdfDoc: PDFDocument): Set<string> {
  const maskRefs = new Set<string>();
  for (const [, obj] of pdfDoc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const dict = obj.dict;
    const smask = dict.get(PDFName.of('SMask'));
    if (smask instanceof PDFRef) maskRefs.add(smask.toString());
    const mask = dict.get(PDFName.of('Mask'));
    if (mask instanceof PDFRef) maskRefs.add(mask.toString());
  }
  return maskRefs;
}

function tryMuPdfOptimize(mupdf: any, pdfBytes: Uint8Array): Uint8Array | null {
  let muDoc: any;
  try {
    muDoc = mupdf.Document.openDocument(pdfBytes, 'application/pdf');
    const pdf = muDoc.asPDF();
    if (!pdf) return null;
    const buf = pdf.saveToBuffer('garbage=deduplicate,compress=yes,clean=yes');
    try {
      const out = buf.asUint8Array().slice();
      return out.byteLength > 0 && out.byteLength < pdfBytes.byteLength ? out : null;
    } finally {
      buf.destroy();
    }
  } catch {
    return null;
  } finally {
    muDoc?.destroy();
  }
}

async function recompressPdfImages(
  mupdf: any,
  origBytes: Uint8Array,
  step: CompressionStep,
): Promise<{ bytes: Uint8Array | null; eligibleImages: number }> {
  const pdfDoc = await PDFDocument.load(origBytes, { ignoreEncryption: true });
  const maskRefs = collectMaskRefs(pdfDoc);
  const objects = pdfDoc.context.enumerateIndirectObjects();

  let muDoc: any;
  let eligibleImages = 0;
  let modifiedAny = false;

  try {
    muDoc = mupdf.Document.openDocument(origBytes, 'application/pdf');
    const pdfHandle = muDoc.asPDF();
    if (!pdfHandle) return { bytes: null, eligibleImages: 0 };

    for (const [ref, obj] of objects) {
      if (!(obj instanceof PDFRawStream)) continue;
      const dict = obj.dict;
      if (dict.get(PDFName.of('Subtype')) !== PDFName.of('Image')) continue;
      if (dict.get(PDFName.of('ImageMask')) === PDFBool.True) continue;
      if (maskRefs.has(ref.toString())) continue;
      if (dict.get(PDFName.of('SMask')) || dict.get(PDFName.of('Mask'))) continue;

      const rawLength = obj.contents ? obj.contents.length : 0;
      if (rawLength < MIN_COMPRESSIBLE_IMAGE_BYTES) continue;

      let muImg: any;
      let pix: any;
      let encodePix: any;
      let ownsEncodePix = false;
      let dev: any;

      try {
        const muObj = pdfHandle.newIndirect(ref.objectNumber, 0);
        muImg = muDoc.loadImage(muObj);
        pix = muImg.toPixmap();

        if (pix.getAlpha()) continue;
        eligibleImages++;

        const srcW = pix.getWidth();
        const srcH = pix.getHeight();
        const isGray = pix.getNumberOfComponents() === 1;
        const targetCs = isGray ? mupdf.ColorSpace.DeviceGray : mupdf.ColorSpace.DeviceRGB;
        const pdfCsName = isGray ? 'DeviceGray' : 'DeviceRGB';

        let outW = srcW;
        let outH = srcH;

        if (step.scale < 1.0 && srcW >= 128 && srcH >= 128) {
          outW = Math.max(64, Math.round(srcW * step.scale));
          outH = Math.max(64, Math.round(srcH * step.scale));
          encodePix = new mupdf.Pixmap(targetCs, [0, 0, outW, outH], false);
          encodePix.clear(255);
          ownsEncodePix = true;
          dev = new mupdf.DrawDevice(mupdf.Matrix.scale(outW, outH), encodePix);
          dev.fillImage(muImg, mupdf.Matrix.identity, 1, null);
          dev.close();
        } else if (isGray || pix.getNumberOfComponents() === 3) {
          encodePix = pix;
        } else {
          encodePix = pix.convertToColorSpace(mupdf.ColorSpace.DeviceRGB);
          ownsEncodePix = true;
        }

        const jpg: Uint8Array = encodePix.asJPEG(step.quality);
        if (jpg && jpg.length > 0 && jpg.length < rawLength) {
          dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
          dict.set(PDFName.of('ColorSpace'), PDFName.of(pdfCsName));
          dict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
          dict.set(PDFName.of('Width'), PDFNumber.of(outW));
          dict.set(PDFName.of('Height'), PDFNumber.of(outH));
          dict.set(PDFName.of('Length'), PDFNumber.of(jpg.length));
          dict.delete(PDFName.of('DecodeParms'));
          pdfDoc.context.assign(ref, PDFRawStream.of(dict, jpg));
          modifiedAny = true;
        }
      } catch {
        // Leave individual image intact if MuPDF cannot decode/re-encode it.
      } finally {
        dev?.destroy();
        if (ownsEncodePix) encodePix?.destroy();
        pix?.destroy();
        muImg?.destroy();
      }
    }
  } finally {
    muDoc?.destroy();
  }

  if (!modifiedAny) {
    return { bytes: null, eligibleImages };
  }

  const saved = await pdfDoc.save({ useObjectStreams: true });
  const cleaned = tryMuPdfOptimize(mupdf, saved);
  return {
    bytes: cleaned ?? saved,
    eligibleImages,
  };
}

async function optimizeOversizedSinglePage(
  origBytes: Uint8Array,
  maxSizeBytes: number,
  isCancelled: () => boolean,
): Promise<{ bytes: Uint8Array; compressed: boolean }> {
  let bestBytes = origBytes;

  let mupdf: any;
  try {
    mupdf = await import('mupdf');
  } catch {
    return { bytes: bestBytes, compressed: false };
  }

  // First try lossless structural cleanup/deduplication before degrading any images.
  const lossless = tryMuPdfOptimize(mupdf, origBytes);
  if (lossless && lossless.byteLength < bestBytes.byteLength) {
    bestBytes = lossless;
    if (bestBytes.byteLength <= maxSizeBytes) {
      return { bytes: bestBytes, compressed: true };
    }
  }

  for (const step of COMPRESSION_STEPS) {
    if (isCancelled()) break;
    const { bytes, eligibleImages } = await recompressPdfImages(mupdf, origBytes, step);
    if (bytes && bytes.byteLength < bestBytes.byteLength) {
      bestBytes = bytes;
      if (bestBytes.byteLength <= maxSizeBytes) {
        return { bytes: bestBytes, compressed: true };
      }
    }
    if (eligibleImages === 0) break;
  }

  return {
    bytes: bestBytes,
    compressed: bestBytes.byteLength < origBytes.byteLength,
  };
}

async function buildPagesBytes(srcDoc: PDFDocument, pageIndices: number[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const pages = await doc.copyPages(srcDoc, pageIndices);
  for (const page of pages) doc.addPage(page);
  return doc.save({ useObjectStreams: true });
}

export async function splitPdfBySize(
  file: ArrayBuffer | Uint8Array,
  fileName: string,
  maxSizeMB: number,
  opts: SplitBySizeOptions = {},
): Promise<SplitBySizeOutput> {
  const isCancelled = opts.isCancelled ?? (() => false);
  const maxSizeBytes = Math.round(Math.max(MIN_SPLIT_SIZE_MB, maxSizeMB) * BYTES_PER_MB);
  const baseName = sanitizeBaseName(fileName);

  const srcDoc = await PDFDocument.load(file, { ignoreEncryption: true });
  const pageCount = srcDoc.getPageCount();

  const parts: SplitBySizePart[] = [];
  let compressedPages = 0;

  let currentPageIndices: number[] = [];
  let currentBytes: Uint8Array | null = null;

  const pushPart = (bytes: Uint8Array, pagesInPart: number, compressed: boolean) => {
    const partNum = parts.length + 1;
    const name = `${baseName}_part${partNum}.pdf`;
    const meta: SplitBySizePartMeta = {
      name,
      sizeBytes: bytes.byteLength,
      pageCount: pagesInPart,
      compressed,
      exceedsLimit: bytes.byteLength > maxSizeBytes,
    };
    parts.push({ name, bytes, meta });
  };

  for (let pageIdx = 0; pageIdx < pageCount; pageIdx++) {
    if (isCancelled()) break;

    const candidateIndices = [...currentPageIndices, pageIdx];
    const candidateBytes = await buildPagesBytes(srcDoc, candidateIndices);

    if (candidateBytes.byteLength <= maxSizeBytes) {
      currentPageIndices = candidateIndices;
      currentBytes = candidateBytes;
    } else {
      // Finalize previous chunk (which is already <= maxSizeBytes).
      if (currentPageIndices.length > 0 && currentBytes) {
        pushPart(currentBytes, currentPageIndices.length, false);
        currentPageIndices = [];
        currentBytes = null;
      }

      // Measure the current page by itself.
      const singlePageBytes =
        candidateIndices.length === 1
          ? candidateBytes
          : await buildPagesBytes(srcDoc, [pageIdx]);

      if (singlePageBytes.byteLength <= maxSizeBytes) {
        currentPageIndices = [pageIdx];
        currentBytes = singlePageBytes;
      } else {
        // Single page exceeds the limit: optimize it automatically instead of silently emitting an oversized PDF.
        const optimized = await optimizeOversizedSinglePage(singlePageBytes, maxSizeBytes, isCancelled);
        if (isCancelled()) break;
        if (optimized.compressed) compressedPages++;
        pushPart(optimized.bytes, 1, optimized.compressed);
      }
    }

    opts.onProgress?.(pageIdx + 1, pageCount);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  if (!isCancelled() && currentPageIndices.length > 0 && currentBytes) {
    pushPart(currentBytes, currentPageIndices.length, false);
  }

  const oversizedParts = parts.filter((p) => p.meta.exceedsLimit).map((p) => p.meta);
  const maxPartBytes = parts.reduce((max, p) => Math.max(max, p.meta.sizeBytes), 0);

  return {
    parts,
    summary: {
      partCount: parts.length,
      compressedPages,
      oversizedParts,
      maxPartBytes,
      maxSizeBytes,
    },
    cancelled: isCancelled(),
  };
}
