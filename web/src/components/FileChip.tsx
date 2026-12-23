// FileChip: queued · valid · invalid · processing · done · failed.
// File name in mono; size + page count; remove (×) with a 44px hit area.

import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, GripVertical, X } from 'lucide-react';
import type { Strings } from '../i18n/en';
import { fmt } from '../i18n/en';
import type { FileStatus } from '../core/types';

export interface ChipData {
  id: string;
  name: string;
  size: number;
  pageCount: number | null;
  status: FileStatus;
  reason?: string; // shown for invalid/failed
  thumbnailUrl?: string; // ADR-007: first-page filmstrip thumbnail, once loaded
  thumbnailBytes?: number; // same thumbnail's blob size — used for the output-size estimate
}

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function FileChip({
  t,
  data,
  onRemove,
  enterDelay = 0,
  isActive = false,
  hasError = false,
  onClick,
  onMoveUp,
  onMoveDown,
  canMoveUp = true,
  canMoveDown = true,
  chipRef,
  className: extraClassName,
  onDragHandlePointerDown,
  isDragging = false,
  dragStyle,
}: {
  t: Strings;
  data: ChipData;
  onRemove?: (id: string) => void;
  enterDelay?: number; // ms — 40ms per-chip stagger when a multi-file drop lands (ADR-005)
  isActive?: boolean;
  hasError?: boolean;
  onClick?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  chipRef?: (el: HTMLLIElement | null) => void; // FLIP animation ref callback
  className?: string; // extra classes for animation states
  onDragHandlePointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  isDragging?: boolean;
  dragStyle?: React.CSSProperties;
}) {
  const isFailed = data.status === 'invalid' || data.status === 'failed';
  
  // Freeze the initial delay so it doesn't change on reorder
  const [hasEntered, setHasEntered] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setHasEntered(true), (enterDelay || 0) + 600);
    return () => clearTimeout(timer);
  }, [enterDelay]);

  const isInteractive = Boolean(onClick) && !isFailed;

  const chipBody = (
    <>
      {!isFailed && data.thumbnailUrl && (
        <img
          src={data.thumbnailUrl}
          alt=""
          aria-hidden="true"
          className="h-10 w-8 shrink-0 rounded-xs border border-hairline bg-canvas object-contain"
        />
      )}
      <div className="min-w-0 flex-1 text-left">
        <div
          className="overflow-x-auto whitespace-nowrap scrollbar-thin pr-1 text-xs font-medium text-ink"
          title={data.name}
        >
          {data.name}
        </div>
        <p className={`text-xs tabular-nums ${isFailed || hasError ? 'text-danger' : 'text-ink-muted'}`}>
          {isFailed
            ? data.reason
            : `${formatSize(data.size)}${
                data.pageCount != null ? ` · ${fmt(t.filePages, { n: data.pageCount })}` : ''
              }`}
        </p>
      </div>
    </>
  );

  return (
    <li
      ref={chipRef}
      style={{
        ...(!hasEntered && enterDelay > 0 ? { animationDelay: `${enterDelay}ms` } : {}),
        ...dragStyle,
      }}
      className={`${!hasEntered ? 'chip-enter ' : ''}relative flex items-center gap-2 rounded-md border px-2 py-1.5 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isDragging
          ? 'border-seal bg-buff/60 shadow-lg'
          : isFailed
            ? 'border-danger/50 bg-danger/5'
            : hasError
              ? 'border-danger bg-danger/5'
              : isActive
                ? 'border-seal bg-buff/40'
                : 'border-hairline bg-surface hover:border-ink-muted/40'
      } ${extraClassName ?? ''}`}
    >
      {onDragHandlePointerDown && !isFailed && (
        <div
          onPointerDown={onDragHandlePointerDown}
          aria-hidden="true"
          className={`flex shrink-0 cursor-grab items-center justify-center self-stretch rounded-xs px-2 sm:px-1 transition-colors duration-150 ${
            isDragging ? 'cursor-grabbing text-seal' : 'text-ink-muted hover:text-ink'
          }`}
          style={{ touchAction: 'none' }}
        >
          <GripVertical aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
        </div>
      )}
      {isInteractive ? (
        <button
          type="button"
          onClick={onClick}
          aria-pressed={isActive}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xs px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {chipBody}
        </button>
      ) : (
        <div className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-1">
          {chipBody}
        </div>
      )}
      {!isFailed && (onMoveUp || onMoveDown) && (
        <div className="flex shrink-0 flex-col">
          {onMoveUp && (
            <button
              type="button"
              aria-label={fmt(t.moveFileUp, { name: data.name })}
              disabled={!canMoveUp}
              onClick={onMoveUp}
              className="flex h-10 w-10 sm:h-6 sm:w-7 items-center justify-center rounded-sm text-ink-muted transition-colors duration-150 hover:bg-buff/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:opacity-30"
            >
              <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              aria-label={fmt(t.moveFileDown, { name: data.name })}
              disabled={!canMoveDown}
              onClick={onMoveDown}
              className="flex h-10 w-10 sm:h-6 sm:w-7 items-center justify-center rounded-sm text-ink-muted transition-colors duration-150 hover:bg-buff/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:opacity-30"
            >
              <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      )}
      {onRemove && (
        <button
          type="button"
          aria-label={fmt(t.removeFile, { name: data.name })}
          onClick={() => onRemove(data.id)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink-muted transition-colors duration-150 hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        </button>
      )}
    </li>
  );
}
