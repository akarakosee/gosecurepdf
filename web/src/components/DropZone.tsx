// DropZone (UI_UX_TASARIM §3): idle / dragover / has-files / error.
// During drag the WHOLE viewport becomes the drop target (PRD R13) with a
// visible overlay boundary; Esc cancels the drag-over state. Enter/Space
// opens the file picker (keyboard flow, WCAG AA).

import { useCallback, useEffect, useRef, useState, useId } from 'react';
import { FileUp } from 'lucide-react';
import type { Strings } from '../i18n/en';

interface Props {
  t: Strings;
  hasFiles: boolean;
  onFiles: (files: File[]) => void;
  onPreload?: () => void; // hover/dragenter → warm up the WASM
  multiple?: boolean;
  /** File input accept attribute, defaults to PDF-only. Image tools
   * (img-to-pdf) pass their own so the shared chrome stays
   * identical across every tool while accepting the right file types. */
  accept?: string;
  /** Overrides the idle-state label (defaults to t.dropIdle). */
  idleLabel?: string;
  /** Overrides the small caption under the label. */
  sublabel?: string;
}

export function DropZone({
  t,
  hasFiles,
  onFiles,
  onPreload = () => {},
  multiple = true,
  accept = '.pdf,application/pdf',
  idleLabel,
  sublabel,
}: Props) {
  const inputId = useId();
  const [dragover, setDragover] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const label = idleLabel ?? t.dropIdle;
  const mobileLabel =
    idleLabel ??
    (t.lang === 'tr'
      ? multiple
        ? 'PDF dosyalarını seç'
        : 'PDF dosyası seç'
      : multiple
        ? 'Select PDF files'
        : 'Select PDF file');
  const resolvedSublabel = sublabel ?? t.dropSublabel;

  const acceptFiles = useCallback(
    (list: FileList | null) => {
      if (!list || list.length === 0) return;
      onFiles([...list]);
    },
    [onFiles],
  );

  // Whole-viewport drop target with explicit exit paths.
  useEffect(() => {
    const enter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      dragDepth.current++;
      setDragover(true);
      onPreload();
    };
    const over = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
    };
    const leave = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setDragover(false);
    };
    const drop = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragover(false);
      acceptFiles(e.dataTransfer.files);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dragDepth.current = 0;
        setDragover(false);
      }
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
      window.removeEventListener('keydown', esc);
    };
  }, [acceptFiles, onPreload]);

  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          border: 0,
        }}
        onChange={(e) => {
          acceptFiles(e.currentTarget.files);
          e.currentTarget.value = '';
        }}
      />
      <label
        htmlFor={inputId}
        role="button"
        tabIndex={0}
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onMouseEnter={() => {
          setIsHovered(true);
          onPreload();
        }}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-lg text-center transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
          hasFiles
            ? 'shrink-0 gap-2 border border-dashed min-h-11 px-4 py-2.5 md:gap-4 md:px-8 md:py-3.5'
            : 'max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:py-2 max-md:gap-2.5 md:flex-1 md:min-h-0 md:gap-4 md:border md:border-dashed md:px-8 md:py-8'
        } ${
          dragover
            ? 'border-seal bg-buff/50'
            : hasFiles
              ? 'border-hairline bg-surface hover:border-seal/70 hover:bg-buff/20'
              : 'md:border-hairline md:bg-surface md:hover:border-seal/70 md:hover:bg-buff/20'
        }`}
      >
        {(isHovered || dragover) && <div className="dropzone-edge-beam hidden md:block" aria-hidden="true" />}
        {!hasFiles && (
          <>
            <span className="md:hidden flex min-h-[68px] w-full items-center justify-center gap-2.5 rounded-xl bg-seal px-6 py-4 font-display text-[18px] leading-snug font-semibold text-on-seal shadow-[0_3px_10px_rgba(176,59,14,0.22)] active:bg-seal-hover">
              <FileUp aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={2} />
              <span>{mobileLabel}</span>
            </span>
            <span className="md:hidden text-xs text-ink-muted">
              {t.lang === 'tr' ? 'Cihazınızdan dosya seçin' : 'Choose from your device'}
            </span>
          </>
        )}
        <div
          className={
            hasFiles
              ? 'relative z-10 flex items-center justify-center gap-2.5 md:flex-col md:gap-4'
              : 'hidden md:flex md:flex-col md:items-center md:gap-4'
          }
        >
          <div className="relative z-10 flex items-center justify-center">
            <span
              className={`flex items-center justify-center rounded-sm border transition-colors duration-150 ${
                hasFiles ? 'h-8 w-8 md:h-12 md:w-12' : 'h-12 w-12'
              } ${
                dragover
                  ? 'border-seal bg-seal text-on-seal'
                  : 'border-hairline bg-buff/50 text-ink group-hover:border-seal/50 group-hover:text-seal'
              }`}
            >
              <FileUp aria-hidden="true" className={hasFiles ? 'h-4 w-4 md:h-6 md:w-6' : 'h-6 w-6'} strokeWidth={1.75} />
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <span
              key={dragover ? 'over' : 'idle'}
              className={`font-display font-medium ${hasFiles ? 'text-sm md:text-lg' : 'text-lg'} ${dragover ? 'text-seal' : 'text-ink'}`}
            >
              {dragover ? t.dropDragover : label}
            </span>
            <span
              className={`text-sm text-ink-muted transition-opacity duration-150 ${
                hasFiles ? 'hidden md:inline' : ''
              } ${dragover ? 'opacity-0' : 'opacity-100'}`}
            >
              {resolvedSublabel}
            </span>
          </div>
        </div>
      </label>
    </>
  );
}
