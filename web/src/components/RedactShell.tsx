import { useCallback, useEffect, useRef, useState } from 'react';
import { JobController } from '../app/JobController';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { PDFDocument } from 'pdf-lib';
import type { ExportResult, RedactionBox as RectFrac } from '../core/types';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { ShieldAlert, Trash2, ChevronLeft, ChevronRight, X, AlertTriangle } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';

type Phase = 'upload' | 'editor' | 'processing' | 'done';


interface Props {
  t?: Strings;
}

export function RedactShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [output, setOutput] = useState<ExportResult | null>(null);
  const previewId = useRef(0);

  // Redactions by page number (1-indexed)
  const [redactions, setRedactions] = useState<Record<number, RectFrac[]>>({});
  
  // Drawing state
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawingRect, setDrawingRect] = useState<{ startX: number; startY: number; currentX: number; currentY: number } | null>(null);
  const isDragging = useRef(false);

  const controllerRef = useRef<JobController | null>(null);
  const getController = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onFatal: () => {
          setToast({ kind: 'error', message: t.toolUnavailable });
          setPhase('editor');
        },
        onDone: result => {
          if (result.output && result.succeeded === result.totalPages && !result.cancelled) {
            setOutput(result);
            setPhase('done');
          } else {
            setToast({ kind: 'error', message: result.failed[0]?.message === 'encrypted' ? t.encryptedFile : t.corruptFile });
            setPhase('editor');
          }
        },
      });
    }
    return controllerRef.current;
  }, [t]);

  useEffect(() => () => {
    previewId.current++;
    controllerRef.current?.dispose();
  }, []);
  useEffect(() => () => {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  }, [blobUrl]);

  const addFile = async (files: File[]) => {
    if (!files.length) return;
    const v = await validatePdfFile(files[0]);
    if (v) { setToast({ kind: 'error', message: v === 'empty-file' ? t.emptyFile : t.notPdf }); return; }
    
    setFile(files[0]);
    setPhase('editor');
    loadPageCount(files[0]);
  };

  const loadPageCount = async (f: File) => {
    try {
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      setTotalPages(doc.getPageCount());
      setCurrentPage(1);
      loadImages(1, f);
    } catch (e) {
      setToast({ kind: 'error', message: t.lang === 'tr' ? 'Belge incelenemedi' : 'Failed to inspect document' });
      setErrorMsg(null);
      setPhase('upload');
    }
  };

  const loadImages = async (page: number, f = file) => {
    if (!f) return;
    const id = ++previewId.current;
    setIsLoadingImages(true);
    setBlobUrl(null);
    setDrawingRect(null);
    try {
      const res = await getController().previewPage(f, page, 150);
      if (id === previewId.current) setBlobUrl(URL.createObjectURL(res));
    } catch {
      if (id === previewId.current) setToast({ kind: 'error', message: t.corruptFile });
    } finally {
      if (id === previewId.current) setIsLoadingImages(false);
    }
  };

  const goPrev = () => {
    if (currentPage > 1) {
      const p = currentPage - 1;
      setCurrentPage(p);
      loadImages(p);
    }
  };

  const goNext = () => {
    if (currentPage < totalPages) {
      const p = currentPage + 1;
      setCurrentPage(p);
      loadImages(p);
    }
  };

  // Drawing interactions
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    isDragging.current = true;
    setDrawingRect({ startX: x, startY: y, currentX: x, currentY: y });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current || !containerRef.current || !drawingRect) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    setDrawingRect({ ...drawingRect, currentX: x, currentY: y });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!isDragging.current || !drawingRect || !containerRef.current) return;
    isDragging.current = false;
    
    const rect = containerRef.current.getBoundingClientRect();
    
    const minX = Math.min(drawingRect.startX, drawingRect.currentX);
    const minY = Math.min(drawingRect.startY, drawingRect.currentY);
    const w = Math.abs(drawingRect.currentX - drawingRect.startX);
    const h = Math.abs(drawingRect.currentY - drawingRect.startY);

    // Ignore tiny accidental clicks
    if (w > 5 && h > 5) {
      const newRect: RectFrac = {
        xFrac: minX / rect.width,
        yFrac: minY / rect.height,
        wFrac: w / rect.width,
        hFrac: h / rect.height
      };
      
      setRedactions(prev => {
        const pageRects = prev[currentPage] || [];
        return { ...prev, [currentPage]: [...pageRects, newRect] };
      });
    }
    
    setDrawingRect(null);
  };

  const onPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isDragging.current = false;
    setDrawingRect(null);
  };

  const removeRedaction = (index: number) => {
    setRedactions(prev => {
      const pageRects = prev[currentPage] || [];
      const updated = pageRects.filter((_, i) => i !== index);
      return { ...prev, [currentPage]: updated };
    });
  };

  const processPdf = async () => {
    if (!file || isLoadingImages || !blobUrl) return;
    setPhase('processing');
    try {
      await getController().runRasterPdf(file, { kind: 'redact', boxes: redactions });
    } catch {
      setToast({ kind: 'error', message: t.toolUnavailable });
      setPhase('editor');
    }
  };

  const reset = () => {
    setFile(null);
    setOutput(null);
    setRedactions({});
    setErrorMsg(null);
    setPhase('upload');
    setCurrentPage(1);
    previewId.current++;
    setBlobUrl(null);
  };

  // Helper to render temp rect
  const getTempRectStyle = () => {
    if (!drawingRect) return {};
    const minX = Math.min(drawingRect.startX, drawingRect.currentX);
    const minY = Math.min(drawingRect.startY, drawingRect.currentY);
    const w = Math.abs(drawingRect.currentX - drawingRect.startX);
    const h = Math.abs(drawingRect.currentY - drawingRect.startY);
    return { left: minX, top: minY, width: w, height: h };
  };

  const hasAnyRedactions = Object.values(redactions).some(rects => rects.length > 0);

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone hasFiles={false} onFiles={addFile} multiple={false} accept=".pdf" t={t} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'editor' && (
        <div className="flex flex-1 min-h-0 flex-col gap-2">
          {/* Warning Banner + Page Nav */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-seal/30 bg-buff/40 px-2.5 py-1.5 text-ink">
            <div className="flex items-center gap-2 min-w-0 text-xs">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-seal" />
              <span className="truncate">
                {t.lang === 'tr' ? (
                  <>Seçili alanlar kalıcı olarak karartılır. Tüm sayfalar görüntüye dönüşür.</>
                ) : (
                  <>Selected areas are permanently redacted. All pages become images.</>
                )}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button variant="secondary" onClick={goPrev} disabled={currentPage === 1 || isLoadingImages} className="h-7 px-2 text-xs">
                <ChevronLeft className="h-3.5 w-3.5" /> {t.lang === 'tr' ? 'Önceki' : 'Prev'}
              </Button>
              <span className="text-xs font-medium text-ink-muted whitespace-nowrap">
                {t.lang === 'tr' ? `${currentPage} / ${totalPages}` : `${currentPage} / ${totalPages}`}
              </span>
              <Button variant="secondary" onClick={goNext} disabled={currentPage === totalPages || isLoadingImages} className="h-7 px-2 text-xs">
                {t.lang === 'tr' ? 'Sonraki' : 'Next'} <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Viewer Area */}
          <div className="relative flex flex-1 min-h-0 w-full flex-col items-center overflow-auto rounded-sm border border-hairline bg-canvas p-2">
            {!blobUrl && (
              <p className="my-auto text-sm text-ink-muted">
                {t.lang === 'tr' ? 'Önizleme yükleniyor...' : 'Loading preview...'}
              </p>
            )}

            {blobUrl && (
              <div
                className="relative w-fit h-fit my-auto shadow-lg cursor-crosshair touch-none"
                ref={containerRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
              >
                <img src={blobUrl} alt={t.lang === 'tr' ? 'Sayfa önizlemesi' : 'Page Preview'} className="block max-h-[260px] w-auto max-w-full" draggable={false} />

                {/* Drawn Redactions for this page */}
                {(redactions[currentPage] || []).map((rect, idx) => (
                  <div
                    key={idx}
                    className="absolute bg-[#000]/90 group flex items-center justify-center border-2 border-[#000]"
                    style={{
                      left: `${rect.xFrac * 100}%`,
                      top: `${rect.yFrac * 100}%`,
                      width: `${rect.wFrac * 100}%`,
                      height: `${rect.hFrac * 100}%`
                    }}
                  >
                    <button
                      type="button"
                      className="flex min-h-10 min-w-10 items-center justify-center md:min-h-0 md:min-w-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity bg-danger text-on-seal rounded-sm p-2 md:p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => { e.stopPropagation(); removeRedaction(idx); }}
                      title={t.lang === 'tr' ? 'Karartmayı kaldır' : 'Remove redaction'}
                      aria-label={t.lang === 'tr' ? 'Karartmayı kaldır' : 'Remove redaction'}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {/* Actively drawing rect */}
                {drawingRect && (
                  <div
                    className="absolute bg-[#000]/50 border border-[#000] pointer-events-none"
                    style={getTempRectStyle()}
                  />
                )}
              </div>
            )}
          </div>

          {/* Bottom Action Bar */}
          <div className="shrink-0 flex flex-col-reverse flex-wrap gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="secondary" onClick={reset} className="w-full h-9 px-3 text-xs sm:w-auto">
              <X className="mr-1.5 h-3.5 w-3.5" />
              {t.cancel || (t.lang === 'tr' ? 'İptal' : 'Cancel')}
            </Button>
            <p className="hidden sm:block text-xs text-ink-muted truncate">
              {t.lang === 'tr' ? 'Alanları karartmak için tıklayıp sürükleyin' : 'Drag to cover areas with black boxes'}
            </p>
            <Button onClick={processPdf} disabled={!hasAnyRedactions || isLoadingImages || !blobUrl || !!drawingRect} className="w-full min-h-12 px-3 text-xs sm:w-auto sm:min-h-11">
              <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
              {t.lang === 'tr' ? 'Karartmaları Uygula' : 'Apply Redactions'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.lang === 'tr' ? 'Seçilen alanlar karartılıyor...' : 'Redacting selected areas...'} />
      )}

      {phase === 'done' && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={output}
          skipped={[]}
          crossLink={null}
          onDownload={() => output?.output && triggerDownload(output.output, output.outputName!)}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
