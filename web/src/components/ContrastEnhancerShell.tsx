import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';
import { FileUp, FileText, Sun, ChevronLeft, ChevronRight } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function ContrastEnhancerShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const brightnessId = useId();
  const contrastId = useId();
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const controller = useRef<JobController | null>(null);

  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(200);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewPageNum, setPreviewPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const cacheRef = useRef<Map<number, string>>(new Map());

  useEffect(() => {
    controller.current = new JobController({
      onFileError: (_, msg) => {
        setToast({ kind: 'error', message: msg === 'encrypted' ? t.encryptedFile : t.corruptFile });
        setErrorMsg(null);
        setPhase('upload');
      },
      onContrastEnhancerDone: (result) => {
        if (result.output) {
          setOutput({ blob: result.output, name: result.outputName! });
          setPhase('done');
        } else {
          setErrorMsg(null);
          const errMsg = t.corruptFile;
          setErrorMsg(errMsg);
          setToast({ kind: 'error', message: errMsg });
          setPhase('done');
        }
      }
    });
    return () => {
      controller.current?.dispose();
    };
  }, [t]);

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
    // Clear preview cache on new file
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setPhase('options');
  }, [t]);

  // Fetch or serve from cache with smooth pre-fetching
  useEffect(() => {
    if (!file || phase !== 'options') return;
    let active = true;

    const cached = cacheRef.current.get(previewPageNum);
    if (cached) {
      setPreviewUrl(cached);
      setIsPreviewLoading(false);
    } else {
      setIsPreviewLoading(true);
      controller.current?.previewPage(file, previewPageNum, 150)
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

    // Background prefetch neighbours for zero-delay instant transition
    for (const neighbour of [previewPageNum - 1, previewPageNum + 1]) {
      if (neighbour < 1 || neighbour > totalPages || cacheRef.current.has(neighbour)) continue;
      controller.current?.previewPage(file, neighbour, 150)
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

  // Keyboard left/right arrow navigation
  useEffect(() => {
    if (phase !== 'options') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setPreviewPageNum(p => Math.max(1, p - 1));
      } else if (e.key === 'ArrowRight') {
        setPreviewPageNum(p => Math.min(totalPages, p + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, totalPages]);

  const reset = useCallback(() => {
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
    setBrightness(100);
    setContrast(200);
    setPreviewPageNum(1);
    setTotalPages(1);
  }, []);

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
            <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
              <div className="flex min-w-0 items-center gap-2.5 border-b border-hairline pb-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                  <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 truncate text-sm font-medium text-ink" title={file.name}>
                  {file.name}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-center gap-4">
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <label htmlFor={brightnessId} className="text-sm font-medium text-ink">
                      {isTr ? 'Parlaklık' : 'Brightness'}
                    </label>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">{brightness}%</span>
                  </div>
                  <input
                    id={brightnessId}
                    type="range"
                    min="50"
                    max="200"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <label htmlFor={contrastId} className="text-sm font-medium text-ink">
                      {isTr ? 'Kontrast' : 'Contrast'}
                    </label>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">{contrast}%</span>
                  </div>
                  <input
                    id={contrastId}
                    type="range"
                    min="100"
                    max="300"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  />
                </div>
              </div>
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
                    alt={isTr ? 'PDF önizlemesi' : 'PDF Preview'}
                    className="max-h-full max-w-full w-auto rounded-sm border border-hairline bg-[#FFFFFF] object-contain"
                    style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}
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
              className="w-full justify-center min-h-11 sm:w-auto sm:min-h-10 rounded-sm px-4 text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-buff/30 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                setPhase('processing');
                controller.current?.runContrastEnhancer(file, brightness, contrast);
              }}
              className="inline-flex w-full justify-center min-h-12 sm:w-auto sm:min-h-11 items-center gap-2 rounded-sm bg-seal px-5 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-50"
            >
              <Sun aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              <span>{isTr ? "PDF'i Geliştir" : 'Enhance PDF'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || 'Processing...'} />
      )}

      {phase === 'done' && (output || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={output ? { totalPages: 1, succeeded: 1, failed: [], durationMs: 0, output: output.blob, outputName: output.name, cancelled: false } : null}
          skipped={[]}
          crossLink={null}
          onDownload={() => output && triggerDownload(output.blob, output.name)}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
