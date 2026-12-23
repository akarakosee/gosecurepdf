import { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastData {
  kind: 'info' | 'error' | 'success';
  message: string;
}

export interface ToastProps {
  toast?: ToastData | null;
  data?: ToastData | null;
  kind?: 'info' | 'error' | 'success';
  message?: string;
  onClear?: () => void;
  onDismiss?: () => void;
  onClose?: () => void;
}

export function Toast(props: ToastProps) {
  const toastObj =
    props.toast || props.data || (props.message ? { kind: props.kind || 'info', message: props.message } : null);
  const handleClose = props.onClose || props.onClear || props.onDismiss || (() => {});
  const onCloseRef = useRef(handleClose);
  onCloseRef.current = handleClose;

  const toastKind = toastObj?.kind ?? null;
  const toastMessage = toastObj?.message ?? null;

  useEffect(() => {
    if (!toastMessage) return;
    const id = setTimeout(() => onCloseRef.current(), 4000);
    return () => clearTimeout(id);
  }, [toastMessage, toastKind]);

  if (!toastObj || !toastObj.message) {
    return null;
  }

  const { kind, message } = toastObj;
  const tone =
    kind === 'error'
      ? 'border-danger/40 text-ink'
      : kind === 'success'
        ? 'border-success/40 text-ink'
        : 'border-hairline text-ink';
  const Icon = kind === 'error' ? AlertCircle : kind === 'success' ? CheckCircle2 : Info;
  const iconTone = kind === 'error' ? 'text-danger' : kind === 'success' ? 'text-success' : 'text-seal';

  const closeLabel =
    typeof document !== 'undefined' && document.documentElement.lang === 'tr' ? 'Kapat' : 'Close';

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`toast-enter fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-50 flex max-w-sm items-center gap-3 rounded-md border bg-surface px-4 py-3 text-sm shadow-lg sm:inset-x-auto sm:bottom-6 sm:right-6 ${tone}`}
    >
      <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${iconTone}`} strokeWidth={1.75} />
      <span className="flex-1 leading-snug">{message}</span>
      <button
        type="button"
        onClick={() => onCloseRef.current()}
        className="-mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink-muted transition-colors duration-150 hover:bg-buff/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        aria-label={closeLabel}
      >
        <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}
