import { useCallback, useEffect, useState, useRef } from 'react';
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
import { ChevronLeft, ChevronRight, Check, Scissors, ShieldCheck } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

interface PaddingPreset {
  id: string;
  nameTr: string;
  nameEn: string;
  value: number;
  descTr: string;
  descEn: string;
}

const PADDING_PRESETS: PaddingPreset[] = [
  {
    id: 'tight',
    nameTr: 'Sıkı (4pt)',
    nameEn: 'Tight (4pt)',
    value: 4,
    descTr: 'Kenarlara sıfır kırpma, maksimum alan tasarrufu',
    descEn: 'Minimal edge padding for maximum content space',
  },
  {
    id: 'balanced',
    nameTr: 'Dengeli (12pt)',
    nameEn: 'Balanced (12pt)',
    value: 12,
    descTr: 'Okunaklı ve dengeli kenar boşluğu (Önerilen)',
    descEn: 'Clean standard margin padding (Recommended)',
  },
  {
    id: 'comfort',
    nameTr: 'Ferah (24pt)',
    nameEn: 'Comfort (24pt)',
    value: 24,
    descTr: 'Daha geniş ve ferah nefes alma payı',
    descEn: 'Generous breathing room around cropped content',
  },
];

export function AutoCropShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const controller = useRef<JobController | null>(null);

  // Options State
  const [selectedPadding, setSelectedPadding] = useState<number>(12);

  // Live Preview State
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewPageNum, setPreviewPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const cacheRef = useRef<Map<number, string>>(new Map());

  const isTr = t.lang === 'tr';

  useEffect(() => {
    controller.current = new JobController({
      onFileError: (_, msg) => {
        setToast({ kind: 'error', message: msg === 'encrypted' ? t.encryptedFile : t.corruptFile });
        setErrorMsg(null);
        setPhase('upload');
      },
      onAutoCropDone: (result) => {
        if (result.succeeded > 0 && result.output) {
          setOutput({ blob: result.output, name: result.outputName! });
          setPhase('done');
        } else {
          setErrorMsg(null);
          const errMsg = isTr ? 'Otomatik kırpma gerçekleştirilemedi. Lütfen dosyayı kontrol ediniz.' : 'Failed to auto-crop PDF.';
          setErrorMsg(errMsg);
          setToast({ kind: 'error', message: errMsg });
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

  const handleRun = () => {
    if (!file) return;
    setPhase('processing');
    controller.current?.runAutoCrop(file, { padding: selectedPadding });
  };

  const reset = useCallback(() => {
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
    setPreviewPageNum(1);
    setTotalPages(1);
    setSelectedPadding(12);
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
            <div className="flex min-h-0 flex-col gap-2.5 overflow-y-auto pr-1">
              <div className="flex min-w-0 items-center gap-2.5 border-b border-hairline pb-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                  <Scissors aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink" title={file.name}>
                    {file.name}
                  </div>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {isTr ? `${totalPages} Sayfa` : `${totalPages} Pages`}
                  </span>
                </div>
              </div>

              <span className="text-xs font-medium text-ink-muted">
                {isTr ? 'Kenar boşluğu payı' : 'Margin padding'}
              </span>

              <div className="flex flex-col gap-2">
                {PADDING_PRESETS.map((preset) => {
                  const isSelected = selectedPadding === preset.value;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedPadding(preset.value)}
                      className={`flex items-center justify-between rounded-sm border p-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                        isSelected
                          ? 'border-seal bg-buff/50 ring-1 ring-seal'
                          : 'border-hairline bg-canvas hover:bg-buff/30'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium text-ink">
                          {isTr ? preset.nameTr : preset.nameEn}
                        </span>
                        <span className="text-xs text-ink-muted">
                          {isTr ? preset.descTr : preset.descEn}
                        </span>
                      </div>
                      {isSelected && (
                        <Check aria-hidden="true" className="ml-2 h-4 w-4 shrink-0 text-seal" strokeWidth={2} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto flex items-start gap-2 rounded-sm bg-buff/30 p-2 text-xs text-ink-muted">
                <ShieldCheck aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-seal" strokeWidth={1.75} />
                <span>
                  {isTr
                    ? 'Piksel tarayıcı her sayfadaki boş beyaz kenarları algılar ve içeriğin çevresinden kırpar.'
                    : 'The pixel boundary scanner detects white margins on each page and crops around the content.'}
                </span>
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
              className="inline-flex w-full justify-center min-h-12 sm:w-auto sm:min-h-11 items-center gap-2 rounded-sm bg-seal px-5 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <Scissors aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              <span>{isTr ? 'Otomatik Kırp ve İndir' : 'Auto-Crop and Download'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || (isTr ? 'Beyaz kenarlıklar kırpılıyor...' : 'Cropping white margins...')} />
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
