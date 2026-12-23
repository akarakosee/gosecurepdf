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
import { Highlighter, ChevronLeft, ChevronRight, Check, MessageSquare, PenTool, Link2, ShieldCheck } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function RemoveAnnotationsShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const controller = useRef<JobController | null>(null);

  // Options State
  const [removeHighlights, setRemoveHighlights] = useState(true);
  const [removeComments, setRemoveComments] = useState(true);
  const [removeDrawings, setRemoveDrawings] = useState(true);
  const [preserveLinks, setPreserveLinks] = useState(true);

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
      onRemoveAnnotationsDone: (result) => {
        if (result.succeeded > 0 && result.output) {
          setOutput({ blob: result.output, name: result.outputName! });
          setPhase('done');
        } else {
          setErrorMsg(null);
          const errMsg = isTr ? 'Ek açıklamalar temizlenemedi. Lütfen dosyayı kontrol ediniz.' : 'Failed to remove annotations.';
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
    controller.current?.runRemoveAnnotations(file, {
      removeHighlights,
      removeComments,
      removeDrawings,
      preserveLinks,
    });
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
    setRemoveHighlights(true);
    setRemoveComments(true);
    setRemoveDrawings(true);
    setPreserveLinks(true);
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
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          {/* File Header Bar */}
          <div className="shrink-0 flex items-center gap-3 rounded-sm border border-hairline bg-canvas px-3 py-2 min-w-0">
            <Highlighter className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
            <div className="flex items-baseline gap-2 overflow-hidden min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-ink" title={file.name}>
                {file.name}
              </div>
              <span className="shrink-0 text-xs text-ink-muted">
                {isTr ? `${totalPages} Sayfa` : `${totalPages} Pages`}
              </span>
            </div>
          </div>

          {/* Settings and Live Preview Grid */}
          <div className="grid flex-1 min-h-0 grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto pr-1">
            {/* Left Column: Cleaning Toggles */}
            <div className="flex flex-col gap-2 min-h-0">
              <span className="text-xs font-medium text-ink-muted">
                {isTr ? 'Temizlenecek katmanlar' : 'Layers to clean'}
              </span>

              {/* Toggles List */}
              <div className="flex flex-col gap-2">
                {/* Highlights Toggle */}
                <button
                  type="button"
                  onClick={() => setRemoveHighlights(v => !v)}
                  className={`btn-motion flex items-center justify-between p-2.5 rounded-sm border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                    removeHighlights
                      ? 'border-seal bg-buff/60'
                      : 'border-hairline bg-canvas hover:border-seal'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Highlighter className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-ink">
                        {isTr ? 'Vurgular ve Alt Çizgiler' : 'Highlights & Underlines'}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {isTr ? 'Metin üzeri fosforlu renkler ve çizgiler' : 'Color highlights, strikeouts, squiggly lines'}
                      </span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors shrink-0 ${
                    removeHighlights ? 'bg-seal border-seal text-on-seal' : 'border-hairline'
                  }`}>
                    {removeHighlights && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>

                {/* Comments & Sticky Notes Toggle */}
                <button
                  type="button"
                  onClick={() => setRemoveComments(v => !v)}
                  className={`btn-motion flex items-center justify-between p-2.5 rounded-sm border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                    removeComments
                      ? 'border-seal bg-buff/60'
                      : 'border-hairline bg-canvas hover:border-seal'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <MessageSquare className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-ink">
                        {isTr ? 'Yorumlar ve Notlar' : 'Comments & Sticky Notes'}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {isTr ? 'Açılır not pencereleri ve metin kutuları' : 'Sticky notes, text popups, feedback boxes'}
                      </span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors shrink-0 ${
                    removeComments ? 'bg-seal border-seal text-on-seal' : 'border-hairline'
                  }`}>
                    {removeComments && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>

                {/* Drawings & Ink Toggle */}
                <button
                  type="button"
                  onClick={() => setRemoveDrawings(v => !v)}
                  className={`btn-motion flex items-center justify-between p-2.5 rounded-sm border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                    removeDrawings
                      ? 'border-seal bg-buff/60'
                      : 'border-hairline bg-canvas hover:border-seal'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <PenTool className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-ink">
                        {isTr ? 'Çizimler ve Karalamalar' : 'Drawings & Ink Marks'}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {isTr ? 'Serbest el çizimleri, oklar ve şekiller' : 'Freehand pen strokes, lines, geometric shapes'}
                      </span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors shrink-0 ${
                    removeDrawings ? 'bg-seal border-seal text-on-seal' : 'border-hairline'
                  }`}>
                    {removeDrawings && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>

                {/* Preserve Links Toggle */}
                <button
                  type="button"
                  onClick={() => setPreserveLinks(v => !v)}
                  className={`btn-motion flex items-center justify-between p-2.5 rounded-sm border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                    preserveLinks
                      ? 'border-seal bg-buff/60'
                      : 'border-hairline bg-canvas hover:border-seal'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Link2 className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-ink">
                        {isTr ? 'Tıklanabilir Linkleri Koru' : 'Preserve Web Links'}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {isTr ? 'URL ve web bağlantılarının çalışmasını sürdürür' : 'Keep clickable hyperlinks intact in the document'}
                      </span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-xs border flex items-center justify-center transition-colors shrink-0 ${
                    preserveLinks ? 'bg-seal border-seal text-on-seal' : 'border-hairline'
                  }`}>
                    {preserveLinks && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              </div>

              {/* Guide Note */}
              <div className="pt-2 text-xs text-ink-muted border-t border-hairline flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-seal shrink-0 mt-0.5" />
                <span>
                  {isTr
                    ? 'Orijinal belge metinleri, fontlar ve sayfa düzeni korunur. Yalnızca sonradan eklenen işaretleme katmanları temizlenir.'
                    : 'Original document text, vector fonts, and layout remain untouched. Only overlay markup layers are stripped.'}
                </span>
              </div>
            </div>

            {/* Right Column: Live Document Preview */}
            <div className="relative flex min-h-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-sm border border-hairline bg-canvas p-2 select-none">
              {isPreviewLoading && !previewUrl && (
                <div className="absolute inset-0 flex items-center justify-center bg-canvas/80 z-20">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                </div>
              )}

              <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                {previewUrl && (
                  <img
                    key={previewPageNum}
                    src={previewUrl}
                    alt={isTr ? 'PDF sayfa önizlemesi' : 'PDF Page Preview'}
                    className="max-h-full max-w-full rounded-sm border border-hairline bg-[#fff] object-contain"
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
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs min-w-[4rem] text-center font-medium select-none text-ink">
                  {isTr ? `${previewPageNum} / ${totalPages}` : `${previewPageNum} / ${totalPages}`}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPageNum(p => Math.min(totalPages, p + 1))}
                  disabled={previewPageNum >= totalPages}
                  aria-label={isTr ? 'Sonraki Sayfa' : 'Next Page'}
                  className="h-11 w-11 sm:h-6 sm:w-6 flex items-center justify-center rounded-sm hover:bg-buff/50 text-ink transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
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
              onClick={handleRun}
              className="btn-motion inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal hover:bg-seal-hover px-5 py-2 text-center text-sm font-medium text-on-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <span>
                {isTr ? 'Notları Temizle ve İndir' : 'Remove Annotations'}
              </span>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || (isTr ? 'Açıklamalar temizleniyor...' : 'Removing annotations...')} />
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
