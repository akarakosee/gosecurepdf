import { useEffect } from 'react';
import { Button } from './ui/Button';
import { noteProgressMounted } from './ui/progressTiming';

export interface ProgressPanelProps {
  label: string;
  progressPercent?: number; // 0 to 100 or undefined for animated loading
  onCancel?: () => void;
  cancelling?: boolean;
  cancelLabel?: string;
  cancellingLabel?: string;
  trackMount?: boolean;
  instantTransform?: boolean;
  lang?: 'en' | 'tr';
}

export function ProgressPanel({
  label,
  progressPercent,
  onCancel,
  cancelling = false,
  cancelLabel,
  cancellingLabel,
  trackMount = true,
  instantTransform = false,
  lang,
}: ProgressPanelProps) {
  useEffect(() => {
    if (trackMount) {
      noteProgressMounted();
    }
  }, [trackMount]);

  const isTr = lang ? lang === 'tr' : typeof document !== 'undefined' && document.documentElement.lang === 'tr';
  const resolvedCancelLabel = cancelLabel ?? (isTr ? 'İptal' : 'Cancel');
  const resolvedCancellingLabel = cancellingLabel ?? (isTr ? 'İptal ediliyor...' : 'Cancelling...');
  const isDeterminate = typeof progressPercent === 'number' && !isNaN(progressPercent);

  return (
    <div className="flex flex-1 min-h-0 w-full flex-col items-center justify-center p-4 sm:p-6" aria-live="polite">
      <div className="flex w-full max-w-md flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <span className="text-ink">{label}</span>
          {isDeterminate && (
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {Math.round(progressPercent!)}%
            </span>
          )}
        </div>
        <div
          role="progressbar"
          aria-valuenow={isDeterminate ? Math.round(progressPercent!) : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 overflow-hidden rounded-xs border border-hairline bg-buff/40"
        >
          {isDeterminate ? (
            <div
              className={`h-full w-full origin-left rounded-xs bg-seal${
                instantTransform ? '' : ' transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
              }`}
              style={{
                transform: `scaleX(${Math.max(0, Math.min(1, progressPercent! / 100))})`,
              }}
            />
          ) : (
            <div className="progress-indeterminate h-full w-full origin-left rounded-xs bg-seal" />
          )}
        </div>
        {onCancel && (
          <div>
            <Button variant="secondary" onClick={onCancel} disabled={cancelling}>
              {cancelling ? resolvedCancellingLabel : resolvedCancelLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
