import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { PDFDocument } from 'pdf-lib';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import { validatePdfFile } from '../app/validators';
import type { OrganizeResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Button } from './ui/Button';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { PageCard } from './PageCard';
import { ProgressPanel } from './ProgressPanel';
import { RotateCcw, RotateCw, Trash2, Download, Check, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';

type Phase = 'upload' | 'grid' | 'processing' | 'done';

interface OrganizePageData {
  id: string;
  originalPage: number;
  rotation: number;
  isDeleting?: boolean;
}

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
  mode?: 'organize' | 'rotate' | 'remove';
}

function SortableItem(props: {
  pageData: OrganizePageData;
  index: number;
  file: File;
  controller: JobController;
  onRotateLeft: (id: string) => void;
  onRotateRight: (id: string) => void;
  onRemove: (id: string) => void;
  isSelected: boolean;
  onToggleSelect: () => void;
  isDraggingAny: boolean;
  mode?: 'organize' | 'rotate' | 'remove';
  isTr?: boolean;
}) {
  const { pageData, index, file, controller, onRotateLeft, onRotateRight, onRemove, isSelected, onToggleSelect, isDraggingAny, mode = 'organize', isTr = false } = props;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: pageData.id, disabled: mode === 'rotate' });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.3 : 1,
  };

  const onBtnClick = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    e.preventDefault();
    action();
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`relative group touch-manipulation ${mode === 'rotate' ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'} ${isDraggingAny || pageData.isDeleting ? 'pointer-events-none' : ''}`}
    >
      <div className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${pageData.isDeleting ? 'opacity-0 scale-50 -translate-y-4' : 'opacity-100 scale-100 translate-y-0'}`}>
        <button
          type="button"
          aria-pressed={isSelected}
          aria-label={isTr ? `Sayfa ${index + 1}` : `Page ${index + 1}`}
          onClick={(e) => {
            if (e.defaultPrevented) return;
            onToggleSelect();
          }}
          className="block w-full text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <PageCard
            page={pageData.originalPage}
            file={file}
            controller={controller}
            index={index}
            rotation={pageData.rotation}
            badgeText={index + 1}
            isSelected={isSelected}
          />
        </button>
        {mode !== 'rotate' && (
          <div className={`absolute top-2 right-2 flex flex-col gap-1 transition-opacity duration-200 ${!isDraggingAny ? 'opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100' : 'opacity-0'}`}>
            <button
              type="button"
              onClick={(e) => onBtnClick(e, () => onRemove(pageData.id))}
              className="flex min-h-10 min-w-10 items-center justify-center md:min-h-0 md:min-w-0 p-2.5 md:p-1.5 rounded-md bg-danger text-on-seal hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
              title={isTr ? 'Sayfayı Sil' : 'Remove Page'}
              aria-label={isTr ? `Sayfa ${index + 1} sil` : `Remove page ${index + 1}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {mode !== 'remove' && (
          <div className={`absolute bottom-2 left-2 flex gap-1 transition-opacity duration-200 ${!isDraggingAny ? 'opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100' : 'opacity-0'}`}>
            <button
              type="button"
              onClick={(e) => onBtnClick(e, () => onRotateLeft(pageData.id))}
              className="flex min-h-10 min-w-10 items-center justify-center md:min-h-0 md:min-w-0 p-2.5 md:p-1.5 rounded-md bg-surface text-ink border border-hairline hover:text-seal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
              title={isTr ? 'Sola Döndür' : 'Rotate Left'}
              aria-label={isTr ? `Sayfa ${index + 1} sola döndür` : `Rotate page ${index + 1} left`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => onBtnClick(e, () => onRotateRight(pageData.id))}
              className="flex min-h-10 min-w-10 items-center justify-center md:min-h-0 md:min-w-0 p-2.5 md:p-1.5 rounded-md bg-surface text-ink border border-hairline hover:text-seal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
              title={isTr ? 'Sağa Döndür' : 'Rotate Right'}
              aria-label={isTr ? `Sayfa ${index + 1} sağa döndür` : `Rotate page ${index + 1} right`}
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function OrganizeShell({ t = en, desktopAppUrl, mode = 'organize' }: Props) {
  const isTr = t.lang === 'tr' || t.cancel === 'İptal';
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<{ id: string; file: File; pageCount: number } | null>(null);
  const [pages, setPages] = useState<OrganizePageData[]>([]);
  const [cancelling, setCancelling] = useState(false);
  const [isModified, setIsModified] = useState(false);
  
  const [organizeProgress, setOrganizeProgress] = useState<{ processedPages: number; totalPages: number } | null>(null);
  const [organizeResult, setOrganizeResult] = useState<OrganizeResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Selection & Drag overlay state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [hasPerformedAction, setHasPerformedAction] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const controllerRef = useRef<JobController | null>(null);
  const controller = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onInspect: (fileId, pageCount) => {
          setFile((prev) => prev?.id === fileId ? { ...prev, pageCount } : prev);
          
          // Initialize pages array
          const initialPages: OrganizePageData[] = Array.from({ length: pageCount }, (_, i) => ({
            id: `p-${i + 1}-${Date.now()}`,
            originalPage: i + 1,
            rotation: 0,
          }));
          setPages(initialPages);
          setIsModified(false);
          setSelectedIds(new Set());
          setHasPerformedAction(false);
          setPhase('grid');
        },
        onFileError: (fileId, message) => {
          setToast({ kind: 'error', message: t.corruptFile });
          setErrorMsg(null);
    setPhase('upload');
        },
        onOrganizeProgress: (processedPages, totalPages) => setOrganizeProgress({ processedPages, totalPages }),
        onOrganizeDone: (result) => {
          setOrganizeResult(result);
          setCancelling(false);
          setPhase('done');
        },
        onFatal: () => {
          setCancelling(false);
          setToast({ kind: 'error', message: t.corruptFile });
          setPhase((p) => (p === 'processing' ? 'grid' : p));
        },
        onUnavailable: () => setUnavailable(true),
      });
    }
    return controllerRef.current;
  }, [t]);

  useEffect(() => {
    if (typeof WebAssembly === 'undefined' || typeof Worker === 'undefined') setWasmOk(false);
    return () => controllerRef.current?.dispose();
  }, []);

  const preload = useCallback(() => controller().preload(), [controller]);

  const addFiles = useCallback(
    async (incoming: File[]) => {
      const f = incoming[0];
      if (!f) return;
      
      const rejection = await validatePdfFile(f);
      if (rejection) {
        setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
        return;
      }
      
      const id = 'org1';
      setFile({ id, file: f, pageCount: 0 });
      void controller().inspect(id, f);
    },
    [controller, t]
  );

  const runOrganize = useCallback(() => {
    if (!file) return;
    if (pages.length === 0) {
      setToast({ kind: 'error', message: t.organizeEmpty });
      return;
    }
    
    setPhase('processing');
    setOrganizeProgress({ processedPages: 0, totalPages: pages.length });
    const mappedPages = pages.map((p) => ({ pageIndex: p.originalPage, rotation: p.rotation }));
    
    controller().organizeFiles(file.file, file.id, mappedPages).catch(() => {
      setToast({ kind: 'error', message: t.corruptFile });
      setPhase('grid');
    });
  }, [file, pages, controller, t]);

  const cancel = useCallback(() => {
    setCancelling(true);
    controller().cancel();
  }, [controller]);

  const reset = useCallback(() => {
    setFile(null);
    setPages([]);
    setIsModified(false);
    setSelectedIds(new Set());
    setHasPerformedAction(false);
    setOrganizeResult(null);
    setOrganizeProgress(null);
    setErrorMsg(null);
    setPhase('upload');
  }, []);

  const handleRotateLeft = useCallback((id: string) => {
    setIsModified(true);
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation - 90) % 360 } : p)));
  }, []);

  const handleRotateRight = useCallback((id: string) => {
    setIsModified(true);
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p)));
  }, []);

  const handleRemove = useCallback((id: string) => {
    setIsModified(true);
    setPages((prev) => prev.map((p) => p.id === id ? { ...p, isDeleting: true } : p));
    
    setTimeout(() => {
      setPages((prev) => prev.filter((p) => p.id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 300);
  }, []);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (hasPerformedAction && !next.has(id)) {
        setHasPerformedAction(false);
        return new Set([id]);
      }
      
      if (next.has(id)) next.delete(id);
      else next.add(id);
      
      setHasPerformedAction(false);
      return next;
    });
  }, [hasPerformedAction]);

  const handleBulkRotateLeft = useCallback(() => {
    if (selectedIds.size === 0) return;
    setIsModified(true);
    setHasPerformedAction(true);
    setPages((prev) => prev.map((p) => (selectedIds.has(p.id) ? { ...p, rotation: (p.rotation - 90) % 360 } : p)));
  }, [selectedIds]);

  const handleBulkRotateRight = useCallback(() => {
    if (selectedIds.size === 0) return;
    setIsModified(true);
    setHasPerformedAction(true);
    setPages((prev) => prev.map((p) => (selectedIds.has(p.id) ? { ...p, rotation: (p.rotation + 90) % 360 } : p)));
  }, [selectedIds]);

  const handleBulkRemove = useCallback(() => {
    if (selectedIds.size === 0) return;
    setIsModified(true);
    
    setPages((prev) => prev.map((p) => selectedIds.has(p.id) ? { ...p, isDeleting: true } : p));
    
    setTimeout(() => {
      setPages((prev) => prev.filter((p) => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
      setHasPerformedAction(false);
    }, 300);
  }, [selectedIds]);

  // DnD logic
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setIsModified(true);
      setPages((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
    setActiveId(null);
  };

  if (!wasmOk) {
    return (
      <ToolStage>
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center text-ink">
          <p className="text-sm">{t.noWasm}</p>
          {desktopAppUrl && (
            <p className="mt-2 text-xs">
              <a href={desktopAppUrl} className="underline underline-offset-2 text-seal">
                {t.desktopAppLink}
              </a>
            </p>
          )}
        </div>
      </ToolStage>
    );
  }

  if (unavailable) {
    return (
      <ToolStage>
        <div role="alert" className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center text-ink">
          <p className="text-sm">{t.toolUnavailable}</p>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
            >
              {t.reloadPage}
            </button>
          </div>
        </div>
      </ToolStage>
    );
  }

  const activePageData = activeId ? pages.find((p) => p.id === activeId) : null;

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFiles} onPreload={preload} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'grid' && file && (
        <>
          <div className="shrink-0 flex items-center justify-between gap-3 border-b border-hairline pb-2 px-1">
            <div className="flex flex-col min-w-0 flex-1">
              <div className="text-xs font-semibold truncate" title={file.file.name}>{file.file.name}</div>
              <p className="text-[11px] text-ink-muted">
                {isTr
                  ? `${pages.length} sayfa${selectedIds.size > 0 ? ` (${selectedIds.size} seçili)` : ''}`
                  : `${pages.length} pages${selectedIds.size > 0 ? ` (${selectedIds.size} selected)` : ''}`}
              </p>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              {selectedIds.size > 0 && (
                <div className="flex items-center gap-1 bg-canvas/50 border border-hairline rounded-sm p-0.5">
                  {mode !== 'remove' && (
                    <>
                      <button
                        type="button"
                        onClick={handleBulkRotateLeft}
                        className="flex min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 items-center justify-center rounded-sm hover:bg-buff/40 text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                        title={isTr ? 'Seçilenleri Sola Döndür' : 'Rotate Selected Left'}
                        aria-label={isTr ? 'Seçilenleri sola döndür' : 'Rotate selected left'}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkRotateRight}
                        className="flex min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 items-center justify-center rounded-sm hover:bg-buff/40 text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                        title={isTr ? 'Seçilenleri Sağa Döndür' : 'Rotate Selected Right'}
                        aria-label={isTr ? 'Seçilenleri sağa döndür' : 'Rotate selected right'}
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  {mode === 'organize' && <div className="w-px h-5 bg-hairline mx-0.5" />}
                  {mode !== 'rotate' && (
                    <button
                      type="button"
                      onClick={handleBulkRemove}
                      className="flex min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 items-center justify-center rounded-sm hover:bg-danger/10 hover:text-danger text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                      title={isTr ? 'Seçilenleri Sil' : 'Remove Selected'}
                      aria-label={isTr ? 'Seçilenleri sil' : 'Remove selected'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedIds(selectedIds.size === pages.length ? new Set() : new Set(pages.map((p) => p.id)));
                  setHasPerformedAction(false);
                }}
                title={
                  selectedIds.size === pages.length
                    ? ((t as { clearSelection?: string }).clearSelection || (t.lang === 'tr' ? 'Seçimi temizle' : 'Clear selection'))
                    : ((t as { selectAll?: string }).selectAll || (t.lang === 'tr' ? 'Tümünü seç' : 'Select all'))
                }
                aria-label={
                  selectedIds.size === pages.length
                    ? ((t as { clearSelection?: string }).clearSelection || (t.lang === 'tr' ? 'Seçimi temizle' : 'Clear selection'))
                    : ((t as { selectAll?: string }).selectAll || (t.lang === 'tr' ? 'Tümünü seç' : 'Select all'))
                }
                className={`group relative flex items-center justify-center h-11 w-11 sm:h-8 sm:w-8 shrink-0 rounded-sm border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                  selectedIds.size === pages.length
                    ? 'border-seal bg-seal text-on-seal'
                    : 'border-seal bg-surface hover:bg-buff/40'
                }`}
              >
                {/* Centered Checkmark */}
                <Check className={`relative z-10 w-4 h-4 transition-transform duration-200 ${selectedIds.size === pages.length ? 'scale-100' : 'scale-0'}`} strokeWidth={3} />
              </button>
            </div>
          </div>

          <div className="phase-enter -mx-2 max-h-[58dvh] flex-1 min-h-0 overflow-y-auto px-2 py-2 sm:-mx-3 sm:px-3 lg:max-h-none" style={{ perspective: '1000px' }}>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragCancel={() => setActiveId(null)}
              onDragEnd={handleDragEnd}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                <SortableContext items={pages.map((p) => p.id)} strategy={rectSortingStrategy}>
                  {pages.map((pageData, index) => (
                    <SortableItem
                      key={pageData.id}
                      pageData={pageData}
                      index={index}
                      file={file.file}
                      controller={controller()}
                      onRotateLeft={handleRotateLeft}
                      onRotateRight={handleRotateRight}
                      onRemove={handleRemove}
                      isSelected={selectedIds.has(pageData.id)}
                      onToggleSelect={() => toggleSelect(pageData.id)}
                      isDraggingAny={activeId !== null}
                      mode={mode}
                      isTr={isTr}
                    />
                  ))}
                </SortableContext>
              </div>
              
              {typeof document !== 'undefined' &&
                createPortal(
                  <DragOverlay
                    dropAnimation={{
                      duration: 250,
                      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      sideEffects: defaultDropAnimationSideEffects({}),
                    }}
                  >
                    {activePageData ? (
                      <div className="shadow-lg scale-[1.03] rounded-md border border-seal bg-buff/30">
                        <PageCard
                          page={activePageData.originalPage}
                          file={file.file}
                          controller={controller()}
                          index={0}
                          rotation={activePageData.rotation}
                          badgeText={pages.findIndex(p => p.id === activeId) + 1}
                          isSelected
                        />
                      </div>
                    ) : null}
                  </DragOverlay>,
                  document.body
                )}
            </DndContext>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="ghost" onClick={reset} className="w-full text-xs sm:w-auto">
              {t.cancel || 'Cancel'}
            </Button>
            <button
              type="button"
              onClick={runOrganize}
              disabled={!isModified}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal px-5 py-2 font-medium text-on-seal transition-colors hover:bg-seal-hover disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm">
                {mode === 'rotate'
                  ? (((t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal') ? 'Döndürülen PDF İndir' : 'Download Rotated PDF')
                  : mode === 'remove'
                  ? (((t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal') ? 'Sayfaları Sil ve İndir' : 'Remove Pages & Download')
                  : t.organizeExport}
              </span>
            </button>
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={
            organizeProgress && file?.pageCount
              ? isTr
                ? `${organizeProgress.processedPages} / ${organizeProgress.totalPages} sayfa işleniyor...`
                : `Processing page ${organizeProgress.processedPages} of ${organizeProgress.totalPages}...`
              : t.converting || (isTr ? 'İşleniyor...' : 'Processing...')
          }
          progressPercent={
            organizeProgress
              ? (organizeProgress.processedPages / organizeProgress.totalPages) * 100
              : 0
          }
          onCancel={cancel}
          cancelling={cancelling}
          cancelLabel={t.cancel || 'Cancel'}
          cancellingLabel={t.cancelling || 'Cancelling...'}
        />
      )}

      {phase === 'done' && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={{
            totalPages: 1,
            succeeded: 1,
            failed: [],
            durationMs: 0,
            output: organizeResult?.output,
            outputName: organizeResult?.outputName,
            cancelled: false
          }}
          skipped={[]}
          crossLink={null}
          onDownload={() => { if (organizeResult?.output) triggerDownload(organizeResult.output, organizeResult.outputName || 'organized.pdf'); }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
