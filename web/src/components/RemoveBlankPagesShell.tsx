import { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import {
  FileText,
  Check,
  Trash2,
  SlidersHorizontal,
  CheckSquare,
  Square,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';

type Phase = 'upload' | 'analyzing' | 'options' | 'processing' | 'done';

type Sensitivity = 'strict' | 'normal' | 'lenient';

interface PageInfo {
  pageIndex: number;
  pageNum: number;
  isBlank: boolean;
  markedForRemoval: boolean;
  thumbnailUrl: string | null;
}

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function RemoveBlankPagesShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [sensitivity, setSensitivity] = useState<Sensitivity>('normal');
  const [pages, setPages] = useState<PageInfo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string; removedCount: number } | null>(null);

  const controller = useRef<JobController | null>(null);
  const isTr = (t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal';

  useEffect(() => {
    controller.current = new JobController({
      onRemoveBlankProgress: (processed, total) => {
        setProgressMsg(
          isTr
            ? `Sayfalar analiz ediliyor: ${processed} / ${total}...`
            : `Analyzing pages: ${processed} of ${total}...`
        );
      },
      onDone: (res) => {
        if (res.output) {
          setOutput({
            blob: res.output,
            name: res.outputName || `${file?.name.replace(/\.pdf$/i, '')}_cleaned.pdf`,
            removedCount: res.succeeded,
          });
          setPhase('done');
        } else {
          setErrorMsg(isTr ? 'İşlem tamamlanamadı.' : 'Failed to process document.');
          setPhase('options');
        }
        setIsProcessing(false);
      },
      onFatal: (message) => {
        setToast({
          kind: 'error',
          message:
            message ||
            (isTr
              ? 'Boş sayfa taraması başarısız oldu. Dosyayı kontrol edip tekrar deneyin.'
              : 'Blank page scan failed. Check that the PDF is readable and try again.'),
        });
        setIsProcessing(false);
        setPhase('options');
      },
    });

    return () => {
      controller.current?.dispose();
    };
  }, [file, isTr]);

  const analyzeDoc = useCallback(
    async (targetFile: File, selectedSensitivity: Sensitivity) => {
      setPhase('analyzing');
      setProgressMsg(isTr ? 'Belge taranıyor ve boş sayfalar tespit ediliyor...' : 'Scanning document for blank pages...');

      try {
        const buf = await targetFile.arrayBuffer();
        const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
        const count = pdfDoc.getPageCount();

        const ctrl = controller.current;
        if (!ctrl) throw new Error('Controller not ready');

        // 1. Detect blank pages via multi-layer engine
        const blankIndices = await ctrl.detectBlankPages(targetFile, selectedSensitivity);
        const blankSet = new Set(blankIndices);

        // 2. Create page structures with blank status
        const initialPages: PageInfo[] = Array.from({ length: count }, (_, i) => ({
          pageIndex: i,
          pageNum: i + 1,
          isBlank: blankSet.has(i),
          markedForRemoval: blankSet.has(i),
          thumbnailUrl: null,
        }));
        setPages(initialPages);

        // 3. Load thumbnails for all pages (with low DPI for high speed)
        const updated = [...initialPages];
        for (let i = 0; i < count; i++) {
          try {
            const blob = await ctrl.previewPage(targetFile, i + 1, 90);
            updated[i].thumbnailUrl = URL.createObjectURL(blob);
          } catch (e) {
            console.error(`Preview error for page ${i + 1}:`, e);
          }
        }

        setPages(updated);
        setPhase('options');
      } catch (err: any) {
        console.error('Analysis error:', err);
        setToast({
          kind: 'error',
          message: isTr ? 'Belge analizi başarısız oldu.' : 'Failed to analyze PDF.',
        });
        setPhase('upload');
      }
    },
    [isTr]
  );

  const handleSensitivityChange = async (newSensitivity: Sensitivity) => {
    setSensitivity(newSensitivity);
    if (!file || !controller.current) return;
    setIsReanalyzing(true);
    try {
      const blankIndices = await controller.current.detectBlankPages(file, newSensitivity);
      const blankSet = new Set(blankIndices);
      setPages((prev) =>
        prev.map((p) => ({
          ...p,
          isBlank: blankSet.has(p.pageIndex),
          markedForRemoval: blankSet.has(p.pageIndex),
        }))
      );
    } catch (err) {
      console.error('Sensitivity change re-detection error:', err);
    } finally {
      setIsReanalyzing(false);
    }
  };

  const addFiles = useCallback(
    async (incoming: File[]) => {
      if (incoming.length === 0) return;
      const f = incoming[0];
      const rejection = await validatePdfFile(f);
      if (rejection) {
        setToast({
          kind: 'error',
          message: rejection === 'empty-file' ? t.emptyFile : t.notPdf,
        });
        return;
      }

      setFile(f);
      await analyzeDoc(f, sensitivity);
    },
    [analyzeDoc, sensitivity, t]
  );

  // Toggle single page removal state
  const togglePage = (index: number) => {
    setPages((prev) =>
      prev.map((p) => (p.pageIndex === index ? { ...p, markedForRemoval: !p.markedForRemoval } : p))
    );
  };

  // Bulk actions
  const selectAll = () => {
    setPages((prev) => prev.map((p) => ({ ...p, markedForRemoval: true })));
  };

  const keepAll = () => {
    setPages((prev) => prev.map((p) => ({ ...p, markedForRemoval: false })));
  };

  const executeRemoval = async () => {
    if (!file) return;
    const indicesToRemove = pages.filter((p) => p.markedForRemoval).map((p) => p.pageIndex);
    
    setIsProcessing(true);
    setPhase('processing');

    try {
      if (indicesToRemove.length === 0) {
        // Just trigger standard engine detect & remove
        await controller.current?.runRemoveBlankPages(file, { sensitivity });
      } else {
        // Remove the exact selected indices
        await controller.current?.runRemoveBlankPages(file, { sensitivity, indicesToRemove });
      }
    } catch (err: any) {
      console.error(err);
      setToast({
        kind: 'error',
        message: err?.message || (isTr ? 'İşlem başarısız oldu.' : 'Removal failed.'),
      });
      setPhase('options');
      setIsProcessing(false);
    }
  };

  const reset = useCallback(() => {
    pages.forEach((p) => {
      if (p.thumbnailUrl) URL.revokeObjectURL(p.thumbnailUrl);
    });
    setFile(null);
    setPages([]);
    setOutput(null);
    setErrorMsg(null);
    setSensitivity('normal');
    setPhase('upload');
  }, [pages]);

  const removedCount = pages.filter((p) => p.markedForRemoval).length;

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && !file && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFiles} multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'analyzing' && (
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center gap-3 p-4 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-seal border-t-transparent" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-ink">
              {isTr ? 'Belge Taranıyor ve Boş Sayfalar Tespit Ediliyor...' : 'Scanning Document for Blank Pages...'}
            </span>
            <span className="text-xs text-ink-muted">
              {progressMsg || (isTr ? 'Metin, görsel ve çizim katmanları doğrulanıyor' : 'Verifying text, image, and vector layers')}
            </span>
          </div>
        </div>
      )}

      {phase === 'options' && file && (
        <div className="phase-enter flex flex-1 min-h-0 flex-col gap-2.5">
          {/* Top Summary & Controls Bar */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-hairline bg-buff/35 px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
              <div className="flex flex-col overflow-hidden min-w-0">
                <div className="truncate text-xs font-semibold text-ink" title={file.name}>
                  {file.name}
                </div>
                <span className="text-xs text-ink-muted">
                  {isTr
                    ? `${pages.length} Sayfadan ${removedCount} Boş`
                    : `${pages.length} Pages · ${removedCount} Blank`}
                </span>
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto shrink-0">
              {isReanalyzing && (
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-seal border-t-transparent" />
              )}
              <div className="grid w-full grid-cols-1 gap-0.5 bg-surface border border-hairline rounded-sm p-0.5 text-xs sm:w-auto sm:grid-cols-3">
                {(['strict', 'normal', 'lenient'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={isReanalyzing}
                    onClick={() => handleSensitivityChange(s)}
                    className={`min-h-11 px-3 py-1 rounded-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      sensitivity === s
                        ? 'bg-seal text-on-seal font-semibold'
                        : 'text-ink-muted hover:text-ink'
                    } disabled:opacity-50`}
                  >
                    {s === 'strict' ? (isTr ? 'Hassas' : 'Strict') : s === 'normal' ? (isTr ? 'Standart' : 'Normal') : (isTr ? 'Geniş' : 'Lenient')}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={selectAll}
                className="btn-motion min-h-11 px-2.5 py-1 rounded-sm border border-hairline bg-surface hover:bg-buff/40 text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
              >
                {isTr ? 'Tümünü Seç' : 'Select All'}
              </button>
              <button
                type="button"
                onClick={keepAll}
                className="btn-motion min-h-11 px-2.5 py-1 rounded-sm border border-hairline bg-surface hover:bg-buff/40 text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
              >
                {isTr ? 'Tümünü Koru' : 'Keep All'}
              </button>
            </div>
          </div>

          {/* Interactive Page Thumbnails Grid */}
          <div className="grid flex-1 min-h-0 auto-rows-max grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 overflow-y-auto pr-1 content-start">
            {pages.map((p) => {
              const isMarked = p.markedForRemoval;
              return (
                <button
                  key={p.pageIndex}
                  type="button"
                  onClick={() => togglePage(p.pageIndex)}
                  aria-pressed={isMarked}
                  className={`btn-motion group relative flex flex-col rounded-sm border p-1.5 text-left transition-colors cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                    isMarked
                      ? 'border-danger bg-danger/10'
                      : 'border-hairline bg-canvas hover:border-seal'
                  }`}
                >
                  {/* Status Badge */}
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-xs font-bold text-ink">
                      #{p.pageNum}
                    </span>
                    <span
                      className={`text-xs font-medium px-1 py-0.5 rounded-xs ${
                        isMarked
                          ? 'bg-danger text-on-seal'
                          : 'bg-success/15 text-success'
                      }`}
                    >
                      {isMarked ? (isTr ? 'Sil' : 'Rm') : (isTr ? 'Koru' : 'Keep')}
                    </span>
                  </div>

                  {/* Thumbnail Preview Area */}
                  <div className="relative aspect-[1/1.41] w-full rounded-sm border border-hairline bg-[#fff] overflow-hidden flex items-center justify-center">
                    {p.thumbnailUrl ? (
                      <img
                        src={p.thumbnailUrl}
                        alt={isTr ? `Sayfa ${p.pageNum}` : `Page ${p.pageNum}`}
                        className={`h-full w-full object-contain transition-opacity duration-200 ${
                          isMarked ? 'opacity-40 grayscale' : 'opacity-100'
                        }`}
                      />
                    ) : (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                    )}

                    {/* Delete overlay indicator */}
                    {isMarked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-danger/15">
                        <Trash2 className="w-6 h-6 text-danger stroke-[2.5]" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action Bar */}
          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end border-t border-hairline pt-2.5">
            <button
              type="button"
              onClick={reset}
              className="btn-motion inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
            >
              {t.cancel || (isTr ? 'Vazgeç' : 'Cancel')}
            </button>
            <button
              type="button"
              onClick={executeRemoval}
              disabled={removedCount === 0 || removedCount === pages.length}
              className="btn-motion inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal hover:bg-seal-hover px-5 py-2 text-center text-sm font-medium text-on-seal disabled:opacity-50 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              <span>
                {removedCount === 0
                  ? isTr
                    ? 'Silinecek Boş Sayfa Yok'
                    : 'No Blank Pages to Remove'
                  : removedCount === pages.length
                  ? isTr
                    ? 'Tüm Sayfalar Silinemez (En Az 1 Sayfa Kalmalı)'
                    : 'Cannot Remove All Pages (Keep at Least 1)'
                  : isTr
                  ? `Seçilen ${removedCount} Boş Sayfayı Sil ve İndir`
                  : `Remove ${removedCount} Blank Pages & Download`}
              </span>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || (isTr ? 'Boş sayfalar temizleniyor...' : 'Removing blank pages...')} />
      )}

      {phase === 'done' && (output || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          customHeadline={
            output
              ? isTr
                ? `${output.removedCount} adet boş sayfa başarıyla temizlendi!`
                : `${output.removedCount} blank page${output.removedCount === 1 ? '' : 's'} successfully removed!`
              : null
          }
          t={t}
          result={
            output
              ? {
                  totalPages: pages.length || 1,
                  succeeded: output.removedCount,
                  failed: [],
                  durationMs: 0,
                  output: output.blob,
                  outputName: output.name,
                  cancelled: false,
                }
              : null
          }
          skipped={[]}
          crossLink={null}
          onDownload={() => {
            if (output) triggerDownload(output.blob, output.name);
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}

