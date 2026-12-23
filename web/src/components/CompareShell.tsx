import { useCallback, useEffect, useRef, useState } from 'react';
import { JobController } from '../app/JobController';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { GitCompare, ChevronLeft, ChevronRight, Layers, SlidersHorizontal, RefreshCw, X } from 'lucide-react';

type Phase = 'upload' | 'viewer';
type ViewMode = 'overlay' | 'slider';

interface Props {
  t?: Strings;
}

export function CompareShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const request = useRef(0);
  const counts = useRef([0, 0]);

  // Viewer state
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>('slider');
  
  // Image blobs
  const [blobA, setBlobA] = useState<string | null>(null);
  const [blobB, setBlobB] = useState<string | null>(null);
  const [isLoadingImages, setIsLoadingImages] = useState(false);

  // Slider state
  const [sliderPos, setSliderPos] = useState(50); // 0 to 100 percentage
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const controllerRef = useRef<JobController | null>(null);
  const getController = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onFatal: () => setToast({ kind: 'error', message: t.toolUnavailable }),
      });
    }
    return controllerRef.current;
  }, [t]);

  useEffect(() => () => {
    request.current++;
    controllerRef.current?.dispose();
  }, []);
  useEffect(() => () => {
    if (blobA) URL.revokeObjectURL(blobA);
    if (blobB) URL.revokeObjectURL(blobB);
  }, [blobA, blobB]);

  const addFiles = async (files: File[], side?: 'a' | 'b') => {
    if (files.length !== (side ? 1 : 2)) {
      setToast({ kind: 'error', message: t.lang === 'tr' ? 'İki PDF seçin.' : 'Select two PDFs.' });
      return;
    }
    const rejected = (await Promise.all(files.map(validatePdfFile))).find(Boolean);
    if (rejected) {
      setToast({ kind: 'error', message: rejected === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    if (side !== 'b') setFileA(files[0]);
    if (side !== 'a') setFileB(side ? files[0] : files[1]);
  };

  const loadImages = useCallback(async (page: number, a: File, b: File) => {
    const id = ++request.current;
    setIsLoadingImages(true);
    setBlobA(null);
    setBlobB(null);
    const ctrl = getController();
    try {
      const [left, right] = await Promise.all([a, b].map((file, i) =>
        page <= counts.current[i] ? ctrl.previewPage(file, page, 150) : null));
      if (id !== request.current) return;
      setBlobA(left && URL.createObjectURL(left));
      setBlobB(right && URL.createObjectURL(right));
    } catch {
      if (id === request.current) setToast({ kind: 'error', message: t.corruptFile });
    } finally {
      if (id === request.current) setIsLoadingImages(false);
    }
  }, [getController, t]);

  useEffect(() => {
    if (!fileA || !fileB) return;
    const id = ++request.current;
    setIsLoadingImages(true);
    const inspect = async (file: File) => {
      const { PDFDocument } = await import('pdf-lib');
      return (await PDFDocument.load(await file.arrayBuffer())).getPageCount();
    };
    void Promise.all([inspect(fileA), inspect(fileB)]).then(sizes => {
      if (id !== request.current) return;
      counts.current = sizes;
      setTotalPages(Math.max(...sizes));
      setCurrentPage(1);
      setPhase('viewer');
      void loadImages(1, fileA, fileB);
    }).catch(() => {
      if (id !== request.current) return;
      setToast({ kind: 'error', message: t.corruptFile });
      setIsLoadingImages(false);
      setFileA(null);
      setFileB(null);
    });
  }, [fileA, fileB, loadImages, t]);

  const goPrev = () => {
    if (currentPage > 1) {
      const p = currentPage - 1;
      setCurrentPage(p);
      if (fileA && fileB) void loadImages(p, fileA, fileB);
    }
  };

  const goNext = () => {
    if (currentPage < totalPages) {
      const p = currentPage + 1;
      setCurrentPage(p);
      if (fileA && fileB) void loadImages(p, fileA, fileB);
    }
  };

  const reset = () => {
    setFileA(null);
    setFileB(null);
    request.current++;
    setBlobA(null);
    setBlobB(null);
    setIsLoadingImages(false);
    setPhase('upload');
  };

  // Slider Mouse/Touch Handlers
  const handleMove = useCallback((clientX: number) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    let x = clientX - rect.left;
    x = Math.max(0, Math.min(x, rect.width));
    setSliderPos((x / rect.width) * 100);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'slider') return;
    isDragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    handleMove(e.clientX);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isDragging.current = false;
  };
  const onPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isDragging.current = false;
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => handleMove(e.clientX);

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <div className="grid flex-1 min-h-0 grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex min-h-0 flex-col gap-1.5">
              <div className="shrink-0 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-medium text-ink">
                  {t.lang === 'tr' ? 'Orijinal belge' : 'Original document'}
                </h2>
                {fileA && <span className="truncate text-xs text-ink-muted">{fileA.name}</span>}
              </div>
              <DropZone hasFiles={false} onFiles={files => addFiles(files, 'a')} multiple={false} accept=".pdf" t={t} />
            </div>
            <div className="flex min-h-0 flex-col gap-1.5">
              <div className="shrink-0 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-medium text-ink">
                  {t.lang === 'tr' ? 'Değiştirilmiş belge' : 'Modified document'}
                </h2>
                {fileB && <span className="truncate text-xs text-ink-muted">{fileB.name}</span>}
              </div>
              <DropZone hasFiles={false} onFiles={files => addFiles(files, 'b')} multiple={false} accept=".pdf" t={t} />
            </div>
          </div>
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-2.5">
            <PrivacyLine t={t} />
            <label className="inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-hairline bg-surface px-3 text-xs font-medium text-ink transition-colors duration-150 hover:bg-buff/40 focus-within:ring-2 focus-within:ring-seal">
              <input
                type="file"
                accept=".pdf,application/pdf"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const list = e.currentTarget.files;
                  if (list && list.length > 0) void addFiles([...list]);
                  e.currentTarget.value = '';
                }}
              />
              {t.lang === 'tr' ? 'Aynı anda 2 PDF seç' : 'Select 2 PDFs at once'}
            </label>
          </div>
        </>
      )}

      {phase === 'viewer' && (
        <div className="flex flex-1 min-h-0 flex-col gap-2.5">
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
            <Button variant="secondary" onClick={reset}>
              <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {t.closeLabel}
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={goPrev} disabled={currentPage === 1 || isLoadingImages}>
                <ChevronLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                {t.lang === 'tr' ? 'Önceki' : 'Prev'}
              </Button>
              <span className="text-sm font-medium text-ink tabular-nums">
                {currentPage} / {totalPages}
              </span>
              <Button variant="secondary" onClick={goNext} disabled={currentPage === totalPages || isLoadingImages}>
                {t.lang === 'tr' ? 'Sonraki' : 'Next'}
                <ChevronRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </Button>
            </div>

            <div className="flex items-center gap-1 rounded-sm border border-hairline bg-canvas p-0.5">
              <button
                type="button"
                aria-pressed={viewMode === 'slider'}
                onClick={() => setViewMode('slider')}
                className={`flex min-h-11 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                  viewMode === 'slider'
                    ? 'bg-seal text-on-seal'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t.lang === 'tr' ? 'Kaydırıcı' : 'Slider'}
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'overlay'}
                onClick={() => setViewMode('overlay')}
                className={`flex min-h-11 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                  viewMode === 'overlay'
                    ? 'bg-seal text-on-seal'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Layers aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t.lang === 'tr' ? 'Üst üste' : 'Overlay'}
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 min-h-0 w-full flex-col items-center justify-center overflow-hidden rounded-sm border border-hairline bg-canvas p-2">
            {isLoadingImages && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-canvas/80">
                <RefreshCw aria-hidden="true" className="h-7 w-7 animate-spin text-seal" strokeWidth={1.75} />
              </div>
            )}

            {!blobA && !blobB && !isLoadingImages && (
              <p className="text-sm text-ink-muted">
                {t.lang === 'tr' ? `Sayfa ${currentPage} oluşturulamadı.` : `Failed to render page ${currentPage}.`}
              </p>
            )}

            {(blobA || blobB) && (
              <div
                className="relative flex h-full max-h-full max-w-full items-center justify-center border border-hairline bg-[#FFFFFF] shadow-lg"
                ref={containerRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
                style={{ touchAction: 'none' }}
              >
                {(!blobA || !blobB) && (
                  <img src={blobA || blobB || undefined} alt={blobA ? fileA?.name : fileB?.name} className="max-h-full w-auto max-w-full object-contain" />
                )}
                {blobA && blobB && viewMode === 'overlay' && (
                  <div className="relative h-full max-h-full">
                    {blobA && <img src={blobA} alt={t.lang === 'tr' ? 'Orijinal' : 'Original'} className="h-full max-h-full w-auto max-w-full object-contain" />}
                    {blobB && (
                      <img
                        src={blobB}
                        alt={t.lang === 'tr' ? 'Değiştirilmiş' : 'Modified'}
                        className="absolute inset-0 h-full max-h-full w-auto max-w-full object-contain"
                        style={{ mixBlendMode: 'difference' }}
                      />
                    )}
                  </div>
                )}

                {blobA && blobB && viewMode === 'slider' && (
                  <div className="relative h-full max-h-full select-none">
                    {blobB ? (
                      <img src={blobB} alt={t.lang === 'tr' ? 'Değiştirilmiş' : 'Modified'} className="h-full max-h-full w-auto max-w-full object-contain" draggable={false} />
                    ) : (
                      <div className="flex h-full w-64 items-center justify-center bg-buff/30 text-xs text-ink-muted">
                        {t.lang === 'tr' ? 'Değiştirilmiş sayfa yok' : 'No modified page'}
                      </div>
                    )}

                    {blobA && (
                      <div
                        className="absolute inset-0"
                        style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                      >
                        <img
                          src={blobA}
                          alt={t.lang === 'tr' ? 'Orijinal' : 'Original'}
                          className="h-full max-h-full w-auto max-w-full object-contain object-left"
                          draggable={false}
                        />
                      </div>
                    )}

                    <div
                      className="absolute bottom-0 top-0 w-1 cursor-col-resize bg-seal"
                      style={{ left: `${sliderPos}%` }}
                    >
                      <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-sm bg-seal ring-2 ring-surface">
                        <GitCompare aria-hidden="true" className="h-4 w-4 text-on-seal" strokeWidth={1.75} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-ink-muted">
            <div className="truncate">
              <span className="font-medium text-seal">{t.lang === 'tr' ? 'Sol:' : 'Left:'}</span>{' '}
              {fileA?.name}
            </div>
            <div className="truncate">
              <span className="font-medium text-ink">{t.lang === 'tr' ? 'Sağ / Üst:' : 'Right / Overlay:'}</span>{' '}
              {fileB?.name}
            </div>
          </div>
        </div>
      )}
    </ToolStage>
  );
}
