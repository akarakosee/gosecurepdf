import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  DragOverlay,
  defaultDropAnimationSideEffects,
  closestCenter,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowLeft, ArrowRight, Trash2, Plus, Download, RefreshCw, Check } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { validateImageFile } from '../app/validators';
import { buildPdfFromImages, type ImgToPdfOptions, type PageSizePreset, type Orientation } from '../engine/imgToPdf';
import { Button } from './ui/Button';
import { ProgressPanel } from './ProgressPanel';
import { ToolStage } from './ToolStage';
import { PrivacyLine } from './PrivacyLine';
import { DropZone } from './DropZone';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';

interface ImgItem {
  id: string;
  file: File;
  previewUrl: string;
}

interface SortableImgItemProps {
  item: ImgItem;
  index: number;
  total: number;
  frozen: boolean;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRemove: () => void;
  t: Strings;
}

function ImgCardContent({
  item,
  index,
  total,
  onMoveLeft,
  onMoveRight,
  onRemove,
  t,
}: {
  item: ImgItem;
  index: number;
  total: number;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  onRemove?: () => void;
  t: Strings;
}) {
  return (
    <>
      <div className="relative mb-2 flex h-24 w-full items-center justify-center overflow-hidden rounded-sm bg-canvas">
        <img
          src={item.previewUrl}
          alt={item.file.name}
          className="max-h-full max-w-full object-contain"
        />
        <span className="absolute left-2 top-2 rounded-xs border border-hairline bg-surface px-2 py-0.5 text-xs font-medium text-ink tabular-nums">
          #{index + 1}
        </span>
      </div>

      <div className="w-full text-center">
        <div className="overflow-x-auto whitespace-nowrap scrollbar-thin pr-1 text-xs text-ink" title={item.file.name}>
          {item.file.name}
        </div>
        <p className="font-mono text-xs text-ink-muted tabular-nums">
          {(item.file.size / 1024).toFixed(0)} KB
        </p>
      </div>

      <div className="mt-2 flex w-full items-center justify-between border-t border-hairline pt-1.5">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMoveLeft?.();
            }}
            disabled={!onMoveLeft || index === 0}
            aria-label={(t.moveFileLeft || t.moveFileUp).replace('{name}', item.file.name)}
            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-sm text-ink-muted transition-colors duration-150 hover:bg-buff/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:opacity-30"
            title={(t.moveFileLeft || t.moveFileUp).replace('{name}', item.file.name)}
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMoveRight?.();
            }}
            disabled={!onMoveRight || index === total - 1}
            aria-label={(t.moveFileRight || t.moveFileDown).replace('{name}', item.file.name)}
            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-sm text-ink-muted transition-colors duration-150 hover:bg-buff/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:opacity-30"
            title={(t.moveFileRight || t.moveFileDown).replace('{name}', item.file.name)}
          >
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (total > 1) onRemove?.();
          }}
          disabled={!onRemove || total <= 1}
          aria-label={t.removeFile.replace('{name}', item.file.name)}
          className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-sm text-danger transition-colors duration-150 hover:bg-danger/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:pointer-events-none disabled:opacity-20"
          title={total <= 1 ? undefined : t.removeFile.replace('{name}', item.file.name)}
        >
          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </>
  );
}

