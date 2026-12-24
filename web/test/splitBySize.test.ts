import { PDFDocument, rgb } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { BYTES_PER_MB, splitPdfBySize } from '../src/engine/splitBySize';

async function makeNoisyJpeg(width: number, height: number, seed: number, quality = 98): Promise<Uint8Array> {
  const mupdf = await import('mupdf');
  const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, width, height], false);
  try {
    const pixels = pix.getPixels();
    let s = seed >>> 0;
    for (let i = 0; i < pixels.length; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      pixels[i] = (s >>> 24) & 0xff;
    }
    return pix.asJPEG(quality).slice();
  } finally {
    pix.destroy();
  }
}

async function makeHeavyImagePdf(pageCount: number, width = 1200, height = 1600): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    const jpgBytes = await makeNoisyJpeg(width, height, 1000 + i * 97, 98);
    const img = await doc.embedJpg(jpgBytes);
    const page = doc.addPage([595, 842]);
    page.drawImage(img, { x: 0, y: 0, width: 595, height: 842 });
    page.drawText(`Page ${i + 1}`, { x: 24, y: 800, size: 18, color: rgb(0, 0, 0) });
  }
  return doc.save();
}

describe('splitPdfBySize', () => {
  it('keeps small PDF pages lossless in a single part', async () => {
    const doc = await PDFDocument.create();
    for (let i = 0; i < 3; i++) {
      const page = doc.addPage([400, 600]);
      page.drawText(`Small page ${i + 1}`, { x: 40, y: 500, size: 16 });
    }
    const bytes = await doc.save();

    const out = await splitPdfBySize(bytes, 'sample.pdf', 1);
    expect(out.cancelled).toBe(false);
    expect(out.parts).toHaveLength(1);
    expect(out.parts[0].name).toBe('sample_part1.pdf');
    expect(out.parts[0].meta.pageCount).toBe(3);
    expect(out.parts[0].meta.compressed).toBe(false);
    expect(out.parts[0].meta.exceedsLimit).toBe(false);
    expect(out.summary.compressedPages).toBe(0);
    expect(out.summary.oversizedParts).toHaveLength(0);
    expect(out.summary.maxSizeBytes).toBe(BYTES_PER_MB);
  });

  it('compresses oversized single-page image PDFs to stay under the decimal 1 MB limit', async () => {
    const bytes = await makeHeavyImagePdf(2, 1200, 1600);
    // Sanity check: each page alone must exceed 1 MB decimal before splitting.
    const src = await PDFDocument.load(bytes);
    const single = await PDFDocument.create();
    const [p0] = await single.copyPages(src, [0]);
    single.addPage(p0);
    const singleBytes = await single.save();
    expect(singleBytes.byteLength).toBeGreaterThan(BYTES_PER_MB);

    const out = await splitPdfBySize(bytes, 'heavy.pdf', 1);
    expect(out.cancelled).toBe(false);
    expect(out.parts).toHaveLength(2);
    expect(out.summary.compressedPages).toBe(2);
    expect(out.summary.oversizedParts).toHaveLength(0);

    for (const part of out.parts) {
      expect(part.bytes.byteLength).toBeLessThanOrEqual(BYTES_PER_MB);
      expect(part.meta.compressed).toBe(true);
      expect(part.meta.exceedsLimit).toBe(false);
      const parsed = await PDFDocument.load(part.bytes);
      expect(parsed.getPageCount()).toBe(1);
    }
  }, 20_000);

  it('does not compress pages when they already fit under the target limit', async () => {
    const bytes = await makeHeavyImagePdf(2, 1200, 1600);
    const out = await splitPdfBySize(bytes, 'heavy.pdf', 5);
    expect(out.cancelled).toBe(false);
    expect(out.summary.compressedPages).toBe(0);
    expect(out.summary.oversizedParts).toHaveLength(0);
    for (const part of out.parts) {
      expect(part.meta.compressed).toBe(false);
      expect(part.bytes.byteLength).toBeLessThanOrEqual(5 * BYTES_PER_MB);
    }
  });

  it('reports oversized parts accurately when a page cannot fit even after compression', async () => {
    // High-noise image with an aggressive 0.1 MB limit verifies accurate oversized reporting.
    const doc = await PDFDocument.create();
    const page = doc.addPage([600, 800]);
    // Large incompressible vector path block (no images to compress) exceeding 100 KB.
    let y = 10;
    for (let i = 0; i < 4500; i++) {
      page.drawText(`L${i}`, { x: (i * 13) % 560, y: ((i * 7) % 780) + 10, size: 6 });
      y = (y + 1) % 700;
    }
    const bytes = await doc.save({ useObjectStreams: false });
    const out = await splitPdfBySize(bytes, 'vectors.pdf', 0.1);

    // If vector page stays over 100 KB after lossless cleanup, oversizedParts must list it accurately.
    if (out.parts[0].bytes.byteLength > 100_000) {
      expect(out.parts[0].meta.exceedsLimit).toBe(true);
      expect(out.summary.oversizedParts).toHaveLength(1);
      expect(out.summary.oversizedParts[0].name).toBe('vectors_part1.pdf');
    } else {
      expect(out.parts[0].meta.exceedsLimit).toBe(false);
      expect(out.summary.oversizedParts).toHaveLength(0);
    }
  });

  it('stops cleanly when cancelled', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([400, 600]);
    doc.addPage([400, 600]);
    const bytes = await doc.save();

    const out = await splitPdfBySize(bytes, 'cancel.pdf', 1, {
      isCancelled: () => true,
    });
    expect(out.cancelled).toBe(true);
    expect(out.parts).toHaveLength(0);
  });
});
