import type { ReactNode } from 'react';
import { Toast, type ToastData } from './Toast';

export interface ToolStageProps {
  children: ReactNode;
  toast?: ToastData | null;
  onClearToast?: () => void;
  className?: string;
}

export function ToolStage({ children, toast, onClearToast, className = '' }: ToolStageProps) {
  return (
    <>
      <div
        data-tool-stage
        className={`flex min-h-[200px] w-full flex-col gap-3 overflow-visible rounded-xl border border-hairline bg-surface p-3.5 sm:p-4 lg:h-[428px] lg:overflow-hidden lg:rounded-md lg:p-3 ${className}`}
      >
        {children}
      </div>
      {onClearToast && <Toast toast={toast ?? null} onClear={onClearToast} />}
    </>
  );
}
