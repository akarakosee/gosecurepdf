import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import { validatePdfFile } from '../app/validators';
import type { ExportResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { ProgressPanel } from './ProgressPanel';
import { ResultPanel } from './ResultPanel';
import { Maximize, Layers, BookOpen, Sliders, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/Button';

type Phase = 'upload' | 'options' | 'processing' | 'done';
type MarginMode = 'uniform' | 'gutter' | 'custom';

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

// 1 mm = 2.83465 pt
const MM_TO_PT = 2.83465;

export function AddMarginsShell({ t = en, desktopAppUrl }: Props) {
  const [wasmOk, setWasmOk] = useState(true);
  const uniformInputId = useId();
  const gutterInputId = useId();
  const topInputId = useId();
  const rightInputId = useId();
  const bottomInputId = useId();
  const leftInputId = useId();
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<{ message: string; percentage?: number } | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const isTr = t.lang === 'tr';
  const isTrRef = useRef(isTr);
  isTrRef.current = isTr;

  const tRef = useRef(t);
  tRef.current = t;

  // Margin states in millimeters
  const [mode, setMode] = useState<MarginMode>('uniform');
  const [uniformMm, setUniformMm] = useState<number>(10);
  const [gutterMm, setGutterMm] = useState<number>(20);
  const [topMm, setTopMm] = useState<number>(10);
  const [rightMm, setRightMm] = useState<number>(10);
  const [bottomMm, setBottomMm] = useState<number>(10);
  const [leftMm, setLeftMm] = useState<number>(20);

  // Preview states
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewPageNum, setPreviewPageNum] = useState<number>(1);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const cacheRef = useRef<Map<number, string>>(new Map());

  const controller = useRef<JobController | null>(null);

  useEffect(() => {
    controller.current = new JobController({
      onAddMarginsProgress: (processed, total) => {
        const pct = total > 0 ? Math.max(10, Math.round((processed / total) * 100)) : 50;
        setProgress({
          message: isTrRef.current
            ? `Sayfalara boşluk ekleniyor: ${processed} / ${total}...`
            : `Adding margins to page ${processed} of ${total}...`,
          percentage: pct,
        });
      },
      onAddMarginsDone: (res) => {
        setResult(res);
        setCancelling(false);
        setPhase('done');
      },
      onFatal: (message) => {
        setCancelling(false);
        setToast({
          kind: 'error',
          message:
            message ||
            (isTrRef.current
              ? 'Kenar boşluğu eklenemedi. Dosyanın şifreli veya bozuk olmadığını kontrol edip yeniden deneyin.'
              : 'Could not add margins. Check that the PDF is not encrypted or damaged and try again.'),
        });
        setErrorMsg(null);
        setPhase('options');
      },
      onFileError: (_, message) => {
        setCancelling(false);
        setToast({
          kind: 'error',
          message: isTrRef.current ? 'Dosya işlenemedi veya bozuk.' : 'Could not process file.',
        });
        setPhase('options');
      },
      onUnavailable: () => {
        setUnavailable(true);
      },
    });

    return () => {
      controller.current?.dispose();
      cacheRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const cancel = useCallback(() => {
    setCancelling(true);
    controller.current?.cancel();
    setErrorMsg(null);
    setPhase('options');
    setCancelling(false);
  }, []);

  const reset = useCallback(() => {
    cacheRef.current.forEach((u) => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setThumbUrl(null);
    setPreviewUrl(null);
    setPreviewPageNum(1);
    setResult(null);
    setProgress(null);
    setErrorMsg(null);
    setFile(null);
    setPageCount(0);
    setPhase('upload');
  }, []);

  const addFiles = useCallback(async (files: File[]) => {
    if (files.length === 0) return;
    const f = files[0];
    const err = await validatePdfFile(f);
    if (err) {
      setToast({
        kind: 'error',
        message: err === 'empty-file' ? tRef.current.emptyFile || 'File is empty' : tRef.current.notPdf || 'Not a PDF file',
      });
      return;
    }

    let count = 1;
    try {
      const buf = await f.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
      count = Math.max(1, pdfDoc.getPageCount());
      setPageCount(count);
    } catch (e) {
      setPageCount(1);
    }

    setFile(f);
    setPreviewPageNum(1);
    cacheRef.current.forEach((u) => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setPhase('options');
  }, []);

  // Real page preview with prefetching
  useEffect(() => {
    if (!file || phase !== 'options') return;
    let active = true;

    const cached = cacheRef.current.get(previewPageNum);
    if (cached) {
      setPreviewUrl(cached);
      setIsPreviewLoading(false);
      if (previewPageNum === 1 && !thumbUrl) {
        setThumbUrl(cached);
      }
    } else {
      setIsPreviewLoading(true);
      controller.current
        ?.previewPage(file, previewPageNum, 160)
        .then((blob) => {
          if (!active) return;
          const u = URL.createObjectURL(blob);
          cacheRef.current.set(previewPageNum, u);
          setPreviewUrl(u);
          if (previewPageNum === 1) {
            setThumbUrl(u);
          }
        })
        .catch((err) => {
          console.error('Preview error:', err);
          if (previewPageNum > 1 && active) setPreviewPageNum((p) => Math.max(1, p - 1));
        })
        .finally(() => {
          if (active) setIsPreviewLoading(false);
        });
    }

    for (const neighbour of [previewPageNum - 1, previewPageNum + 1]) {
      if (neighbour < 1 || neighbour > pageCount || cacheRef.current.has(neighbour)) continue;
      controller.current
        ?.previewPage(file, neighbour, 160)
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
  }, [file, previewPageNum, pageCount, phase, thumbUrl]);

  const processFile = useCallback(() => {
    if (!file) return;
    setPhase('processing');
    setProgress({
      message: isTr ? 'Sayfalara kenar boşlukları ekleniyor...' : 'Applying margins...',
      percentage: 10,
    });

    let marginsPt: { top: number; right: number; bottom: number; left: number };
    if (mode === 'uniform') {
      const pt = Math.max(0, uniformMm) * MM_TO_PT;
      marginsPt = { top: pt, right: pt, bottom: pt, left: pt };
    } else if (mode === 'gutter') {
      const gPt = Math.max(0, gutterMm) * MM_TO_PT;
      marginsPt = { top: 0, right: 0, bottom: 0, left: gPt };
    } else {
      marginsPt = {
        top: Math.max(0, topMm) * MM_TO_PT,
        right: Math.max(0, rightMm) * MM_TO_PT,
        bottom: Math.max(0, bottomMm) * MM_TO_PT,
        left: Math.max(0, leftMm) * MM_TO_PT,
      };
    }

    controller.current?.runAddMargins(file, marginsPt);
  }, [file, isTr, mode, uniformMm, gutterMm, topMm, rightMm, bottomMm, leftMm]);

  const preload = useCallback(() => controller.current?.preload(), []);

  const formattedFileSize = file
    ? file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${(file.size / 1024).toFixed(1)} KB`
    : '0 KB';

  // Preview margins calculation (in px for miniature visual preview)
  const activeLeftMm = mode === 'uniform' ? uniformMm : mode === 'gutter' ? gutterMm : leftMm;
  const activeRightMm = mode === 'uniform' ? uniformMm : mode === 'gutter' ? 0 : rightMm;
  const activeTopMm = mode === 'uniform' ? uniformMm : mode === 'gutter' ? 0 : topMm;
  const activeBottomMm = mode === 'uniform' ? uniformMm : mode === 'gutter' ? 0 : bottomMm;

  if (!wasmOk) {
    return (
      <ToolStage>
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <p className="text-sm text-ink">{t.noWasm}</p>
        </div>
      </ToolStage>
    );
  }

  if (unavailable) {
    return (
      <ToolStage>
        <div role="alert" className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <p className="text-sm text-ink">{t.toolUnavailable}</p>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              {t.reloadPage}
            </button>
          </div>
        </div>
      </ToolStage>
    );
  }

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFiles} multiple={false} onPreload={preload} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 lg:grid-cols-[1fr_240px]">
            <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
              <div className="flex min-w-0 items-center gap-2.5 border-b border-hairline pb-2">
                <div className="relative flex h-9 w-7 shrink-0 items-center justify-center overflow-hidden rounded-xs border border-hairline bg-canvas">
                  {thumbUrl ? (
                    <img src={thumbUrl} alt={file.name} className="h-full w-full object-contain" />
                  ) : isPreviewLoading ? (
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                  ) : (
                    <Maximize aria-hidden="true" className="h-3.5 w-3.5 text-seal" strokeWidth={1.75} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink" title={file.name}>
                    {file.name}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    {pageCount > 0 && <span>{pageCount} {isTr ? 'Sayfa' : 'Pages'}</span>}
                    <span>{formattedFileSize}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink">
                  {isTr ? 'Boşluk ekleme modu' : 'Margin type'}
                </span>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  <button
                    type="button"
                    aria-pressed={mode === 'uniform'}
                    onClick={() => setMode('uniform')}
                    className={`flex min-h-11 sm:min-h-9 items-center justify-center gap-1 rounded-sm border px-2 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      mode === 'uniform'
                        ? 'border-seal bg-buff/50 text-seal'
                        : 'border-hairline bg-canvas text-ink-muted hover:bg-buff/30 hover:text-ink'
                    }`}
                  >
                    <Layers aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{isTr ? 'Eşit' : 'Uniform'}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'gutter'}
                    onClick={() => setMode('gutter')}
                    className={`flex min-h-11 sm:min-h-9 items-center justify-center gap-1 rounded-sm border px-2 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      mode === 'gutter'
                        ? 'border-seal bg-buff/50 text-seal'
                        : 'border-hairline bg-canvas text-ink-muted hover:bg-buff/30 hover:text-ink'
                    }`}
                  >
                    <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{isTr ? 'Cilt Payı' : 'Gutter'}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'custom'}
                    onClick={() => setMode('custom')}
                    className={`flex min-h-11 sm:min-h-9 items-center justify-center gap-1 rounded-sm border px-2 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      mode === 'custom'
                        ? 'border-seal bg-buff/50 text-seal'
                        : 'border-hairline bg-canvas text-ink-muted hover:bg-buff/30 hover:text-ink'
                    }`}
                  >
                    <Sliders aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{isTr ? 'Özel' : 'Custom'}</span>
                  </button>
                </div>
              </div>

              {mode === 'uniform' && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor={uniformInputId} className="text-xs font-medium text-ink-muted">
                      {isTr ? 'Hızlı seçimler (tüm kenarlar)' : 'Quick presets (all sides)'}
                    </label>
                    <span className="rounded-xs bg-buff/50 px-2 py-0.5 text-xs font-medium text-ink tabular-nums">
                      {uniformMm} mm
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {[
                      { mm: 5, label: isTr ? '5 mm (Dar)' : '5 mm (Thin)' },
                      { mm: 10, label: isTr ? '10 mm (Normal)' : '10 mm (Normal)' },
                      { mm: 20, label: isTr ? '20 mm (Geniş)' : '20 mm (Wide)' },
                      { mm: 30, label: isTr ? '30 mm (Ekstra)' : '30 mm (Extra)' },
                    ].map((p) => (
                      <button
                        key={p.mm}
                        type="button"
                        aria-pressed={uniformMm === p.mm}
                        onClick={() => setUniformMm(p.mm)}
                        className={`min-h-11 sm:min-h-9 rounded-sm border px-1 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          uniformMm === p.mm
                            ? 'border-seal bg-buff/50 text-seal'
                            : 'border-hairline bg-canvas text-ink-muted hover:bg-buff/30 hover:text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id={uniformInputId}
                      type="number"
                      min={0}
                      max={150}
                      value={uniformMm}
                      onChange={(e) => setUniformMm(Math.max(0, parseInt(e.target.value) || 0))}
                      className="min-h-11 sm:min-h-10 flex-1 rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                    <span className="text-xs font-medium text-ink-muted">mm</span>
                  </div>
                </div>
              )}

              {mode === 'gutter' && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor={gutterInputId} className="text-xs font-medium text-ink-muted">
                      {isTr ? 'Ciltleme seçenekleri (sol kenar)' : 'Binding presets (left gutter)'}
                    </label>
                    <span className="rounded-xs bg-buff/50 px-2 py-0.5 text-xs font-medium text-ink tabular-nums">
                      {gutterMm} mm
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {[
                      { mm: 10, label: '10 mm' },
                      { mm: 15, label: isTr ? '15 mm (Spiral)' : '15 mm (Spiral)' },
                      { mm: 20, label: isTr ? '20 mm (Klasör)' : '20 mm (Binder)' },
                      { mm: 30, label: isTr ? '30 mm (Tez)' : '30 mm (Thesis)' },
                    ].map((p) => (
                      <button
                        key={p.mm}
                        type="button"
                        aria-pressed={gutterMm === p.mm}
                        onClick={() => setGutterMm(p.mm)}
                        className={`min-h-11 sm:min-h-9 rounded-sm border px-1 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          gutterMm === p.mm
                            ? 'border-seal bg-buff/50 text-seal'
                            : 'border-hairline bg-canvas text-ink-muted hover:bg-buff/30 hover:text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id={gutterInputId}
                      type="number"
                      min={0}
                      max={150}
                      value={gutterMm}
                      onChange={(e) => setGutterMm(Math.max(0, parseInt(e.target.value) || 0))}
                      className="min-h-11 sm:min-h-10 flex-1 rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                    <span className="text-xs font-medium text-ink-muted">
                      {isTr ? 'mm (sol)' : 'mm (left)'}
                    </span>
                  </div>
                </div>
              )}

              {mode === 'custom' && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={topInputId} className="text-xs font-medium text-ink-muted">
                      {isTr ? 'Üst' : 'Top'}
                    </label>
                    <input
                      id={topInputId}
                      type="number"
                      min={0}
                      max={150}
                      value={topMm}
                      onChange={(e) => setTopMm(Math.max(0, parseInt(e.target.value) || 0))}
                      className="min-h-11 sm:min-h-10 rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={rightInputId} className="text-xs font-medium text-ink-muted">
                      {isTr ? 'Sağ' : 'Right'}
                    </label>
                    <input
                      id={rightInputId}
                      type="number"
                      min={0}
                      max={150}
                      value={rightMm}
                      onChange={(e) => setRightMm(Math.max(0, parseInt(e.target.value) || 0))}
                      className="min-h-11 sm:min-h-10 rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={bottomInputId} className="text-xs font-medium text-ink-muted">
                      {isTr ? 'Alt' : 'Bottom'}
                    </label>
                    <input
                      id={bottomInputId}
                      type="number"
                      min={0}
                      max={150}
                      value={bottomMm}
                      onChange={(e) => setBottomMm(Math.max(0, parseInt(e.target.value) || 0))}
                      className="min-h-11 sm:min-h-10 rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={leftInputId} className="text-xs font-medium text-ink-muted">
                      {isTr ? 'Sol' : 'Left'}
                    </label>
                    <input
                      id={leftInputId}
                      type="number"
                      min={0}
                      max={150}
                      value={leftMm}
                      onChange={(e) => setLeftMm(Math.max(0, parseInt(e.target.value) || 0))}
                      className="min-h-11 sm:min-h-10 rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="hidden min-h-0 select-none flex-col items-center gap-2 overflow-hidden rounded-sm border border-hairline bg-canvas p-2.5 lg:flex">
              <div className="shrink-0 flex w-full items-center justify-between">
                <span className="flex items-center gap-1 text-xs font-medium text-ink-muted">
                  <Maximize aria-hidden="true" className="h-3.5 w-3.5 text-seal" strokeWidth={1.75} />
                  {isTr ? 'Canlı önizleme' : 'Live preview'}
                </span>
                <span className="rounded-xs bg-buff/50 px-1.5 py-0.5 text-xs font-medium text-seal tabular-nums">
                  {mode === 'uniform'
                    ? `${uniformMm} mm`
                    : mode === 'gutter'
                      ? `+${gutterMm} mm`
                      : `${topMm}/${rightMm}/${bottomMm}/${leftMm}`}
                </span>
              </div>

              <div className="flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden">
                <div className="relative flex aspect-[1/1.414] h-full max-h-full max-w-full items-center justify-center overflow-hidden rounded-sm border border-hairline bg-[#FFFFFF] p-1">
                  {isPreviewLoading && !previewUrl && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#FFFFFF]/80">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                    </div>
                  )}

                  <div
                    className="flex h-full w-full items-center justify-center overflow-hidden border border-dashed border-seal/60 bg-buff/20"
                    style={{
                      paddingTop: `${Math.min(28, Math.max(2, activeTopMm * 0.6))}px`,
                      paddingRight: `${Math.min(28, Math.max(2, activeRightMm * 0.6))}px`,
                      paddingBottom: `${Math.min(28, Math.max(2, activeBottomMm * 0.6))}px`,
                      paddingLeft: `${Math.min(28, Math.max(2, activeLeftMm * 0.6))}px`,
                    }}
                  >
                    {previewUrl ? (
                      <img
                        key={previewPageNum}
                        src={previewUrl}
                        alt={isTr ? `Sayfa ${previewPageNum}` : `Page ${previewPageNum}`}
                        className="h-full w-full border border-hairline bg-[#FFFFFF] object-contain"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-1 text-xs text-[#565048]">
                        <Maximize aria-hidden="true" className="mb-1 h-4 w-4 text-[#b03b0e]" strokeWidth={1.75} />
                        <span>{isTr ? `Sayfa ${previewPageNum}` : `Page ${previewPageNum}`}</span>
                      </div>
                    )}
                  </div>

                  {activeLeftMm >= 15 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-2 top-0 border-l border-dashed border-ink-muted/40"
                    />
                  )}
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-1.5 rounded-sm border border-hairline bg-surface px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewPageNum((p) => Math.max(1, p - 1))}
                  disabled={previewPageNum <= 1}
                  aria-label={isTr ? 'Önceki sayfa' : 'Previous page'}
                  className="flex h-7 w-7 items-center justify-center rounded-xs text-ink transition-colors duration-150 hover:bg-buff/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
                <span className="min-w-14 text-center text-xs font-medium text-ink tabular-nums">
                  {previewPageNum} / {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPageNum((p) => Math.min(pageCount, p + 1))}
                  disabled={previewPageNum >= pageCount}
                  aria-label={isTr ? 'Sonraki sayfa' : 'Next page'}
                  className="flex h-7 w-7 items-center justify-center rounded-xs text-ink transition-colors duration-150 hover:bg-buff/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="ghost" onClick={reset} className="w-full justify-center min-h-11 sm:w-auto">
              {t.cancel}
            </Button>
            <Button onClick={processFile} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {isTr ? 'Kenar Boşluklarını Ekle' : 'Add Margins to PDF'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          cancelling={cancelling}
          label={progress?.message || (isTr ? 'Sayfalara kenar boşlukları ekleniyor...' : 'Applying margins...')}
          progressPercent={progress?.percentage || 0}
          cancelLabel={t.cancel}
          cancellingLabel={t.cancelling}
          onCancel={cancel}
        />
      )}

      {phase === 'done' && (result || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={result}
          customHeadline={
            result?.output
              ? isTr
                ? 'Kenar boşlukları tüm sayfalara eklendi.'
                : 'Margins added to all pages.'
              : null
          }
          skipped={[]}
          crossLink={null}
          onDownload={() => {
            if (result?.output) triggerDownload(result.output, result.outputName || 'padded.pdf');
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
