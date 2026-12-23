import { PDFDocument } from 'pdf-lib';

export async function buildBooklet(bytes: ArrayBuffer): Promise<Uint8Array> {
  const source = await PDFDocument.load(bytes);
  const pages = source.getPages();
  if (!pages.length) throw new Error('No pages');
  const output = await PDFDocument.create();
  const { width, height } = pages[0].getSize();
  const padded = Math.ceil(pages.length / 4) * 4;

  // Each pair is one side of a sheet. Missing or empty source pages stay blank.
  for (let i = 0; i < padded / 2; i++) {
    const side = output.addPage([width * 2, height]);
    const opposite = padded - 1 - i;
    const pair = i % 2 === 0 ? [opposite, i] : [i, opposite];
    for (const [slot, index] of pair.entries()) {
      const page = pages[index];
      if (!page?.node.Contents()) continue;
      const embedded = await output.embedPage(page);
      const scale = Math.min(width / embedded.width, height / embedded.height);
      const size = embedded.scale(scale);
      side.drawPage(embedded, {
        ...size,
        x: slot * width + (width - size.width) / 2,
        y: (height - size.height) / 2,
      });
    }
  }
  return output.save();
}
