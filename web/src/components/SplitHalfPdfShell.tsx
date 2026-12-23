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
  Scissors,
  ArrowRight,
  SlidersHorizontal,
  BookOpen,
  ArrowLeftRight,
  ArrowUpDown,
} from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';

type Phase = 'upload' | 'options' | 'processing' | 'done';

type SplitDirection = 'vertical' | 'horizontal';
type ReadingOrder = 'ltr' | 'rtl';

interface Props {
  t?: Strings;
}

export function SplitHalfPdfShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [splitDirection, setSplitDirection] = useState<SplitDirection>('vertical');
  const [readingOrder, setReadingOrder] = useState<ReadingOrder>('ltr');
  const [skipFirstPage, setSkipFirstPage] = useState<boolean>(false);
  const [cancelling, setCancelling] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ processed: number; total: number } | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string; totalPages: number } | null>(null);

  const controller = useRef<JobController | null>(null);
  const fileRef = useRef<File | null>(null);
  fileRef.current = file;

  const pageCountRef = useRef(pageCount);
  pageCountRef.current = pageCount;

  const skipFirstPageRef = useRef(skipFirstPage);
  skipFirstPageRef.current = skipFirstPage;

  const isTr = t.lang === 'tr';
  const isTrRef = useRef(isTr);
  isTrRef.current = isTr;

  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    controller.current = new JobController({
      onSplitHalfProgress: (processed, total) => {
        setProgress({ processed, total });
      },
      onSplitHalfDone: (result) => {
        if (result.output) {
          const count = pageCountRef.current;
          const calcPages = skipFirstPageRef.current ? Math.max(1, (count - 1) * 2 + 1) : count * 2;
          const name = result.outputName || `${fileRef.current?.name.replace(/\.pdf$/i, '')}_split_half.pdf`;
          setOutput({
            blob: result.output,
            name,
            totalPages: calcPages,
          });
          setPhase('done');
        } else {
          setErrorMsg(isTrRef.current ? 'Sayfa bölme işlemi tamamlanamadı.' : 'Failed to split pages in half.');
          setPhase('options');
        }
      },
      onFileError: (_, msg) => {
        setToast({ kind: 'error', message: msg === 'encrypted' ? tRef.current.encryptedFile : tRef.current.corruptFile });
        setPhase('upload');
      },
      onFatal: (msg) => {
        setToast({
          kind: 'error',
          message:
            msg ||
            (isTrRef.current
              ? 'Sayfa bölme işlemi başarısız oldu. Dosyayı kontrol edip tekrar deneyin.'
              : 'Split failed. Check that the PDF is readable and try again.'),
        });
        setPhase('options');
      },
    });

    return () => {
      controller.current?.dispose();
    };
  }, []);

  // Load thumbnail when file changes
  useEffect(() => {
    if (file && !thumbnailUrl && controller.current) {
      let isMounted = true;
      controller.current
        .previewPage(file, 1, 140)
        .then((blob) => {
          if (isMounted) {
            setThumbnailUrl(URL.createObjectURL(blob));
          }
        })
        .catch((e) => {
          console.warn('Thumbnail generation failed:', e);
        });
      return () => {
        isMounted = false;
      };
    }
  }, [file, thumbnailUrl]);

  const addFile = useCallback(
    async (incoming: File[]) => {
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
        const count = pdfDoc.getPageCount();
        setPageCount(count);
        setFile(f);
        setPhase('options');
      } catch (e) {
        console.warn('Error reading PDF:', e);
        setPageCount(1);
        setFile(f);
        setPhase('options');
      }
    },
    [t.emptyFile, t.notPdf]
  );

  const executeSplit = async () => {
    if (!file) return;
    setPhase('processing');
    setProgress({ processed: 0, total: pageCount });

    try {
      await controller.current?.runSplitHalf(file, {
        splitDirection,
        readingOrder,
        skipFirstPage,
      });
    } catch (e: any) {
      console.error(e);
      setToast({ kind: 'error', message: e?.message || (isTr ? 'İşlem başarısız oldu' : 'Split failed') });
      setPhase('options');
    }
  };

  const cancel = useCallback(() => {
    setCancelling(true);
    controller.current?.cancel();
    setPhase('options');
    setCancelling(false);
  }, []);

  const reset = useCallback(() => {
    if (thumbnailUrl) URL.revokeObjectURL(thumbnailUrl);
    setFile(null);
    setPageCount(0);
    setThumbnailUrl(null);
    setOutput(null);
    setErrorMsg(null);
    setSplitDirection('vertical');
    setReadingOrder('ltr');
    setSkipFirstPage(false);
    setPhase('upload');
  }, [thumbnailUrl]);

  const calculatedOutputPages = skipFirstPage ? Math.max(1, (pageCount - 1) * 2 + 1) : pageCount * 2;

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {/* Upload Phase */}
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {/* Options Phase */}
      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto pr-1">
            {/* File Card with Interactive Slicing Preview */}
            <div className="grid shrink-0 grid-cols-1 md:grid-cols-[auto_1fr] items-center gap-3 rounded-sm border border-hairline bg-canvas p-3">
              {/* Visual Spread Thumbnail with Slicing Guideline */}
              <div className="relative aspect-[1.4/1] w-28 sm:w-32 shrink-0 rounded-sm border border-hairline bg-[#fff] overflow-hidden flex items-center justify-center mx-auto md:mx-0">
                {thumbnailUrl ? (
                  <img src={thumbnailUrl} alt={isTr ? 'Çift sayfa önizlemesi' : 'Spread Preview'} className="h-full w-full object-contain" />
                ) : (
                  <BookOpen className="h-6 w-6 text-ink-muted" />
                )}

                {/* Dynamic Slicing Cut Overlay Guideline */}
                {splitDirection === 'vertical' ? (
                  <div className="absolute inset-y-0 left-1/2 w-0 border-r-2 border-dashed border-seal flex items-center justify-center">
                    <div className="rounded-sm bg-seal text-on-seal p-0.5 -ml-[1px]">
                      <Scissors className="h-3 w-3" />
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-x-0 top-1/2 h-0 border-b-2 border-dashed border-seal flex items-center justify-center">
                    <div className="rounded-sm bg-seal text-on-seal p-0.5 -mt-[1px]">
                      <Scissors className="h-3 w-3" />
                    </div>
                  </div>
                )}
              </div>

              {/* Document Details & Quick Info */}
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium px-1.5 py-0.5 rounded-xs bg-buff text-ink">
                    {isTr ? 'Çift Sayfalı Doküman' : 'Dual-Page Document'}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {pageCount} {isTr ? 'Geniş Sayfa' : 'Spread Pages'}
                  </span>
                </div>
                <h3 className="truncate text-sm font-semibold text-ink" title={file.name}>
                  {file.name}
                </h3>
                <p className="text-xs text-ink-muted">
                  {isTr
                    ? `Her bir çift sayfa ortadan kesilerek toplam ${calculatedOutputPages} tekil sayfaya dönüştürülecek.`
                    : `Each 2-page spread will be sliced down the middle into ${calculatedOutputPages} individual pages.`}
                </p>
              </div>
            </div>

            {/* Slicing Controls & Options */}
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Split Direction */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">
                    {isTr ? 'Bölme Yönü (Kesim Ekseni):' : 'Split Direction:'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSplitDirection('vertical')}
                      className={`btn-motion flex min-h-11 items-center justify-center gap-2 rounded-sm border p-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                        splitDirection === 'vertical'
                          ? 'border-seal bg-buff/60 text-ink font-semibold'
                          : 'border-hairline bg-canvas hover:border-seal text-ink'
                      }`}
                    >
                      <ArrowLeftRight className="h-4 w-4 text-seal shrink-0" />
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-semibold">{isTr ? 'Dikey Bölme' : 'Vertical Cut'}</span>
                        <span className="text-xs text-ink-muted">
                          {isTr ? 'Sol ve Sağ Sayfa' : 'Left & Right Pages'}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSplitDirection('horizontal')}
                      className={`btn-motion flex min-h-11 items-center justify-center gap-2 rounded-sm border p-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                        splitDirection === 'horizontal'
                          ? 'border-seal bg-buff/60 text-ink font-semibold'
                          : 'border-hairline bg-canvas hover:border-seal text-ink'
                      }`}
                    >
                      <ArrowUpDown className="h-4 w-4 text-seal shrink-0" />
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-semibold">{isTr ? 'Yatay Bölme' : 'Horizontal Cut'}</span>
                        <span className="text-xs text-ink-muted">
                          {isTr ? 'Üst ve Alt Sayfa' : 'Top & Bottom Pages'}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Reading Order */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">
                    {isTr ? 'Okuma / Sayfa Sıralaması:' : 'Reading Order:'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReadingOrder('ltr')}
                      className={`btn-motion flex min-h-11 items-center justify-center gap-2 rounded-sm border p-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                        readingOrder === 'ltr'
                          ? 'border-seal bg-buff/60 text-ink font-semibold'
                          : 'border-hairline bg-canvas hover:border-seal text-ink'
                      }`}
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-semibold">{isTr ? 'Soldan Sağa (LTR)' : 'Left to Right (LTR)'}</span>
                        <span className="text-xs text-ink-muted">
                          {isTr ? '1. Sol, 2. Sağ' : '1. Left, 2. Right'}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReadingOrder('rtl')}
                      className={`btn-motion flex min-h-11 items-center justify-center gap-2 rounded-sm border p-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                        readingOrder === 'rtl'
                          ? 'border-seal bg-buff/60 text-ink font-semibold'
                          : 'border-hairline bg-canvas hover:border-seal text-ink'
                      }`}
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-semibold">{isTr ? 'Sağdan Sola (RTL)' : 'Right to Left (RTL)'}</span>
                        <span className="text-xs text-ink-muted">
                          {isTr ? '1. Sağ, 2. Sol' : '1. Right, 2. Left'}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Skip First Page (Cover Protection) Toggle */}
              <label
                className={`flex items-center gap-2.5 cursor-pointer text-xs font-medium select-none p-2.5 rounded-sm border transition-colors ${
                  skipFirstPage
                    ? 'border-seal bg-buff/50 text-ink'
                    : 'border-hairline bg-canvas text-ink hover:border-seal'
                }`}
              >
                <input
                  type="checkbox"
                  checked={skipFirstPage}
                  onChange={(e) => setSkipFirstPage(e.target.checked)}
                  className="h-4 w-4 rounded-xs border-hairline accent-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                />
                <div className="flex flex-col">
                  <span className="font-semibold">
                    {isTr ? 'İlk sayfayı bölme (Tekli Kapak Sayfası Olarak Koru)' : 'Skip first page (Keep single cover page intact)'}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {isTr
                      ? 'Kitap taramalarında 1. sayfa genellikle tekli kapaktır. İşaretlenirse 1. sayfa bölünmez, 2. sayfadan itibaren bölünür.'
                      : 'Cover page remains a full single sheet; splitting begins from page 2.'}
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Action Bar */}
          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
            <button
              type="button"
              onClick={reset}
              className="btn-motion inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
            >
              {t.cancel || (isTr ? 'Farklı Dosya Seç' : 'Choose Another File')}
            </button>

            <button
              type="button"
              onClick={executeSplit}
              className="btn-motion inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal hover:bg-seal-hover px-5 py-2 text-center text-sm font-medium text-on-seal cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <Scissors className="h-4 w-4 shrink-0" />
              <span>
                {isTr
                  ? `Sayfaları İkiye Böl ve İndir (${calculatedOutputPages} Sayfa)`
                  : `Split Pages in Half & Download (${calculatedOutputPages} Pages)`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Processing Phase */}
      {phase === 'processing' && (
        <ProgressPanel
          cancelling={cancelling}
          label={
            isTr
              ? `Sayfalar ikiye bölünüyor: ${progress?.processed || 0} / ${progress?.total || pageCount}...`
              : `Splitting pages: ${progress?.processed || 0} of ${progress?.total || pageCount}...`
          }
          progressPercent={progress && progress.total > 0 ? (progress.processed / progress.total) * 100 : 50}
          cancelLabel={t.cancel || (isTr ? 'İptal' : 'Cancel')}
          cancellingLabel={isTr ? 'İptal ediliyor...' : 'Cancelling...'}
          onCancel={cancel}
        />
      )}

      {/* Done Phase */}
      {phase === 'done' && (output || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          customHeadline={
            output
              ? isTr
                ? `Belge başarıyla ${output.totalPages} tekil sayfaya bölündü!`
                : `Document successfully split into ${output.totalPages} single pages!`
              : null
          }
          t={t}
          result={
            output
              ? {
                  totalPages: output.totalPages,
                  succeeded: 1,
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
          onDownload={() => output && triggerDownload(output.blob, output.name)}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}

