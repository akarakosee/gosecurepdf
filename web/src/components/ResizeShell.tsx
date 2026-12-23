import { useCallback, useRef, useState } from 'react';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import type { ExportResult, ProgressData } from '../core/types';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { ProgressPanel } from './ProgressPanel';
import { ResultPanel } from './ResultPanel';
import { Settings2 } from 'lucide-react';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function ResizeShell({ t = en, desktopAppUrl }: Props) {
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageSize, setPageSize] = useState<'A4' | 'Letter' | 'Fit'>('A4');
  const [margin, setMargin] = useState<number>(36); // 36 points = 0.5 inch

  const controllerRef = useRef<JobController | null>(null);
  const controller = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onUnavailable: () => setUnavailable(true),
        onProgress: (data) => setProgress(data),
        onDone: (res) => {
          setResult(res);
          setCancelling(false);
          setPhase('done');
        },
        onFatal: () => {
          setCancelling(false);
          setToast({ kind: 'error', message: t.corruptFile || 'Could not process file.' });
          setErrorMsg(null);
    setPhase('upload');
        },
      });
    }
    return controllerRef.current;
  }, [t]);

  const cancel = useCallback(() => {
    setCancelling(true);
    controller().cancel();
    setErrorMsg(null);
    setPhase('upload');
  }, [controller]);

  const reset = useCallback(() => {
    setResult(null);
    setProgress(null);
    setErrorMsg(null);
    setPhase('upload');
    setFile(null);
  }, [controller]);

  const addFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;
      setFile(files[0]);
      setPhase('options');
    },
    []
  );

  const processFile = useCallback(() => {
    if (!file) return;
    setPhase('processing');
    controller().runResize(file, pageSize, margin);
  }, [file, pageSize, margin, controller]);

  const preload = useCallback(() => controller().preload(), [controller]);

  if (!wasmOk) {
    return (
      <ToolStage>
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center text-ink">
          <p className="text-sm">{t.noWasm || 'WASM not supported'}</p>
          {desktopAppUrl && (
            <p className="mt-2 text-xs">
              <a href={desktopAppUrl} className="underline underline-offset-2 text-seal">
                {t.desktopAppLink || 'Get desktop app'}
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
          <p className="text-sm">{t.toolUnavailable || 'Tool unavailable'}</p>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
            >
              {t.reloadPage || (t.lang === 'tr' ? 'Sayfayı yenile' : 'Reload')}
            </button>
          </div>
        </div>
      </ToolStage>
    );
  }

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFiles} onPreload={preload} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="flex flex-1 min-h-0 flex-col items-center justify-center overflow-y-auto px-4 py-2 text-center">
            <Settings2 className="mb-2 h-6 w-6 text-seal" aria-hidden="true" />
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              {t.lang === 'tr' ? 'Yeniden boyutlandırma seçenekleri' : 'Resize options'}
            </h2>
            <p className="mt-1 max-w-[400px] text-xs text-ink-muted">
              {t.lang === 'tr'
                ? 'Yeni sayfa boyutunu ve kenar boşluğunu seçin. Sayfalar seçilen boyuta göre ölçeklenir.'
                : 'Choose the new page size and margin. Pages are scaled to fit the selected size.'}
            </p>

            <div className="mt-4 flex w-full max-w-md flex-col gap-3 text-left">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="resize-page-size" className="text-sm font-medium text-ink">
                  {t.lang === 'tr' ? 'Sayfa Boyutu' : 'Page Size'}
                </label>
                <select
                  id="resize-page-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as any)}
                  className="min-h-11 h-11 rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <option value="A4">{t.lang === 'tr' ? 'A4 (Standart)' : 'A4 (Standard)'}</option>
                  <option value="Letter">US Letter</option>
                  <option value="Fit">{t.lang === 'tr' ? 'Orijinal Oranları Koru' : 'Keep Original Proportions'}</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="resize-margin-size" className="text-sm font-medium text-ink">
                  {t.lang === 'tr' ? 'Kenar Boşluğu' : 'Margin Size'}
                </label>
                <select
                  id="resize-margin-size"
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="min-h-11 h-11 rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <option value="0">{t.lang === 'tr' ? 'Yok (0px)' : 'None (0px)'}</option>
                  <option value="36">{t.lang === 'tr' ? 'Küçük (36px / ~0,5 inç)' : 'Small (36px / ~0.5 inch)'}</option>
                  <option value="72">{t.lang === 'tr' ? 'Orta (72px / ~1,0 inç)' : 'Medium (72px / ~1.0 inch)'}</option>
                  <option value="144">{t.lang === 'tr' ? 'Geniş (144px / ~2,0 inç)' : 'Large (144px / ~2.0 inches)'}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:flex-1 sm:w-auto"
            >
              {t.cancel || (t.lang === 'tr' ? 'İptal' : 'Cancel')}
            </button>
            <button
              type="button"
              onClick={processFile}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-seal hover:bg-seal-hover px-4 py-2 text-center text-sm font-medium text-on-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:flex-1 sm:w-auto sm:min-h-11"
            >
              {t.lang === 'tr' ? 'Değişiklikleri uygula' : 'Apply changes'}
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={t.converting || (t.lang === 'tr' ? 'Sayfalar yeniden boyutlandırılıyor...' : 'Resizing pages...')}
          progressPercent={
            progress
              ? progress.totalFiles > 1
                ? ((progress.fileIndex + progress.page / progress.totalPages) / progress.totalFiles) * 100
                : (progress.page / progress.totalPages) * 100
              : 0
          }
          cancelling={cancelling}
          onCancel={cancel}
          cancelLabel={t.cancel || 'Cancel'}
          cancellingLabel={t.cancelling || 'Cancelling...'}
        />
      )}

      {phase === 'done' && (result || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={result}
          skipped={[]}
          crossLink={null}
          onDownload={() => {
            if (result?.output) triggerDownload(result.output, result.outputName || 'resized.pdf');
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
