import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { PDFDocument, PDFName, degrees, rgb } from 'pdf-lib';
import { ColorSpace, Document, Matrix } from 'mupdf';
import { JobController } from '../src/app/JobController';
import type { ExportResult, UiToWorkerMessage, WorkerToUiMessage } from '../src/core/types';
import { validatePdfFile } from '../src/app/validators';
import { buildBooklet } from '../src/engine/booklet';

// Keep the real dispatcher, controller, serializer and MuPDF WASM. Only the
// two message ports are replaced so the tests can run in Node.
let port: TestPort;
class TestPort {
  onmessage?: (e: { data: WorkerToUiMessage }) => void;
  constructor() { port = this; }
  postMessage(data: UiToWorkerMessage, transfer: Transferable[]) {
    const msg = structuredClone(data, { transfer });
    self.onmessage!(new MessageEvent('message', { data: msg }));
  }
  terminate() {}
}

beforeAll(async () => {
  vi.stubGlobal('Worker', TestPort);
  vi.stubGlobal('self', {
    postMessage: (data: WorkerToUiMessage) => port?.onmessage?.({ data }),
  });
  await import('../src/workers/render.worker');
});
afterAll(() => vi.unstubAllGlobals());

function run(send: (controller: JobController) => Promise<void>) {
  return new Promise<ExportResult>((resolve, reject) => {
    const controller = new JobController({
      onDone: resolve, onAutoRedactDone: resolve, onScanToPdfDone: resolve, onFatal: reject,
    });
    send(controller).catch(reject);
  });
}

const secret = 'private@example.org';
async function sample(rotate = false) {
  const doc = await PDFDocument.create();
  doc.setTitle(secret);
  await doc.attach(new TextEncoder().encode(secret), 'hidden.txt');
  const page = doc.addPage([300, 200]);
  page.drawText(secret, { x: 30, y: 145, size: 12 });
  page.drawRectangle({ x: 10, y: 10, width: 30, height: 30, color: rgb(1, 0, 0) });
  if (rotate) page.setRotation(degrees(90));
  doc.addPage([100, 100]).drawText('other page', { x: 5, y: 50, size: 10 });
  return new File([new Uint8Array(await doc.save())], 'sample.pdf', { type: 'application/pdf' });
}

function inspectPage(data: ArrayBuffer, index = 0) {
  const doc = Document.openDocument(data, 'application/pdf');
  const page = doc.loadPage(index);
  const text = page.toStructuredText('preserve-whitespace');
  const pix = page.toPixmap(Matrix.identity, ColorSpace.DeviceRGB, false, true);
  try {
    const samples = pix.getPixels().slice();
    const stride = pix.getStride();
    return {
      text: text.asText(), hits: page.search(secret),
      pixel: (x: number, y: number) => Array.from(samples.slice(y * stride + x * 3, y * stride + x * 3 + 3)),
    };
  } finally {
    pix.destroy();
    text.destroy();
    page.destroy();
    doc.destroy();
  }
}

for (const mode of ['manual', 'auto'] as const) {
  it(mode + ' removes the source, masks pixels and strips metadata and attachments', async () => {
    const input = await sample();
    const original = inspectPage(await input.arrayBuffer());
    expect(original.text).toContain(secret);
    expect(original.hits.length).toBeGreaterThan(0);
    const result = await run(ctrl => mode === 'auto' ? ctrl.runAutoRedact(input) :
      ctrl.runRasterPdf(input, { kind: 'redact', boxes: {
        1: [{ xFrac: 0.05, yFrac: 0.15, wFrac: 0.65, hFrac: 0.25 }],
      } }));
    expect(result.failed).toEqual([]);
    expect(result.succeeded).toBe(2);
    const bytes = await result.output!.arrayBuffer();
    const saved = await PDFDocument.load(bytes);
    expect(saved.getTitle()).toBeUndefined();
    expect(saved.catalog.has(PDFName.of('Names'))).toBe(false);
    expect(saved.getPageCount()).toBe(2);
    const out = inspectPage(bytes);
    expect(out.text.trim()).toBe('');
    expect(out.hits).toEqual([]);
    expect(inspectPage(bytes, 1).text.trim()).toBe('');
    for (let x = 31; x < 140; x++) expect(out.pixel(x, 50)).toEqual([0, 0, 0]);
    expect(out.pixel(20, 180)).toEqual([255, 0, 0]);
    expect(out.pixel(230, 50)).toEqual([255, 255, 255]);
  });
}

