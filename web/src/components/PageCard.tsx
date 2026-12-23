import { useEffect, useRef, useState } from 'react';
import type { JobController } from '../app/JobController';

interface PageCardProps {
  page: number;
  file: File;
  controller: JobController;
  isSelected?: boolean;
  onToggle?: (page: number) => void;
  index: number;
  rotation?: number;
  badgeText?: React.ReactNode;
  children?: React.ReactNode;
}

export function PageCard({ page, file, controller, isSelected, onToggle, index, rotation = 0, badgeText, children }: PageCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [minLoadingDone, setMinLoadingDone] = useState(false);

  // Enforce a minimum 1-second loading animation
  useEffect(() => {
    const timer = setTimeout(() => setMinLoadingDone(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Staggered enter animation freezing (Rule #3)
  const [hasEntered, setHasEntered] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setHasEntered(true), 600);
    return () => clearTimeout(timer);
  }, []);

  // IntersectionObserver for lazy loading thumbnails
  useEffect(() => {
    if (!cardRef.current || thumbUrl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsIntersecting(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' } // Pre-load slightly before it enters the viewport
    );

    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [thumbUrl]);

  // Load thumbnail when visible
  useEffect(() => {
    if (!isIntersecting || thumbUrl) return;

    let active = true;
    controller.previewPage(file, page).then((blob) => {
      if (active) setThumbUrl(URL.createObjectURL(blob));
    }).catch(() => {
      // Thumbnails can fail (e.g., worker busy), we just leave it blank
    });

    return () => { active = false; };
  }, [isIntersecting, thumbUrl, controller, file, page]);

  const enterDelay = hasEntered ? 0 : index * 40;

  return (
    <button
      ref={cardRef}
      type="button"
      aria-pressed={isSelected}
      onClick={() => onToggle?.(page)}
      style={{ ...(enterDelay > 0 ? { animationDelay: `${enterDelay}ms` } : {}) }}
      className={`
        group relative flex aspect-[1/1.4] w-full select-none flex-col items-center justify-center overflow-hidden rounded-md border
        transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas
        ${!hasEntered ? 'chip-enter' : ''}
        ${
          isSelected
            ? 'z-10 border-2 border-seal bg-buff/40'
            : 'border-hairline bg-surface hover:border-seal/60'
        }
      `}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity duration-200 ${
          thumbUrl && minLoadingDone ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex h-full w-full flex-col justify-start gap-2 p-3">
          <div className="h-2.5 w-3/5 rounded-xs bg-buff/70" />
          <div className="h-2 w-4/5 rounded-xs bg-hairline/70" />
          <div className="h-2 w-2/3 rounded-xs bg-hairline/70" />
          <div className="h-2 w-3/4 rounded-xs bg-hairline/70" />
        </div>
      </div>

      {thumbUrl && (
        <img
          src={thumbUrl}
          alt={typeof document !== 'undefined' && document.documentElement.lang === 'tr' ? `Sayfa ${page}` : `Page ${page}`}
          style={{ transform: `rotate(${rotation}deg)` }}
          className={`h-full w-full object-contain p-2 transition-opacity duration-200 ${
            minLoadingDone ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
        />
      )}

      <div
        className={`absolute bottom-2 right-2 rounded-xs px-1.5 py-0.5 text-xs font-medium tabular-nums transition-opacity duration-200 ${
          isSelected ? 'bg-seal text-on-seal' : 'border border-hairline bg-surface text-ink'
        } ${thumbUrl && minLoadingDone ? 'opacity-100' : 'opacity-0'}`}
      >
        {badgeText ?? page}
      </div>

      <div
        className={`absolute inset-0 transition-opacity duration-150 ${
          thumbUrl && minLoadingDone ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {children}
      </div>
    </button>
  );
}
