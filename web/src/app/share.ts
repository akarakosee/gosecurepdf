export const MAX_ZIP_UNPACK_BYTES = 50 * 1024 * 1024;
export const MAX_SHARE_FILES = 10;

export interface ShareableBlob {
  name: string;
  blob: Blob;
}

export type ShareOutcome =
  | { status: 'shared' }
  | { status: 'cancelled' }
  | { status: 'copied' }
  | { status: 'retry-extracted'; fileCount: number }
  | { status: 'unsupported'; reason: 'zip' | 'too-many' | 'browser' };

export interface ShareNavigator {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data: ShareData) => boolean;
  clipboard?: { writeText?: (text: string) => Promise<void> };
}

const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  zip: 'application/zip',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  gif: 'image/gif',
  txt: 'text/plain',
  md: 'text/markdown',
  json: 'application/json',
  csv: 'text/csv',
  html: 'text/html',
  htm: 'text/html',
  xml: 'application/xml',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export function inferMimeType(fileName: string, blobType?: string): string {
  const normalized = (blobType ?? '').trim().toLowerCase();
  if (normalized && normalized !== 'application/octet-stream') {
    return normalized;
  }
  const dot = fileName.lastIndexOf('.');
  if (dot >= 0) {
    const ext = fileName.slice(dot + 1).toLowerCase();
    if (MIME_BY_EXT[ext]) return MIME_BY_EXT[ext];
  }
  return 'application/octet-stream';
}

export function isZipFile(fileName?: string | null, blobType?: string | null): boolean {
  const mime = (blobType ?? '').trim().toLowerCase();
  if (mime === 'application/zip' || mime === 'application/x-zip-compressed') {
    return true;
  }
  return (fileName ?? '').trim().toLowerCase().endsWith('.zip');
}

export function toShareFile(blob: Blob, fileName: string): File {
  return new File([blob], fileName, {
    type: inferMimeType(fileName, blob.type),
  });
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error
    ? err.name === 'AbortError'
    : typeof err === 'object' && err !== null && 'name' in err && (err as { name?: unknown }).name === 'AbortError';
}

function isNotAllowedError(err: unknown): boolean {
  return err instanceof Error
    ? err.name === 'NotAllowedError'
    : typeof err === 'object' &&
        err !== null &&
        'name' in err &&
        (err as { name?: unknown }).name === 'NotAllowedError';
}

function cleanEntryBaseName(entryPath: string): string | null {
  if (entryPath.endsWith('/')) return null;
  if (entryPath.startsWith('__MACOSX/')) return null;
  const base = entryPath.split('/').pop()?.trim() ?? '';
  if (!base || base === '.DS_Store') return null;
  return base;
}

export function canBrowserShareFiles(nav: ShareNavigator, files: File[]): boolean {
  if (files.length === 0 || typeof nav.share !== 'function' || typeof nav.canShare !== 'function') {
    return false;
  }
  try {
    return nav.canShare({ files });
  } catch {
    return false;
  }
}