it('maps a top-left manual selection to a rotated preview', async () => {
  const file = await sample(true);
  const out = await run(ctrl => ctrl.runRasterPdf(file, { kind: 'redact', boxes: {
    1: [{ xFrac: 0, yFrac: 0, wFrac: 0.25, hFrac: 0.2 }],
  } }));
  const bytes = await out.output!.arrayBuffer();
  expect((await PDFDocument.load(bytes)).getPage(0).getSize()).toEqual({ width: 200, height: 300 });
  expect(inspectPage(bytes).pixel(20, 20)).toEqual([0, 0, 0]);
});

it('masks repeated matches on a cropped and rotated page', async () => {
  const source = await PDFDocument.create();
  const page = source.addPage([340, 240]);
  page.setCropBox(20, 20, 300, 200);
  page.setRotation(degrees(90));
  for (const y of [75, 165]) page.drawText(secret, { x: 50, y, size: 12 });
  const input = new File([new Uint8Array(await source.save())], 'two.pdf');
  const original = inspectPage(await input.arrayBuffer());
  expect(original.hits).toHaveLength(2);
  const result = await run(ctrl => ctrl.runAutoRedact(input));
  expect(result.failed).toEqual([]);
  const out = inspectPage(await result.output!.arrayBuffer());
  for (const y of [55, 145]) {
    for (let x = 35; x < 130; x++) expect(out.pixel(y, x)).toEqual([0, 0, 0]);
  }
  expect(out.pixel(100, 40)).toEqual([255, 255, 255]);
});

it('returns no PDF for no matches and reports a broken input separately', async () => {
  const doc = await PDFDocument.create();
  doc.addPage().drawText('Unmarked');
  const file = new File([new Uint8Array(await doc.save())], 'plain.pdf');
  const clean = await run(ctrl => ctrl.runAutoRedact(file));
  expect(clean.failed).toEqual([]);
  expect(clean.output).toBeUndefined();
  const broken = await run(ctrl => ctrl.runAutoRedact(new File(['bad'], 'broken.pdf')));
  expect(broken.failed).toHaveLength(1);
  expect(broken.output).toBeUndefined();
});

it('rejects invalid masks without returning a partially processed PDF', async () => {
  const file = await sample();
  const out = await run(ctrl => ctrl.runRasterPdf(file, { kind: 'redact', boxes: {
    2: [{ xFrac: NaN, yFrac: 0, wFrac: 1, hFrac: 1 }],
  } }));
  expect(out.failed).toHaveLength(1);
  expect(out.output).toBeUndefined();
});

it('inverts page pixels without changing the physical page size', async () => {
  const file = await sample();
  const out = await run(ctrl => ctrl.runRasterPdf(file, { kind: 'invert' }));
  const bytes = await out.output!.arrayBuffer();
  expect((await PDFDocument.load(bytes)).getPage(0).getSize()).toEqual({ width: 300, height: 200 });
  expect(inspectPage(bytes).pixel(20, 180)).toEqual([0, 255, 255]);
  expect(inspectPage(bytes).pixel(230, 50)).toEqual([0, 0, 0]);
});

it('embeds JPEG and PNG scans in order with their native proportions', async () => {
  const doc = Document.openDocument(await (await sample()).arrayBuffer(), 'application/pdf');
  const page = doc.loadPage(0);
  const pix = page.toPixmap(Matrix.identity, ColorSpace.DeviceRGB, false, true);
  const second = page.toPixmap(Matrix.scale(0.5, 1), ColorSpace.DeviceRGB, false, true);
  const images = [new File([new Uint8Array(pix.asJPEG(95, false))], 'a.jpg'),
    new File([new Uint8Array(second.asPNG())], 'b.png')];
  pix.destroy();
  second.destroy();
  page.destroy();
  doc.destroy();
  const out = await run(ctrl => ctrl.runScanToPdf(images, 'scan.pdf'));
  expect(out.succeeded).toBe(2);
  const bytes = await out.output!.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPages().map(p => p.getSize())).toEqual([
    { width: 300, height: 200 }, { width: 150, height: 200 },
  ]);
  for (const p of pdf.getPages()) {
    expect(p.node.Contents()).toBeDefined();
    expect(p.node.Resources()?.has(PDFName.of('XObject'))).toBe(true);
  }
  expect(inspectPage(bytes).pixel(20, 180)[0]).toBeGreaterThan(240);
  expect(inspectPage(bytes).pixel(20, 180)[1]).toBeLessThan(20);
  expect(inspectPage(bytes, 1).pixel(10, 180)).toEqual([255, 0, 0]);
});

