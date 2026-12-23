import { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import { validatePdfFile } from '../app/validators';
import type { ExportResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { ProgressPanel } from './ProgressPanel';
import { ResultPanel } from './ResultPanel';
import { FileCode2, ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function PdfToSvgShell({ t = en, desktopAppUrl }: Props) {
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<{ message: string; percentage?: number } | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [isThumbLoading, setIsThumbLoading] = useState<boolean>(false);

  const isTr = (t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal';
  const isTrRef = useRef(isTr);
  isTrRef.current = isTr;

  const tRef = useRef(t);
  tRef.current = t;

  const controller = useRef<JobController | null>(null);

  useEffect(() => {
    controller.current = new JobController({
      onPdfToSvgProgress: (processed, total) => {
        const pct = total > 0 ? Math.max(10, Math.round((processed / total) * 100)) : 50;
        setProgress({
          message: isTrRef.current
            ? `Sayfalar SVG formatına dönüştürülüyor: ${processed} / ${total}...`
            : `Converting page ${processed} of ${total} to SVG...`,
          percentage: pct,
        });
      },
      onPdfToSvgDone: (res) => {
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
              ? 'SVG dönüşümü tamamlanamadı. Dosyayı kontrol edip tekrar deneyin.'
              : 'SVG conversion did not complete. Check the PDF and try again.'),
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
    setProgress(null);
    setErrorMsg(null);
    setFile(null);
    setPageCount(0);
    setPhase('upload');
  }, [thumbUrl]);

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

    try {
      const buf = await f.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
      setPageCount(Math.max(1, pdfDoc.getPageCount()));
    } catch (e) {
      setPageCount(1);
    }

    setFile(f);
    setPhase('options');
  }, []);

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
      .catch(() => {})
      .finally(() => {
        if (active) setIsThumbLoading(false);
      });

    return () => {
      active = false;
    };
  }, [file, phase]);

  const processFile = useCallback(() => {
    if (!file) return;
    setPhase('processing');
    setProgress({
      message: isTr ? 'SVG dönüşümü başlatılıyor...' : 'Starting SVG conversion...',
      percentage: 10,
    });
    controller.current?.runPdfToSvg(file);
  }, [file, isTr]);

  const preload = useCallback(() => controller.current?.preload(), []);

  const formattedFileSize = file
    ? file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${(file.size / 1024).toFixed(1)} KB`
    : '0 KB';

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
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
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
          <DropZone t={t} hasFiles={false} onFiles={addFiles} multiple={false} onPreload={preload} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'options' && file && (
        <>
          <div className="flex flex-1 min-h-0 flex-col justify-center gap-4 overflow-y-auto px-1">
            {/* File Info & Format Conversion Header */}
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-11 shrink-0 rounded-sm border border-hairline bg-canvas overflow-hidden flex items-center justify-center">
                {thumbUrl ? (
                  <img src={thumbUrl} alt={file.name} className="w-full h-full object-contain" />
                ) : isThumbLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                ) : (
                  <FileCode2 className="h-5 w-5 text-seal" />
                )}
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-xs bg-buff/60 text-ink">
                    PDF <ArrowRight className="w-3 h-3 inline" /> SVG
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
              </div>
            </div>

            {/* Clean Format Summary Row */}
            <div className="flex items-center justify-between pt-3 border-t border-hairline text-xs text-ink-muted">
              <span>{isTr ? 'Çıktı formatı:' : 'Output format:'}</span>
              <span className="font-medium text-ink">
                {pageCount > 1
                  ? isTr
                    ? `${pageCount}x Vektörel SVG (.zip)`
                    : `${pageCount}x Vector SVGs (.zip)`
                  : isTr
                  ? 'Vektörel SVG (.svg)'
                  : 'Vector SVG (.svg)'}
              </span>
            </div>
          </div>

          {/* Simple Direct Actions */}
          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
            <Button variant="ghost" onClick={reset} className="w-full justify-center sm:w-auto">
              {t.cancel || (isTr ? 'İptal' : 'Cancel')}
            </Button>
            <Button onClick={processFile} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {isTr ? `SVG'ye Dönüştür` : `Convert to SVG`}
            </Button>
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          cancelling={cancelling}
          label={progress?.message || (isTr ? 'Sayfalar SVG formatına dönüştürülüyor...' : 'Converting to SVG...')}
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
            result?.output
              ? isTr
                ? 'PDF sayfaları başarıyla SVG formatına dönüştürüldü!'
                : 'PDF pages successfully converted to SVG!'
              : null
          }
          skipped={[]}
          crossLink={null}
          onDownload={() => {
            if (result?.output) triggerDownload(result.output, result.outputName || 'vector-export.svg');
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
