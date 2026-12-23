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
import { Search, FileText } from 'lucide-react';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function ExtractByKeywordShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const keywordId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  const [keyword, setKeyword] = useState<string>('');
  const [cancelling, setCancelling] = useState(false);

  const [progress, setProgress] = useState<{ message: string; percentage?: number } | null>(null);
  const [result, setResult] = useState<{ res: ExportResult; pagesKept: number } | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const controller = useRef<JobController | null>(null);
  const isTr = t.lang === 'tr';
  const isTrRef = useRef(isTr);
  isTrRef.current = isTr;

  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    controller.current = new JobController({
      onExtractByKeywordProgress: (actionPhase, processed, total) => {
        if (actionPhase === 'extracting') {
          const pct = total > 0 ? Math.max(15, Math.round((processed / total) * 90)) : 50;
          setProgress({
            message: isTrRef.current
              ? `Sayfalar taranıyor: ${processed} / ${total}...`
              : `Searching page ${processed} of ${total}...`,
            percentage: pct,
          });
        } else {
          setProgress({
            message: isTrRef.current ? 'Eşleşen sayfalar kaydediliyor...' : 'Saving matching pages...',
            percentage: 100,
          });
        }
      },
      onExtractByKeywordDone: (res, pagesKept) => {
        setResult({ res, pagesKept });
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
              ? 'Arama sırasında PDF okunamadı. Dosyanın şifreli veya bozuk olmadığını kontrol edip yeniden deneyin.'
              : 'Could not search PDF. Verify the file is not encrypted or damaged and try again.'),
        });
        setPhase('options');
      },
      onFileError: (_, message) => {
        setCancelling(false);
        setToast({
          kind: 'error',
          message:
            message === 'no-matches'
              ? isTrRef.current
                ? 'Aradığınız kelime hiçbir sayfada bulunamadı.'
                : 'Keyword not found on any page.'
              : isTrRef.current
              ? 'Dosya işlenemedi veya bozuk.'
              : 'Could not process file.',
        });
        setPhase('options');
      },
    });

    return () => {
      controller.current?.dispose();
    };
  }, []);

  // Thumbnail loader
  useEffect(() => {
    if (file && !thumbnailUrl && controller.current) {
      let isMounted = true;
      controller.current
        .previewPage(file, 1, 140)
        .then((blob) => {
          if (isMounted) setThumbnailUrl(URL.createObjectURL(blob));
        })
        .catch((e) => console.warn('Thumbnail generation failed:', e));
      return () => {
        isMounted = false;
      };
    }
  }, [file, thumbnailUrl]);

  const addFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      const f = files[0];
      const rej = await validatePdfFile(f);
      if (rej) {
        setToast({ kind: 'error', message: rej === 'empty-file' ? t.emptyFile : t.notPdf });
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
    [t.emptyFile, t.notPdf]
  );

  const processFile = useCallback(() => {
    if (!file || !keyword.trim()) return;
    setPhase('processing');
    setProgress({
      message: isTr ? 'Tarama başlatılıyor...' : 'Starting search...',
      percentage: 15,
    });
    controller.current?.runExtractByKeyword(file, keyword.trim());
  }, [file, isTr, keyword]);

  const cancel = useCallback(() => {
    setCancelling(true);
    controller.current?.cancel();
    setPhase('options');
    setCancelling(false);
  }, []);

  const reset = useCallback(() => {
    if (thumbnailUrl) URL.revokeObjectURL(thumbnailUrl);
    setResult(null);
    setProgress(null);
    setErrorMsg(null);
    setKeyword('');
    setFile(null);
    setPageCount(0);
    setThumbnailUrl(null);
    setPhase('upload');
  }, [thumbnailUrl]);

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFiles} multiple={false} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="flex flex-1 min-h-0 flex-col gap-4 overflow-y-auto p-1">
            <div className="grid grid-cols-[auto_1fr] items-center gap-4">
              <div className="flex aspect-[1/1.3] w-20 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-hairline bg-[#FFFFFF]">
                {thumbnailUrl ? (
                  <img src={thumbnailUrl} alt={isTr ? 'Önizleme' : 'Preview'} className="h-full w-full object-contain" />
                ) : (
                  <FileText aria-hidden="true" className="h-7 w-7 text-ink-muted" strokeWidth={1.75} />
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-xs bg-buff/60 px-2 py-0.5 text-xs font-medium text-ink">
                    {isTr ? 'Taranacak belge' : 'Target document'}
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {pageCount} {isTr ? 'Sayfa' : 'Pages'}
                  </span>
                </div>
                <h3 className="mt-1 truncate text-sm font-medium text-ink" title={file.name}>
                  {file.name}
                </h3>
                <p className="text-xs text-ink-muted">
                  {isTr
                    ? 'Girdiğiniz anahtar kelimenin geçtiği sayfalar filtrelenip yeni bir PDF olarak kaydedilir.'
                    : 'Pages containing your keyword are extracted into a new PDF document.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor={keywordId} className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                <Search aria-hidden="true" className="h-4 w-4 text-seal" strokeWidth={1.75} />
                <span>{isTr ? 'Aranacak anahtar kelime veya ifade' : 'Keyword or phrase to search'}</span>
              </label>

              <div className="relative flex items-center">
                <input
                  id={keywordId}
                  type="text"
                  value={keyword}
                  placeholder={isTr ? 'Örn: Fatura, Sözleşme, Rapor' : 'e.g. Invoice, Contract, Report'}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && keyword.trim()) processFile();
                  }}
                  className="h-11 w-full rounded-sm border border-hairline bg-canvas px-4 pl-11 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                />
                <Search aria-hidden="true" className="absolute left-3.5 h-4 w-4 text-ink-muted" strokeWidth={1.75} />
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={reset}
              className="w-full justify-center min-h-11 sm:w-auto sm:min-h-10 rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-buff/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {t.cancel}
            </button>

            <button
              type="button"
              onClick={processFile}
              disabled={!keyword.trim()}
              className="inline-flex w-full justify-center min-h-12 sm:w-auto sm:min-h-11 cursor-pointer items-center gap-2 rounded-sm bg-seal px-5 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50"
            >
              <Search aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              <span>{isTr ? 'Eşleşen Sayfaları Çıkar' : 'Extract Matching Pages'}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          cancelling={cancelling}
          label={progress?.message || (isTr ? 'İşleniyor...' : 'Processing...')}
          progressPercent={progress?.percentage || 0}
          cancelLabel={t.cancel}
          cancellingLabel={t.cancelling}
          onCancel={cancel}
        />
      )}

      {phase === 'done' && (result || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          customHeadline={
            result
              ? isTr
                ? `"${keyword}" kelimesi ${result.pagesKept} sayfada bulundu ve çıkarıldı.`
                : `Keyword "${keyword}" matched on ${result.pagesKept} pages.`
              : null
          }
          t={t}
          result={result?.res || null}
          skipped={[]}
          crossLink={null}
          onDownload={() => {
            if (result?.res.output) triggerDownload(result.res.output, result.res.outputName || 'extracted.pdf');
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}

