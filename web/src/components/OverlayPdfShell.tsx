import { useCallback, useEffect, useState, useRef } from 'react';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';
import { FileUp, FileText, ChevronLeft, ChevronRight, CheckCircle2, Upload } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function OverlayPdfShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const controller = useRef<JobController | null>(null);

  const [mode, setMode] = useState<'background' | 'foreground'>('background');
  const [pageRange, setPageRange] = useState<'all' | 'first' | 'except-first'>('all');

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
      onOverlayPdfDone: (result) => {
        if (result.succeeded > 0 && result.output) {
          setOutput({ blob: result.output, name: result.outputName! });
          setPhase('done');
        } else {
          setErrorMsg(null);
          const errMsg = isTr ? 'Antetli kağıt şablonu uygulanamadı. Dosyaları kontrol ediniz.' : 'Failed to apply letterhead overlay.';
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

  const handleTemplateUpload = useCallback(async (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const f = incoming[0];
    const rejection = await validatePdfFile(f);
    if (rejection) {
      setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    setTemplateFile(f);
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

  const reset = useCallback(() => {
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setFile(null);
    setTemplateFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
    setMode('background');
    setPageRange('all');
    setPreviewPageNum(1);
    setTotalPages(1);
  }, []);

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && !file && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'options' && file && (
        <>
          {/* Main Document & Template Selection Grid */}
          <div className="shrink-0 grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {/* 1. Main Document Card */}
            <div className="flex items-center gap-2.5 rounded-sm border border-hairline bg-canvas/40 px-3 py-2 min-w-0">
              <FileText className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
              <div className="flex flex-col overflow-hidden min-w-0 flex-1">
                <span className="text-[11px] font-medium text-ink-muted">
                  {isTr ? '1. Ana metin belgesi (Fatura / Rapor)' : '1. Main content PDF'}
                </span>
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="truncate text-xs font-medium text-ink" title={file.name}>
                    {file.name}
                  </span>
                  <span className="shrink-0 text-[11px] text-ink-muted">
                    {isTr ? `${totalPages} Sayfa` : `${totalPages} Pages`}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Letterhead Template Card */}
            <div className={`flex items-center gap-2.5 rounded-sm border px-3 py-2 transition-colors min-w-0 ${templateFile ? 'bg-canvas/40 border-seal' : 'bg-canvas border-dashed border-hairline'}`}>
              {templateFile ? <CheckCircle2 className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" /> : <FileUp className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />}
              <div className="flex flex-col overflow-hidden min-w-0 flex-1">
                <span className="text-[11px] font-medium text-ink-muted">
                  {isTr ? '2. Şirket anteti / Şablon PDF' : '2. Letterhead / Stationery PDF'}
                </span>
                {templateFile ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-seal" title={templateFile.name}>
                      {templateFile.name}
                    </span>
                    <label className="inline-flex min-h-11 items-center text-[11px] text-seal hover:underline cursor-pointer shrink-0 font-medium px-1">
                      {isTr ? 'Değiştir' : 'Change'}
                      <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleTemplateUpload(e.target.files)} />
                    </label>
                  </div>
                ) : (
                  <label className="inline-flex min-h-11 items-center text-xs font-medium text-seal hover:underline cursor-pointer gap-1.5">
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{isTr ? 'Antetli PDF Dosyası Seçin...' : 'Select Letterhead Template PDF...'}</span>
                    <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleTemplateUpload(e.target.files)} />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Configuration and Live Preview Layout */}
          <div className="phase-enter flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3 md:overflow-hidden">
            {/* Options Column */}
            <div className="flex flex-col gap-3 overflow-y-auto pr-1 min-h-0">
              {/* Placement Mode */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Katman konumu (Yerleşim)' : 'Layer placement'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('background')}
                    className={`flex flex-col items-start p-2 rounded-sm border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      mode === 'background'
                        ? 'border-seal bg-buff/60'
                        : 'border-hairline hover:border-seal bg-canvas'
                    }`}
                  >
                    <span className="text-xs font-medium text-ink">
                      {isTr ? 'Arka Plan (Antet)' : 'Background (Stationery)'}
                    </span>
                    <span className="text-[11px] text-ink-muted mt-0.5">
                      {isTr ? 'Metinlerin arkasında yer alır' : 'Placed behind text (Recommended)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode('foreground')}
                    className={`flex flex-col items-start p-2 rounded-sm border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      mode === 'foreground'
                        ? 'border-seal bg-buff/60'
                        : 'border-hairline hover:border-seal bg-canvas'
                    }`}
                  >
                    <span className="text-xs font-medium text-ink">
                      {isTr ? 'Ön Plan (Damga)' : 'Foreground (Stamp)'}
                    </span>
                    <span className="text-[11px] text-ink-muted mt-0.5">
                      {isTr ? 'Metinlerin üstüne basılır' : 'Superimposed on top of text'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Page Range Selection */}
              <div className="flex flex-col gap-1.5 pt-2.5 border-t border-hairline">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Uygulanacak sayfa aralığı' : 'Apply to pages'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPageRange('all')}
                    className={`btn-motion min-h-11 py-2 px-2 rounded-sm border text-xs font-medium text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      pageRange === 'all'
                        ? 'border-seal bg-buff/60 text-ink font-semibold'
                        : 'border-hairline bg-canvas text-ink-muted hover:border-seal hover:text-ink'
                    }`}
                  >
                    {isTr ? 'Tüm Sayfalar' : 'All Pages'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPageRange('first')}
                    className={`btn-motion min-h-11 py-2 px-2 rounded-sm border text-xs font-medium text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      pageRange === 'first'
                        ? 'border-seal bg-buff/60 text-ink font-semibold'
                        : 'border-hairline bg-canvas text-ink-muted hover:border-seal hover:text-ink'
                    }`}
                  >
                    {isTr ? 'Yalnızca 1. Sayfa' : 'First Page Only'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPageRange('except-first')}
                    className={`btn-motion min-h-11 py-2 px-2 rounded-sm border text-xs font-medium text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      pageRange === 'except-first'
                        ? 'border-seal bg-buff/60 text-ink font-semibold'
                        : 'border-hairline bg-canvas text-ink-muted hover:border-seal hover:text-ink'
                    }`}
                  >
                    {isTr ? '1. Sayfa Hariç' : 'Except First'}
                  </button>
                </div>
              </div>

              {/* Guide note */}
              <div className="mt-auto pt-2 text-[11px] text-ink-muted border-t border-hairline">
                <strong className="text-ink">{isTr ? 'İpucu:' : 'Tip:'}</strong> {isTr ? 'Teklif ve fatura gibi belgelerde antet arka plana giydirilir, metinleriniz orijinal vektörel keskinliğini korur.' : 'Letterhead templates are placed behind text as vectors without rasterizing fonts or graphics.'}
              </div>
            </div>

            {/* Live Document Preview Column */}
            <div className="flex flex-col gap-2 rounded-sm border border-hairline bg-canvas p-2 items-center justify-center relative overflow-hidden min-h-0 select-none">
              {isPreviewLoading && !previewUrl && (
                <div className="absolute inset-0 flex items-center justify-center bg-canvas/80 z-20">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                </div>
              )}

              <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                {previewUrl && (
                  <img
                    key={previewPageNum}
                    src={previewUrl}
                    alt={isTr ? 'PDF sayfa önizlemesi' : 'PDF Page Preview'}
                    className="max-h-full max-w-full w-auto object-contain rounded-sm border border-hairline bg-[#fff]"
                  />
                )}
              </div>

              {/* Navigation Chevrons */}
              <div className="shrink-0 flex items-center gap-2 bg-surface px-2.5 py-1 rounded-sm border border-hairline">
                <button
                  type="button"
                  onClick={() => setPreviewPageNum(p => Math.max(1, p - 1))}
                  disabled={previewPageNum <= 1}
                  aria-label={isTr ? 'Önceki Sayfa' : 'Previous Page'}
                  className="h-11 w-11 sm:h-6 sm:w-6 flex items-center justify-center rounded-sm hover:bg-buff/50 text-ink transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] min-w-[4rem] text-center font-medium select-none text-ink">
                  {isTr ? `Sayfa ${previewPageNum} / ${totalPages}` : `Page ${previewPageNum} of ${totalPages}`}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPageNum(p => Math.min(totalPages, p + 1))}
                  disabled={previewPageNum >= totalPages}
                  aria-label={isTr ? 'Sonraki Sayfa' : 'Next Page'}
                  className="h-11 w-11 sm:h-6 sm:w-6 flex items-center justify-center rounded-sm hover:bg-buff/50 text-ink transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
            <button
              type="button"
              onClick={reset}
              className="btn-motion inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
            >
              {isTr ? 'İptal' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!templateFile) return;
                setPhase('processing');
                controller.current?.runOverlayPdf(file, templateFile, mode, pageRange);
              }}
              disabled={!templateFile}
              className="btn-motion inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal hover:bg-seal-hover px-5 py-2 text-center text-sm font-medium text-on-seal disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <span>
                {isTr ? 'Antetli Kağıdı Uygula' : 'Apply Letterhead Template'}
              </span>
            </button>
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={isTr ? 'Antetli kağıt şablonu belgenize giydiriliyor...' : 'Applying letterhead template to your document...'} />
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