export async function extractShareableFilesFromZip(
  zipBlob: Blob,
  maxBytes = MAX_ZIP_UNPACK_BYTES,
): Promise<File[]> {
  if (zipBlob.size === 0 || zipBlob.size > maxBytes) {
    return [];
  }

  const rawBuffer = await zipBlob.arrayBuffer();
  const { unzip } = await import('fflate');

  const entries = await new Promise<Record<string, Uint8Array>>((resolve, reject) => {
    unzip(new Uint8Array(rawBuffer), (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });

  const files: File[] = [];
  let totalBytes = 0;

  for (const [entryPath, bytes] of Object.entries(entries)) {
    const baseName = cleanEntryBaseName(entryPath);
    if (!baseName) continue;
    totalBytes += bytes.byteLength;
    if (totalBytes > maxBytes) {
      return [];
    }
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    files.push(
      new File([copy.buffer], baseName, {
        type: inferMimeType(baseName),
      }),
    );
  }

  files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  return files;
}

export interface PerformShareInput {
  nav: ShareNavigator;
  fileBlob?: Blob | null;
  fileName?: string | null;
  files?: ShareableBlob[] | null;
  preparedZipFiles?: File[] | null;
  preferExtractedZip?: boolean;
  ensureExtractedZipFiles?: () => Promise<File[]>;
  pageTitle?: string;
  pageUrl?: string;
}

async function tryShareFileArray(
  nav: ShareNavigator,
  files: File[],
  isFromZip: boolean,
): Promise<ShareOutcome> {
  if (files.length === 0) {
    return { status: 'unsupported', reason: isFromZip ? 'zip' : 'browser' };
  }
  if (!canBrowserShareFiles(nav, files)) {
    if (files.length > MAX_SHARE_FILES) {
      return { status: 'unsupported', reason: 'too-many' };
    }
    return { status: 'unsupported', reason: isFromZip ? 'zip' : 'browser' };
  }
  try {
    await nav.share!({ files });
    return { status: 'shared' };
  } catch (err) {
    if (isAbortError(err)) return { status: 'cancelled' };
    if (files.length > MAX_SHARE_FILES) {
      return { status: 'unsupported', reason: 'too-many' };
    }
    return { status: 'unsupported', reason: isFromZip ? 'zip' : 'browser' };
  }
}

export async function performOutputShare(input: PerformShareInput): Promise<ShareOutcome> {
  const {
    nav,
    fileBlob,
    fileName,
    files,
    preparedZipFiles,
    preferExtractedZip = false,
    ensureExtractedZipFiles,
    pageTitle,
    pageUrl,
  } = input;

  // Individual multi-file results (e.g. deliveryMethod: 'individual').
  if (files && files.length > 0) {
    const shareFiles = files.map((item) => toShareFile(item.blob, item.name));
    return tryShareFileArray(nav, shareFiles, false);
  }

  // Single file result (PDF, image, document, or ZIP).
  if (fileBlob && fileName) {
    if (typeof nav.share !== 'function' || typeof nav.canShare !== 'function') {
      return { status: 'unsupported', reason: isZipFile(fileName, fileBlob.type) ? 'zip' : 'browser' };
    }

    const zipOutput = isZipFile(fileName, fileBlob.type);
    const primaryFile = toShareFile(fileBlob, fileName);

    // For ZIP outputs, browsers like Chrome/Safari macOS block application/zip.
    // If we already know the browser rejects ZIP and pre-extracted its files,
    // invoke navigator.share synchronously before any await to preserve user gesture.
    if (zipOutput && (preferExtractedZip || !canBrowserShareFiles(nav, [primaryFile]))) {
      if (preparedZipFiles && preparedZipFiles.length > 0) {
        return tryShareFileArray(nav, preparedZipFiles, true);
      }
      if (ensureExtractedZipFiles) {
        const extracted = await ensureExtractedZipFiles().catch(() => [] as File[]);
        if (extracted.length === 0) {
          return { status: 'unsupported', reason: 'zip' };
        }
        if (!canBrowserShareFiles(nav, extracted)) {
          return {
            status: 'unsupported',
            reason: extracted.length > MAX_SHARE_FILES ? 'too-many' : 'zip',
          };
        }
        try {
          await nav.share({ files: extracted });
          return { status: 'shared' };
        } catch (err) {
          if (isAbortError(err)) return { status: 'cancelled' };
          if (isNotAllowedError(err)) {
            return { status: 'retry-extracted', fileCount: extracted.length };
          }
          return { status: 'unsupported', reason: 'zip' };
        }
      }
      return { status: 'unsupported', reason: 'zip' };
    }

    // Try sharing the primary file directly.
    if (canBrowserShareFiles(nav, [primaryFile])) {
      try {
        await nav.share({ files: [primaryFile] });
        return { status: 'shared' };
      } catch (err) {
        if (isAbortError(err)) return { status: 'cancelled' };

        // Some Chromium builds return true from canShare() for ZIP then reject share().
        if (zipOutput && ensureExtractedZipFiles) {
          const extracted =
            preparedZipFiles && preparedZipFiles.length > 0
              ? preparedZipFiles
              : await ensureExtractedZipFiles().catch(() => [] as File[]);
          if (extracted.length > 0 && canBrowserShareFiles(nav, extracted)) {
            try {
              await nav.share({ files: extracted });
              return { status: 'shared' };
            } catch (err2) {
              if (isAbortError(err2)) return { status: 'cancelled' };
              if (isNotAllowedError(err2)) {
                return { status: 'retry-extracted', fileCount: extracted.length };
              }
            }
          } else if (extracted.length > MAX_SHARE_FILES) {
            return { status: 'unsupported', reason: 'too-many' };
          }
        }

        return { status: 'unsupported', reason: zipOutput ? 'zip' : 'browser' };
      }
    }

    return { status: 'unsupported', reason: zipOutput ? 'zip' : 'browser' };
  }

  // Fallback only when no output file is present (plain page share).
  if (typeof nav.share === 'function' && pageUrl) {
    try {
      await nav.share({ title: pageTitle, url: pageUrl });
      return { status: 'shared' };
    } catch (err) {
      if (isAbortError(err)) return { status: 'cancelled' };
    }
  }

  if (pageUrl && nav.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(pageUrl);
      return { status: 'copied' };
    } catch {
      // Ignore clipboard failure
    }
  }

  return { status: 'unsupported', reason: 'browser' };
}

export function getShareNoticeMessage(outcome: ShareOutcome, isTr: boolean): string | null {
  switch (outcome.status) {
    case 'retry-extracted':
      return isTr
        ? `ZIP içindeki ${outcome.fileCount} dosya hazır. Paylaşmak için tekrar tıklayın.`
        : `${outcome.fileCount} files from the ZIP are ready. Click Share again.`;
    case 'unsupported':
      if (outcome.reason === 'too-many') {
        return isTr
          ? 'Bu tarayıcıdaki paylaşım sınırı aşıldı. ZIP dosyasını indirip paylaşabilirsiniz.'
          : 'Too many files to share in this browser. Download the ZIP to share them.';
      }
      if (outcome.reason === 'zip') {
        return isTr
          ? 'Bu tarayıcı ZIP dosyalarını paylaşmayı desteklemiyor. Dosyayı indirip paylaşabilirsiniz.'
          : "This browser doesn't support sharing ZIP files. Download the file to share it.";
      }
      return isTr
        ? 'Bu tarayıcı dosya paylaşımını desteklemiyor. Dosyayı indirip paylaşabilirsiniz.'
        : "This browser doesn't support file sharing. Download the file to share it.";
    default:
      return null;
  }
}