it('does not turn empty or broken scans into a blank success', async () => {
  for (const files of [[], [new File(['bad'], 'broken.jpg')]]) {
    const out = await run(ctrl => ctrl.runScanToPdf(files, 'scan.pdf'));
    expect(out.output).toBeUndefined();
    expect(out.failed).toHaveLength(1);
  }
});

it('accepts valid files, inspects them and routes both comparison previews', async () => {
  const a = await sample();
  const b = await sample(true);
  expect(await validatePdfFile(a)).toBeNull();
  expect(await validatePdfFile(new File(['bad'], 'invalid.pdf'))).toBe('not-pdf-content');
  const pages = await new Promise<number>((resolve, reject) => {
    const inspector = new JobController({ onInspect: (_, n) => resolve(n), onFatal: reject });
    inspector.inspect('preview', a).catch(reject);
  });
  expect(pages).toBe(2);
  const viewer = new JobController({});
  const previews = await Promise.all([viewer.previewPage(a, 1, 72), viewer.previewPage(b, 1, 72)]);
  const sizes = await Promise.all(previews.map(async p => {
    const view = new DataView(await p.arrayBuffer());
    return [view.getUint32(16), view.getUint32(20)];
  }));
  expect(sizes).toEqual([[300, 200], [200, 300]]);
});

it('orders both sides of a booklet and pads the last sheet without losing pages', async () => {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= 7; i++) {
    const page = doc.addPage([120, 150]);
    if (i !== 3) page.drawText('PAGE' + i, { x: 10, y: 80, size: 12 });
  }
  const bytes = new Uint8Array(await buildBooklet(new Uint8Array(await doc.save()).buffer)).buffer;
  const booklet = await PDFDocument.load(bytes);
  expect(booklet.getPageCount()).toBe(4);
  expect(booklet.getPage(0).getSize()).toEqual({ width: 240, height: 150 });
  const sides = booklet.getPages().map((_, i) => inspectPage(bytes, i).text.match(/PAGE\d/g));
  expect(sides).toEqual([['PAGE1'], ['PAGE2', 'PAGE7'], ['PAGE6'], ['PAGE4', 'PAGE5']]);
});

it('updates archive metadata without claiming to validate a PDF/A profile', async () => {
  const input = await sample();
  const out = await run(ctrl => ctrl.runPdfA(input));
  expect(out.outputName).toBe('sample_archive-metadata.pdf');
  const pdf = await PDFDocument.load(await out.output!.arrayBuffer(), { updateMetadata: false });
  expect(pdf.getTitle()).toBe(input.name);
  expect(pdf.getPageCount()).toBe(2);
  expect(pdf.catalog.has(PDFName.of('OutputIntents'))).toBe(false);
});

it('validates TCKN and German tax ID checksums in auto-redact', async () => {
  const randomDoc = await PDFDocument.create();
  randomDoc.addPage([300, 120]).drawText('12345678901', { x: 20, y: 60, size: 12 });
  const randomFile = new File([new Uint8Array(await randomDoc.save())], 'invoice.pdf');
  const randomOut = await run(ctrl => ctrl.runAutoRedact(randomFile));
  expect(randomOut.failed).toEqual([]);
  expect(randomOut.output).toBeUndefined();

  const badTcknDoc = await PDFDocument.create();
  badTcknDoc.addPage([300, 120]).drawText('10000000147', { x: 20, y: 60, size: 12 });
  const badTcknFile = new File([new Uint8Array(await badTcknDoc.save())], 'bad-tckn.pdf');
  const badTcknOut = await run(ctrl => ctrl.runAutoRedact(badTcknFile));
  expect(badTcknOut.failed).toEqual([]);
  expect(badTcknOut.output).toBeUndefined();

  const validDoc = await PDFDocument.create();
  validDoc.addPage([300, 120]).drawText('10000000146', { x: 20, y: 60, size: 12 });
  const validFile = new File([new Uint8Array(await validDoc.save())], 'tckn.pdf');
  const validOut = await run(ctrl => ctrl.runAutoRedact(validFile));
  expect(validOut.failed).toEqual([]);
  expect(validOut.output).toBeDefined();
  expect(inspectPage(await validOut.output!.arrayBuffer()).text.trim()).toBe('');
});