function SortableImgItem({
  item,
  index,
  total,
  frozen,
  onMoveLeft,
  onMoveRight,
  onRemove,
  t,
}: SortableImgItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.3 : 1,
    animationDelay: frozen ? undefined : `${index * 40}ms`,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative flex flex-col items-center justify-between rounded-md border bg-surface p-3 transition-colors duration-150 ${
        frozen ? '' : 'chip-enter'
      } ${
        isDragging
          ? 'border-seal bg-buff/40'
          : 'border-hairline hover:border-seal/60'
      }`}
    >
      <ImgCardContent
        item={item}
        index={index}
        total={total}
        onMoveLeft={onMoveLeft}
        onMoveRight={onMoveRight}
        onRemove={onRemove}
        t={t}
      />
    </div>
  );
}

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function ImgToPdfShell({ t = en, desktopAppUrl }: Props) {
  const isTr = t.lang === 'tr';
  const pageSizeId = useId();
  const orientationId = useId();
  const marginId = useId();
  const addMoreId = useId();
  const [items, setItems] = useState<ImgItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [phase, setPhase] = useState<'upload' | 'grid' | 'processing' | 'done'>('upload');
  const [frozen, setFrozen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Options
  const [pageSize, setPageSize] = useState<PageSizePreset>('fit');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [marginPt, setMarginPt] = useState<number>(0);

  // Result
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultName, setResultName] = useState<string>('converted.pdf');
  const [durationMs, setDurationMs] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Freeze enter animation after initial layout
  useEffect(() => {
    if (items.length > 0 && !frozen) {
      const timer = setTimeout(() => setFrozen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [items.length, frozen]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setErrorMessage(null);

    const newItems: ImgItem[] = [];
    for (const file of files) {
      const rej = await validateImageFile(file);
      if (rej) {
        setErrorMessage(isTr ? `Geçersiz görsel formatı: ${file.name}` : `Invalid image format: ${file.name}`);
        continue;
      }
      newItems.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (newItems.length > 0) {
      setItems((prev) => [...prev, ...newItems]);
      setPhase('grid');
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
    setActiveId(null);
  };

  const activeIndex = activeId ? items.findIndex((i) => i.id === activeId) : -1;
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null;

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    setItems((prev) => arrayMove(prev, index, index - 1));
  };

  const handleMoveDown = (index: number) => {
    if (index >= items.length - 1) return;
    setItems((prev) => arrayMove(prev, index, index + 1));
  };

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => {
        if (item.id === id) {
          URL.revokeObjectURL(item.previewUrl);
          return false;
        }
        return true;
      });
      if (next.length === 0) {
        setErrorMessage(null);
        setPhase('upload');
      }
      return next;
    });
  };

  const handleConvert = async () => {
    if (items.length === 0) return;
    setPhase('processing');
    setErrorMessage(null);

    try {
      const files = items.map((i) => i.file);
      const res = await buildPdfFromImages(files, {
        pageSize,
        orientation,
        marginPt,
      });

      setResultBlob(res.output);
      setResultName(res.outputName);
      setDurationMs(res.durationMs);
      setPhase('done');
    } catch (err) {
      console.error('Conversion error:', err);
      setErrorMessage(isTr ? 'Görseller PDF\'e dönüştürülemedi. Lütfen görsel dosyalarınızı kontrol edin.' : 'Failed to convert images to PDF. Please check your image files.');
      setPhase('grid');
    }
  };

  const handleDownload = () => {
    if (!resultBlob) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = resultName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleReset = () => {
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setItems([]);
    setResultBlob(null);
    setErrorMessage(null);
    setPhase('upload');
    setFrozen(false);
  };

  return (
    <ToolStage>
      {errorMessage && (
        <div role="alert" className="shrink-0 rounded-sm border border-danger/50 bg-danger/10 px-3 py-2 text-center text-xs font-medium text-danger">
          {errorMessage}
        </div>
      )}

      {phase === 'upload' && (
        <>
          <DropZone
            t={t}
            hasFiles={false}
            onFiles={handleFiles}
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            idleLabel={t.imgToPdfDropIdle}
            sublabel={t.imgToPdfDropSublabel}
          />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'grid' && (
        <>
          <div className="shrink-0 flex flex-wrap items-end justify-between gap-2 border-b border-hairline pb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-col gap-0.5">
                <label htmlFor={pageSizeId} className="text-[11px] font-medium text-ink-muted">
                  {t.imgToPdfPageSize}
                </label>
                <select
                  id={pageSizeId}
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as PageSizePreset)}
                  className="min-h-11 sm:min-h-9 rounded-sm border border-hairline bg-canvas px-2 text-base sm:text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <option value="fit">{t.imgToPdfFit}</option>
                  <option value="a4">{t.imgToPdfA4}</option>
                  <option value="letter">{t.imgToPdfLetter}</option>
                </select>
              </div>

              {pageSize !== 'fit' && (
                <div className="flex flex-col gap-0.5">
                  <label htmlFor={orientationId} className="text-[11px] font-medium text-ink-muted">
                    {t.imgToPdfOrientation}
                  </label>
                  <select
                    id={orientationId}
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value as Orientation)}
                    className="min-h-11 sm:min-h-9 rounded-sm border border-hairline bg-canvas px-2 text-base sm:text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                  >
                    <option value="auto">{t.imgToPdfAuto}</option>
                    <option value="portrait">{t.imgToPdfPortrait}</option>
                    <option value="landscape">{t.imgToPdfLandscape}</option>
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-0.5">
                <label htmlFor={marginId} className="text-[11px] font-medium text-ink-muted">
                  {t.imgToPdfMargin}
                </label>
                <select
                  id={marginId}
                  value={marginPt}
                  onChange={(e) => setMarginPt(Number(e.target.value))}
                  className="min-h-11 sm:min-h-9 rounded-sm border border-hairline bg-canvas px-2 text-base sm:text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <option value={0}>{t.imgToPdfNoMargin}</option>
                  <option value={20}>{t.imgToPdfSmallMargin}</option>
                  <option value={40}>{t.imgToPdfLargeMargin}</option>
                </select>
              </div>
            </div>

            <label
              htmlFor={addMoreId}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-hairline bg-canvas px-3 text-xs font-medium text-ink transition-colors duration-150 hover:border-seal hover:text-seal focus-within:outline-none focus-within:ring-2 focus-within:ring-seal"
            >
              <Plus aria-hidden="true" className="h-3.5 w-3.5 text-seal" strokeWidth={1.75} />
              {t.imgToPdfAdd}
              <input
                id={addMoreId}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,image/png,image/jpeg,image/webp"
                onChange={(e) => handleFiles(e.target.files ? [...e.target.files] : [])}
                className="sr-only"
              />
            </label>
          </div>

          {/* Grid */}
          <div className="-mx-2 flex-1 min-h-0 overflow-y-auto px-2 py-2 sm:-mx-3 sm:px-3">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragCancel={() => setActiveId(null)}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={items.map((i) => i.id)}
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {items.map((item, idx) => (
                    <SortableImgItem
                      key={item.id}
                      item={item}
                      index={idx}
                      total={items.length}
                      frozen={frozen}
                      onMoveLeft={() => handleMoveUp(idx)}
                      onMoveRight={() => handleMoveDown(idx)}
                      onRemove={() => handleRemove(item.id)}
                      t={t}
                    />
                  ))}
                </div>
              </SortableContext>
              {typeof document !== 'undefined' &&
                createPortal(
                  <DragOverlay
                    dropAnimation={{
                      duration: 250,
                      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      sideEffects: defaultDropAnimationSideEffects({}),
                    }}
                  >
                    {activeItem ? (
                      <div className="flex scale-[1.03] flex-col items-center justify-between rounded-md border border-seal bg-surface p-3 shadow-lg">
                        <ImgCardContent
                          item={activeItem}
                          index={activeIndex}
                          total={items.length}
                          t={t}
                        />
                      </div>
                    ) : null}
                  </DragOverlay>,
                  document.body
                )}
            </DndContext>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <PrivacyLine t={t} />
            <button
              type="button"
              onClick={handleConvert}
              disabled={items.length === 0}
              className="inline-flex min-h-12 w-full sm:min-h-11 sm:w-auto shrink-0 items-center justify-center rounded-sm bg-seal px-5 text-xs font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50"
            >
              {t.imgToPdfExport}
            </button>
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          progressPercent={75}
          label={isTr ? 'Görsellerden PDF belgesi oluşturuluyor...' : 'Building PDF document from images...'}
        />
      )}

      {phase === 'done' && resultBlob && (
        <ResultPanel
          errorMsg={errorMessage}
          t={t}
          result={{
            totalPages: items.length,
            succeeded: items.length,
            failed: [],
            durationMs,
            output: resultBlob,
            outputName: resultName,
            cancelled: false,
          }}
          skipped={[]}
          crossLink={null}
          onDownload={handleDownload}
          onConvertMore={handleReset}
        />
      )}
    </ToolStage>
  );
}
