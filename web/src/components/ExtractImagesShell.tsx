import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { ExtractImagesResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';
import { Image, ChevronLeft, ChevronRight, Check, Filter, CheckCircle2 } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

type FormatOption = 'original' | 'png' | 'jpg';

export function ExtractImagesShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractImagesResult | null>(null);
  const controller = useRef<JobController | null>(null);

  // Interactive Options State
  const [selectedFormat, setSelectedFormat] = useState<FormatOption>('original');
  const [filterTinyIcons, setFilterTinyIcons] = useState(false);
  const [pageScope, setPageScope] = useState<'all' | 'custom'>('all');
  const [customPagesInput, setCustomPagesInput] = useState<string>('');

  // Live Preview State
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewPageNum, setPreviewPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const cacheRef = useRef<Map<number, string>>(new Map());

  const isTr = t.lang === 'tr';
  const customPagesId = useId();

  useEffect(() => {
    controller.current = new JobController({
      onFileError: (_, msg) => {
        setToast({ kind: 'error', message: msg === 'encrypted' ? t.encryptedFile : t.corruptFile });
        setErrorMsg(null);
        setPhase('upload');
      },
      onExtractImagesDone: (res) => {
        if (res.extractedImages > 0 && res.output) {
          setResult(res);
          setPhase('done');
        } else {
          setErrorMsg(null);
          const errMsg = isTr ? 'Bu belgede gömülü resim bulunamadı.' : 'No embedded raster images found in this PDF.';
          setErrorMsg(errMsg);
          setToast({ kind: 'info', message: errMsg });
          setPhase('done');
        }
      }
    });
    return () => {
      controller.current?.dispose();
    };
  }, [t, isTr]);

  const addFile = useCallback(async (incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    const rejection = await validatePdfFile(f);
    if (rejection) {
      setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    try {
      const buf = await f.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
      setTotalPages(Math.max(1, pdfDoc.getPageCount()));
    } catch {
      setTotalPages(1);
    }
    setFile(f);
    setPreviewPageNum(1);
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setPhase('options');
  }, [t]);

  // Page preview with prefetching
  useEffect(() => {
    if (!file || phase !== 'options') return;
    let active = true;

    const cached = cacheRef.current.get(previewPageNum);
    if (cached) {
      setPreviewUrl(cached);
      setIsPreviewLoading(false);
    } else {
      setIsPreviewLoading(true);
      controller.current?.previewPage(file, previewPageNum, 140)
        .then((blob) => {
          if (!active) return;
          const u = URL.createObjectURL(blob);
          cacheRef.current.set(previewPageNum, u);
          setPreviewUrl(u);
        })
        .catch((err) => {
          console.error('Preview error:', err);
          if (previewPageNum > 1 && active) setPreviewPageNum(p => Math.max(1, p - 1));
        })
        .finally(() => {
          if (active) setIsPreviewLoading(false);
        });
    }

    for (const neighbour of [previewPageNum - 1, previewPageNum + 1]) {
      if (neighbour < 1 || neighbour > totalPages || cacheRef.current.has(neighbour)) continue;
      controller.current?.previewPage(file, neighbour, 140)
        .then((blob) => {
          if (!cacheRef.current.has(neighbour)) {
            cacheRef.current.set(neighbour, URL.createObjectURL(blob));
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [file, previewPageNum, totalPages, phase]);

  const validateCustomPagesInput = (input: string, maxPages: number): { isValid: boolean; errorMsg?: string } => {
    const trimmed = input.trim();
    if (!trimmed) {
      return { isValid: false };
    }

    const parts = trimmed.split(',').map(p => p.trim()).filter(Boolean);
    if (parts.length === 0) {
      return { isValid: false };
    }

    for (const part of parts) {
      if (part.includes('-')) {
        const match = part.match(/^(\d+)\s*-\s*(\d+)$/);
        if (!match) {
          return { isValid: false, errorMsg: isTr ? 'Geçersiz aralık formatı.' : 'Invalid range format.' };
        }
        const start = parseInt(match[1], 10);
        const end = parseInt(endStrSafe(match[2]), 10);
        if (start < 1 || end > maxPages || start > end) {
          return {
            isValid: false,
            errorMsg: isTr ? `Sayfa numaraları 1 ile ${maxPages} arasında olmalıdır.` : `Page numbers must be between 1 and ${maxPages}.`
          };
        }
      } else {
        const match = part.match(/^(\d+)$/);
        if (!match) {
          return { isValid: false, errorMsg: isTr ? 'Geçersiz sayfa formatı.' : 'Invalid page format.' };
        }
        const num = parseInt(match[1], 10);
        if (num < 1 || num > maxPages) {
          return {
            isValid: false,
            errorMsg: isTr ? `Sayfa numaraları 1 ile ${maxPages} arasında olmalıdır.` : `Page numbers must be between 1 and ${maxPages}.`
          };
        }
      }
    }

    return { isValid: true };
  };

  const endStrSafe = (val: string) => val;

  const customValidation = validateCustomPagesInput(customPagesInput, totalPages);
  const hasCustomError = pageScope === 'custom' && customPagesInput.trim().length > 0 && !customValidation.isValid;
  const isExecuteDisabled = pageScope === 'custom' && (!customPagesInput.trim() || !customValidation.isValid);

  const parsePageRange = (str: string, max: number): number[] => {
    const pages = new Set<number>();
    const parts = str.split(',').map(s => s.trim()).filter(Boolean);
    for (const part of parts) {
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-').map(s => s.trim());
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          for (let i = Math.max(1, start); i <= Math.min(max, end); i++) {
            pages.add(i);
          }
        }
      } else {
        const num = parseInt(part, 10);
        if (!isNaN(num) && num >= 1 && num <= max) {
          pages.add(num);
        }
      }
    }
    return Array.from(pages).sort((a, b) => a - b);
  };

  const handleRun = () => {
    if (!file || isExecuteDisabled) return;
    setPhase('processing');

    let effectiveRange: 'all' | number | number[] = 'all';
    if (pageScope === 'custom') {
      const parsed = parsePageRange(customPagesInput, totalPages);
      effectiveRange = parsed.length > 0 ? parsed : 'all';
    }

    controller.current?.runExtractImages(file, {
      format: selectedFormat,
      minSize: filterTinyIcons ? 50 : 0,
      pageRange: effectiveRange,
    });
  };

  const reset = useCallback(() => {
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setFile(null);
    setResult(null);
    setErrorMsg(null);
    setPhase('upload');
    setPreviewPageNum(1);
    setTotalPages(1);
    setSelectedFormat('original');
    setFilterTinyIcons(false);
    setPageScope('all');
    setCustomPagesInput('');
  }, []);

  const formatCards = [
    {
      id: 'original' as FormatOption,
      titleTr: 'Orijinal Format',
      titleEn: 'Original Format',
    },
    {
      id: 'png' as FormatOption,
      titleTr: 'Tümünü PNG Yap',
      titleEn: 'Convert All to PNG',
    },
    {
      id: 'jpg' as FormatOption,
      titleTr: 'Tümünü JPG Yap',
      titleEn: 'Convert All to JPG',
    },
  ];

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && !file && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex min-h-0 flex-col gap-2.5 overflow-y-auto pr-1">
              <div className="flex min-w-0 items-center gap-2 border-b border-hairline pb-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                  <Image aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1 truncate text-sm font-medium text-ink" title={file.name}>
                  {file.name}
                </div>
                <span className="shrink-0 text-xs text-ink-muted tabular-nums">
                  {isTr ? `${totalPages} Sayfa` : `${totalPages} Pages`}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Çıktı formatı' : 'Output format'}
                </span>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {formatCards.map((c) => {
                    const isSelected = selectedFormat === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedFormat(c.id)}
                        className={`flex min-h-11 sm:min-h-0 sm:h-9 cursor-pointer items-center justify-center gap-1 rounded-sm border px-2 text-center text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          isSelected
                            ? 'border-seal bg-buff/50 text-seal ring-1 ring-seal'
                            : 'border-hairline bg-canvas text-ink hover:bg-buff/30'
                        }`}
                      >
                        <span className="truncate">{isTr ? c.titleTr : c.titleEn}</span>
                        {isSelected && (
                          <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-seal" strokeWidth={1.75} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 border-t border-hairline pt-2">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Sayfa kapsamı' : 'Page scope'}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    aria-pressed={pageScope === 'all'}
                    onClick={() => setPageScope('all')}
                    className={`flex min-h-11 sm:min-h-0 sm:h-9 cursor-pointer items-center justify-center rounded-sm border px-2 text-center text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      pageScope === 'all'
                        ? 'border-seal bg-buff/50 text-seal ring-1 ring-seal'
                        : 'border-hairline bg-canvas text-ink-muted hover:bg-buff/30 hover:text-ink'
                    }`}
                  >
                    {isTr ? 'Tüm sayfalar' : 'All pages'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={pageScope === 'custom'}
                    onClick={() => setPageScope('custom')}
                    className={`flex min-h-11 sm:min-h-0 sm:h-9 cursor-pointer items-center justify-center rounded-sm border px-2 text-center text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      pageScope === 'custom'
                        ? 'border-seal bg-buff/50 text-seal ring-1 ring-seal'
                        : 'border-hairline bg-canvas text-ink-muted hover:bg-buff/30 hover:text-ink'
                    }`}
                  >
                    {isTr ? 'Özel sayfa seçimi' : 'Custom pages'}
                  </button>
                </div>

                {pageScope === 'custom' && (
                  <div className="flex flex-col gap-1 pt-0.5">
                    <label htmlFor={customPagesId} className="text-xs font-medium text-ink-muted">
                      {isTr ? 'Sayfa aralığı' : 'Page range'}
                    </label>
                    <input
                      id={customPagesId}
                      type="text"
                      value={customPagesInput}
                      onChange={(e) => setCustomPagesInput(e.target.value)}
                      placeholder={
                        isTr
                          ? `Örn: 1-2, 4 (en fazla ${totalPages})`
                          : `e.g. 1-2, 4 (max ${totalPages})`
                      }
                      className={`min-h-11 sm:min-h-0 sm:h-9 w-full rounded-sm border px-2.5 text-base sm:text-xs focus-visible:outline-none focus-visible:ring-2 ${
                        hasCustomError
                          ? 'border-danger bg-danger/5 text-danger focus-visible:ring-danger'
                          : 'border-hairline bg-canvas text-ink focus-visible:ring-seal'
                      }`}
                    />
                    {hasCustomError && (
                      <span className="pl-1 text-xs font-medium text-danger">
                        {customValidation.errorMsg}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                aria-pressed={filterTinyIcons}
                onClick={() => setFilterTinyIcons(!filterTinyIcons)}
                className={`flex min-h-11 sm:min-h-0 sm:h-9 cursor-pointer items-center justify-between rounded-sm border px-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                  filterTinyIcons
                    ? 'border-seal bg-buff/50 ring-1 ring-seal'
                    : 'border-hairline bg-canvas hover:bg-buff/30'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Filter aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-seal" strokeWidth={1.75} />
                  <span className="truncate text-xs font-medium text-ink">
                    {isTr ? 'Küçük simgeleri atla (>50px)' : 'Ignore tiny icons (>50px)'}
                  </span>
                </div>
                <div
                  className={`ml-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border transition-colors ${
                    filterTinyIcons
                      ? 'border-seal bg-seal text-on-seal'
                      : 'border-hairline bg-surface'
                  }`}
                >
                  {filterTinyIcons && <Check aria-hidden="true" className="h-3 w-3" strokeWidth={2.5} />}
                </div>
              </button>

              <dl className="mt-auto grid grid-cols-2 gap-2 border-t border-hairline pt-2 text-xs">
                <div className="flex flex-col">
                  <dt className="text-ink-muted">{isTr ? 'Çıktı biçimi' : 'Package'}</dt>
                  <dd className="truncate font-medium text-ink">
                    {isTr ? 'ZIP arşivi' : 'ZIP archive'}
                  </dd>
                </div>
                <div className="flex flex-col">
                  <dt className="text-ink-muted">{isTr ? 'Çözünürlük' : 'Resolution'}</dt>
                  <dd className="truncate font-medium text-ink">
                    {isTr ? 'Orijinal piksel' : 'Native pixels'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative flex min-h-0 select-none flex-col items-center justify-center gap-2 overflow-hidden rounded-sm border border-hairline bg-canvas p-2.5">
              {isPreviewLoading && !previewUrl && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-canvas/80">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                </div>
              )}

              <div className="flex w-full flex-1 min-h-0 items-center justify-center overflow-hidden">
                {previewUrl && (
                  <img
                    key={previewPageNum}
                    src={previewUrl}
                    alt={isTr ? 'PDF sayfa önizlemesi' : 'PDF Page Preview'}
                    className="max-h-full max-w-full w-auto rounded-sm border border-hairline bg-[#FFFFFF] object-contain"
                  />
                )}
              </div>

              <div className="shrink-0 flex items-center gap-2 rounded-sm border border-hairline bg-surface px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewPageNum(p => Math.max(1, p - 1))}
                  disabled={previewPageNum <= 1}
                  aria-label={isTr ? 'Önceki sayfa' : 'Previous page'}
                  className="flex h-11 w-11 sm:h-7 sm:w-7 items-center justify-center rounded-xs text-ink transition-colors duration-150 hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </button>
                <span className="min-w-16 text-center text-xs font-medium text-ink tabular-nums">
                  {previewPageNum} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPageNum(p => Math.min(totalPages, p + 1))}
                  disabled={previewPageNum >= totalPages}
                  aria-label={isTr ? 'Sonraki sayfa' : 'Next page'}
                  className="flex h-11 w-11 sm:h-7 sm:w-7 items-center justify-center rounded-xs text-ink transition-colors duration-150 hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={reset}
              className="w-full justify-center min-h-11 sm:w-auto sm:min-h-10 rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-buff/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={handleRun}
              disabled={isExecuteDisabled}
              className="inline-flex w-full justify-center min-h-12 sm:w-auto sm:min-h-11 items-center gap-2 rounded-sm bg-seal px-5 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Image aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              <span>
                {isTr ? 'Görselleri Çıkar (ZIP)' : 'Extract Images (ZIP)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || (isTr ? 'Gömülü görseller çıkarılıyor...' : 'Extracting embedded images...')} />
      )}

      {phase === 'done' && (result || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          customHeadline={
            result && result.output
              ? isTr
                ? `${result.extractedImages} görsel çıkarıldı.`
                : `${result.extractedImages} image${result.extractedImages === 1 ? '' : 's'} extracted.`
              : null
          }
          t={t}
          result={
            result && result.output
              ? {
                  totalPages: result.totalPages,
                  succeeded: result.extractedImages,
                  failed: [],
                  durationMs: result.durationMs,
                  output: result.output,
                  outputName: result.outputName,
                  cancelled: result.cancelled,
                }
              : null
          }
          skipped={[]}
          crossLink={null}
          onDownload={() => {
            if (result?.output) triggerDownload(result.output, result.outputName || 'images.zip');
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}


