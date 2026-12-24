import JSZip from 'jszip';
import { describe, expect, it, vi } from 'vitest';
import {
  extractShareableFilesFromZip,
  getShareNoticeMessage,
  inferMimeType,
  isZipFile,
  performOutputShare,
  type ShareNavigator,
} from '../src/app/share';

async function makeZipBlob(entries: Record<string, string | Uint8Array>, addJunk = false): Promise<Blob> {
  const zip = new JSZip();
  for (const [name, content] of Object.entries(entries)) {
    zip.file(name, content);
  }
  if (addJunk) {
    zip.folder('empty-dir');
    zip.file('__MACOSX/._hidden.pdf', 'junk');
    zip.file('.DS_Store', 'junk');
  }
  const bytes = await zip.generateAsync({ type: 'uint8array' });
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: 'application/zip' });
}

describe('share helpers', () => {
  it('infers MIME types accurately and detects ZIP outputs', () => {
    expect(inferMimeType('doc.pdf', '')).toBe('application/pdf');
    expect(inferMimeType('archive.zip', 'application/octet-stream')).toBe('application/zip');
    expect(inferMimeType('page.png', '')).toBe('image/png');
    expect(inferMimeType('custom.bin', '')).toBe('application/octet-stream');
    expect(isZipFile('parts.zip', '')).toBe(true);
    expect(isZipFile('download', 'application/zip')).toBe(true);
    expect(isZipFile('report.pdf', 'application/pdf')).toBe(false);
  });

  it('extracts PDFs with Turkish filenames from JSZip and skips metadata junk', async () => {
    const zipBlob = await makeZipBlob(
      {
        "10 - PDF'i Boyuta Göre Böl_part2.pdf": '%PDF-part2',
        "10 - PDF'i Boyuta Göre Böl_part1.pdf": '%PDF-part1',
        "10 - PDF'i Boyuta Göre Böl_part10.pdf": '%PDF-part10',
      },
      true,
    );

    const files = await extractShareableFilesFromZip(zipBlob);
    expect(files.map((f) => f.name)).toEqual([
      "10 - PDF'i Boyuta Göre Böl_part1.pdf",
      "10 - PDF'i Boyuta Göre Böl_part2.pdf",
      "10 - PDF'i Boyuta Göre Böl_part10.pdf",
    ]);
    expect(files.every((f) => f.type === 'application/pdf')).toBe(true);
    expect(await files[0].text()).toBe('%PDF-part1');
  });

  it('shares a ZIP directly when the browser supports application/zip', async () => {
    const zipBlob = await makeZipBlob({ 'part1.pdf': '%PDF-1' });
    const share = vi.fn(async () => {});
    const nav: ShareNavigator = {
      canShare: vi.fn(() => true),
      share,
    };

    const outcome = await performOutputShare({
      nav,
      fileBlob: zipBlob,
      fileName: 'split.zip',
    });

    expect(outcome).toEqual({ status: 'shared' });
    expect(share).toHaveBeenCalledTimes(1);
    const sharedFiles = (share.mock.calls[0] as unknown as [{ files: File[] }])[0].files;
    expect(sharedFiles).toHaveLength(1);
    expect(sharedFiles[0].name).toBe('split.zip');
  });

  it('shares pre-extracted PDFs directly when the browser rejects application/zip', async () => {
    const zipBlob = await makeZipBlob({ 'part1.pdf': '%PDF-1', 'part2.pdf': '%PDF-2' });
    const prepared = [
      new File(['%PDF-1'], 'part1.pdf', { type: 'application/pdf' }),
      new File(['%PDF-2'], 'part2.pdf', { type: 'application/pdf' }),
    ];
    const share = vi.fn(async () => {});
    const nav: ShareNavigator = {
      canShare: vi.fn((data) => (data.files ?? []).every((f) => f.type === 'application/pdf')),
      share,
    };

    const outcome = await performOutputShare({
      nav,
      fileBlob: zipBlob,
      fileName: 'split.zip',
      preparedZipFiles: prepared,
    });

    expect(outcome).toEqual({ status: 'shared' });
    expect(share).toHaveBeenCalledTimes(1);
    const sharedFiles = (share.mock.calls[0] as unknown as [{ files: File[] }])[0].files;
    expect(sharedFiles.map((f) => f.name)).toEqual(['part1.pdf', 'part2.pdf']);
  });

  it('falls back to extracted PDFs when canShare lies about ZIP and supports retry', async () => {
    const zipBlob = await makeZipBlob({ 'part1.pdf': '%PDF-1', 'part2.pdf': '%PDF-2' });
    const prepared = [
      new File(['%PDF-1'], 'part1.pdf', { type: 'application/pdf' }),
      new File(['%PDF-2'], 'part2.pdf', { type: 'application/pdf' }),
    ];

    const share = vi.fn(async (data: ShareData) => {
      const files = data.files ?? [];
      if (files.some((f) => f.type === 'application/zip')) {
        const err = new Error('ZIP blocked');
        err.name = 'NotAllowedError';
        throw err;
      }
      if (share.mock.calls.length === 2) {
        const err = new Error('User activation expired');
        err.name = 'NotAllowedError';
        throw err;
      }
    });

    const nav: ShareNavigator = {
      canShare: vi.fn(() => true),
      share,
    };

    const first = await performOutputShare({
      nav,
      fileBlob: zipBlob,
      fileName: 'split.zip',
      preparedZipFiles: prepared,
      ensureExtractedZipFiles: async () => prepared,
    });
    expect(first).toEqual({ status: 'retry-extracted', fileCount: 2 });
    expect(getShareNoticeMessage(first, true)).toContain('2 dosya hazır');

    const second = await performOutputShare({
      nav,
      fileBlob: zipBlob,
      fileName: 'split.zip',
      preparedZipFiles: prepared,
      preferExtractedZip: true,
    });
    expect(second).toEqual({ status: 'shared' });
    const lastFiles = (share.mock.calls[2] as unknown as [{ files: File[] }])[0].files;
    expect(lastFiles.map((f) => f.name)).toEqual(['part1.pdf', 'part2.pdf']);
  });

  it('treats AbortError as silent cancellation', async () => {
    const nav: ShareNavigator = {
      canShare: vi.fn(() => true),
      share: vi.fn(async () => {
        const err = new Error('cancelled');
        err.name = 'AbortError';
        throw err;
      }),
    };

    const outcome = await performOutputShare({
      nav,
      fileBlob: new Blob(['%PDF'], { type: 'application/pdf' }),
      fileName: 'doc.pdf',
    });

    expect(outcome).toEqual({ status: 'cancelled' });
    expect(getShareNoticeMessage(outcome, true)).toBeNull();
  });

  it('shares multi-file result.pages directly', async () => {
    const share = vi.fn(async () => {});
    const nav: ShareNavigator = {
      canShare: vi.fn(() => true),
      share,
    };

    const outcome = await performOutputShare({
      nav,
      files: [
        { name: 'page1.png', blob: new Blob(['1'], { type: '' }) },
        { name: 'page2.png', blob: new Blob(['2'], { type: '' }) },
      ],
    });

    expect(outcome).toEqual({ status: 'shared' });
    const sharedFiles = (share.mock.calls[0] as unknown as [{ files: File[] }])[0].files;
    expect(sharedFiles.map((f) => f.type)).toEqual(['image/png', 'image/png']);
  });

  it('reports unsupported instead of misleadingly copying page URL for file outputs', async () => {
    const writeText = vi.fn(async () => {});
    const nav: ShareNavigator = { clipboard: { writeText } };

    const zipOutcome = await performOutputShare({
      nav,
      fileBlob: new Blob(['zip'], { type: 'application/zip' }),
      fileName: 'out.zip',
      pageUrl: 'https://gosecurepdf.com/tr/split-by-size',
    });
    expect(zipOutcome).toEqual({ status: 'unsupported', reason: 'zip' });
    expect(writeText).not.toHaveBeenCalled();

    const tooManyFiles = Array.from({ length: 12 }, (_, i) => ({
      name: `p${i + 1}.pdf`,
      blob: new Blob(['%PDF'], { type: 'application/pdf' }),
    }));
    const tooManyOutcome = await performOutputShare({
      nav: { canShare: () => false, share: vi.fn() },
      files: tooManyFiles,
    });
    expect(tooManyOutcome).toEqual({ status: 'unsupported', reason: 'too-many' });
  });

  it('copies the page URL only when no output file is passed', async () => {
    const writeText = vi.fn(async () => {});
    const outcome = await performOutputShare({
      nav: { clipboard: { writeText } },
      pageTitle: 'GoSecurePDF',
      pageUrl: 'https://gosecurepdf.com/tr/split-by-size',
    });
    expect(outcome).toEqual({ status: 'copied' });
    expect(writeText).toHaveBeenCalledWith('https://gosecurepdf.com/tr/split-by-size');
  });
});
