import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import { validatePdfFile } from '../app/validators';
import type { ExportResult, SplitBySizeSummary } from '../core/types';
import { BYTES_PER_MB } from '../engine/splitBySize';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { ProgressPanel } from './ProgressPanel';
import { ResultPanel } from './ResultPanel';
import { FileDown, Layers } from 'lucide-react';
import { Button } from './ui/Button';

type Phase = 'upload' | 'options' | 'processing' | 'done';

function formatDecimalSize(bytes: number): string {
  if (bytes >= BYTES_PER_MB) return `${(bytes / BYTES_PER_MB).toFixed(2)} MB`;
  return `${(bytes / 1000).toFixed(1)} KB`;
}

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function SplitBySizeShell({ t = en, desktopAppUrl }: Props) {
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<{ message: string; percentage?: number } | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [splitSummary, setSplitSummary] = useState<SplitBySizeSummary | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [maxSizeMB, setMaxSizeMB] = useState<number>(5); // Default to 5MB parts
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [isThumbLoading, setIsThumbLoading] = useState<boolean>(false);
  const maxSizeId = useId();
  const isTr = t.lang === 'tr';
  const isTrRef = useRef(isTr);
  isTrRef.current = isTr;

  const tRef = useRef(t);
  tRef.current = t;

  const controller = useRef<JobController | null>(null);

  useEffect(() => {
    controller.current = new JobController({
      onSplitBySizeProgress: (processed, total) => {
        const pct = total > 0 ? Math.max(10, Math.round((processed / total) * 100)) : 50;
        setProgress({
          message: isTrRef.current
            ? `Sayfalar işleniyor: ${processed} / ${total}...`
            : `Processing ${processed} of ${total} pages...`,
          percentage: pct,
        });
      },
      onSplitBySizeDone: (res, summary) => {
        setResult(res);
        setSplitSummary(summary ?? null);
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
              ? 'Bölme işlemi tamamlanamadı. Dosyayı kontrol edip tekrar deneyin.'
              : 'Split failed. Check that the PDF is readable and try again.'),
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
    if (thumbUrl) URL.revokeObjectURL(thumbUrl);
    setThumbUrl(null);
    setResult(null);
    setSplitSummary(null);
    setProgress(null);
    setErrorMsg(null);
    setFile(null);
    setPageCount(0);
    setPhase('upload');
  }, [thumbUrl]);

  const addFiles = useCallback(
    async (files: File[]) => {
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

      try {
        const buf = await f.arrayBuffer();
        const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
        setPageCount(pdfDoc.getPageCount());
      } catch (e) {
        setPageCount(1);
      }

      setFile(f);
      setPhase('options');
    },
    []
  );

  // First page thumbnail rendering
  useEffect(() => {
    if (!file || phase !== 'options') return;
    let active = true;
    setIsThumbLoading(true);

    controller.current
      ?.previewPage(file, 1, 140)
      .then((blob) => {
        if (!active) return;
        setThumbUrl(URL.createObjectURL(blob));
      })
      .catch((err) => {
        console.error('Thumbnail preview error:', err);
      })
      .finally(() => {
        if (active) setIsThumbLoading(false);
      });

    return () => {
      active = false;
    };
  }, [file, phase]);

  const processFile = useCallback(() => {
    if (!file) return;
    setSplitSummary(null);
    setPhase('processing');
    setProgress({
      message: isTr ? 'Sayfalar taranıyor ve parçalara bölünüyor...' : 'Starting split process...',
      percentage: 10,
    });
    controller.current?.runSplitBySize(file, maxSizeMB);
  }, [file, isTr, maxSizeMB]);

  const preload = useCallback(() => controller.current?.preload(), []);

  const formattedFileSize = file ? formatDecimalSize(file.size) : '0 KB';
  const fileSizeMBNum = file ? file.size / BYTES_PER_MB : 0;
  const estParts = file ? Math.max(1, Math.ceil(fileSizeMBNum / maxSizeMB)) : 1;

  if (!wasmOk) {
    return (
      <ToolStage>
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center text-ink">
          <p className="text-sm">{t.noWasm || 'WebAssembly is not supported in this browser.'}</p>
        </div>
      </ToolStage>
    );
  }

  if (unavailable) {
    return (
      <ToolStage>
        <div role="alert" className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center text-ink">
          <p className="text-sm">{t.toolUnavailable || 'Tool could not initialize. Reload the page to try again.'}</p>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
            >
              {t.reloadPage || 'Reload page'}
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
          <DropZone t={t} hasFiles={false} onFiles={addFiles} onPreload={preload} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="flex flex-1 min-h-0 flex-col gap-4 overflow-y-auto pr-1">
            {/* Document Summary */}
            <div className="grid shrink-0 grid-cols-1 md:grid-cols-[auto_1fr] items-center gap-3 rounded-sm border border-hairline bg-canvas p-3">
              <div className="relative aspect-[1/1.3] w-14 shrink-0 rounded-sm border border-hairline bg-[#fff] overflow-hidden flex items-center justify-center mx-auto md:mx-0">
                {thumbUrl ? (
                  <img src={thumbUrl} alt={file.name} className="w-full h-full object-contain" />
                ) : isThumbLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                ) : (
                  <FileDown className="h-5 w-5 text-seal" />
                )}
              </div>

              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium px-1.5 py-0.5 rounded-xs bg-buff text-ink">
                    {file.size >= 5 * 1024 * 1024
                      ? (isTr ? 'Büyük Doküman' : 'Large Document')
                      : (isTr ? 'Belge Detayı' : 'Document Details')}
                  </span>
                  {pageCount > 0 && (
                    <span className="text-xs text-ink-muted">
                      {pageCount} {isTr ? 'Sayfa' : 'Pages'}
                    </span>
                  )}
                  <span className="text-xs font-mono text-ink-muted">
                    · {formattedFileSize}
                  </span>
                </div>
                <h3 className="truncate text-sm font-semibold text-ink" title={file.name}>
                  {file.name}
                </h3>
                <p className="text-xs text-ink-muted">
                  {isTr
                    ? `Her parça en fazla ${maxSizeMB} MB olacak şekilde ZIP olarak hazırlanır. Tek başına büyük sayfalar otomatik küçültülür.`
                    : `Splits into a ZIP with parts up to ${maxSizeMB} MB. Oversized single pages are automatically compressed.`}
                </p>
              </div>
            </div>

            {/* Configuration */}
            <div className="max-w-md mx-auto flex w-full flex-col gap-3">
              <div className="flex items-center justify-between">
                <label htmlFor={maxSizeId} className="text-sm font-semibold text-ink flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-seal" />
                  {isTr ? 'Maksimum Parça Boyutu (MB)' : 'Maximum Part Size (MB)'}
                </label>
                <span className="text-xs font-medium px-2 py-0.5 rounded-xs bg-buff/60 text-ink">
                  {maxSizeMB} MB
                </span>
              </div>

              {/* Preset quick buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[1, 5, 10, 25].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setMaxSizeMB(size)}
                    className={`min-h-11 rounded-sm border py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      maxSizeMB === size
                        ? 'border-seal bg-buff/60 text-ink font-semibold'
                        : 'border-hairline bg-canvas hover:border-seal text-ink-muted'
                    }`}
                  >
                    {size} MB
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  id={maxSizeId}
                  type="number"
                  min={1}
                  max={200}
                  value={maxSizeMB}
                  onChange={(e) => setMaxSizeMB(Math.max(1, parseInt(e.target.value) || 1))}
                  className="min-h-11 h-11 sm:min-h-10 sm:h-10 min-w-[6rem] flex-1 rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal font-mono"
                />
                <div className="text-xs px-3 py-2 rounded-sm border border-hairline bg-buff/50 text-ink font-medium whitespace-nowrap">
                  {isTr ? `Tahmini ~${estParts} parça` : `Estimated ~${estParts} parts`}
                </div>
              </div>

              <p className="text-xs text-ink-muted">
                {isTr
                  ? 'E-posta (Gmail/Outlook) ve resmi kurum portalları için genellikle 10 MB veya 25 MB sınırı önerilir.'
                  : 'A 10 MB or 25 MB limit is recommended for email attachments (Gmail/Outlook) and portal uploads.'}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
            <Button variant="ghost" onClick={reset} className="w-full justify-center sm:w-auto">
              {t.cancel || (isTr ? 'İptal' : 'Cancel')}
            </Button>
            <Button onClick={processFile} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {isTr ? `PDF'i Böl (Maks ${maxSizeMB} MB)` : `Split PDF (Max ${maxSizeMB} MB)`}
            </Button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          cancelling={cancelling}
          label={progress?.message || (isTr ? 'Sayfalar taranıyor ve parçalara bölünüyor...' : 'Processing...')}
          progressPercent={progress?.percentage || 0}
          cancelLabel={t.cancel || (isTr ? 'İptal' : 'Cancel')}
          cancellingLabel={isTr ? 'İptal ediliyor...' : 'Cancelling...'}
          onCancel={cancel}
        />
      )}

      {phase === 'done' && (result || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={result}
          customHeadline={
            result?.output && splitSummary
              ? splitSummary.oversizedParts.length > 0
                ? isTr
                  ? `${splitSummary.partCount} parça oluşturuldu. ${splitSummary.oversizedParts.length} parça küçültüldükten sonra da ${maxSizeMB} MB sınırını aşıyor (en büyük: ${formatDecimalSize(splitSummary.maxPartBytes)}).`
                  : `Created ${splitSummary.partCount} parts. ${splitSummary.oversizedParts.length} ${splitSummary.oversizedParts.length === 1 ? 'part still exceeds' : 'parts still exceed'} ${maxSizeMB} MB after compression (largest: ${formatDecimalSize(splitSummary.maxPartBytes)}).`
                : splitSummary.compressedPages > 0
                  ? isTr
                    ? `${splitSummary.partCount} parça oluşturuldu; hepsi ${maxSizeMB} MB sınırının altında. Büyük ${splitSummary.compressedPages} sayfa otomatik küçültüldü.`
                    : `Created ${splitSummary.partCount} parts, all under ${maxSizeMB} MB. ${splitSummary.compressedPages} oversized ${splitSummary.compressedPages === 1 ? 'page was' : 'pages were'} automatically compressed.`
                  : isTr
                    ? `${splitSummary.partCount} parça oluşturuldu; hepsi ${maxSizeMB} MB sınırının altında.`
                    : `Created ${splitSummary.partCount} parts, all under ${maxSizeMB} MB.`
              : null
          }
          skipped={
            splitSummary?.oversizedParts.map((part) => ({
              fileName: part.name,
              detail: isTr
                ? `${formatDecimalSize(part.sizeBytes)} (${maxSizeMB} MB üstü)`
                : `${formatDecimalSize(part.sizeBytes)} (over ${maxSizeMB} MB)`,
            })) ?? []
          }
          crossLink={null}
          onDownload={() => {
            if (result?.output) triggerDownload(result.output, result.outputName || 'split-parts.zip');
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
