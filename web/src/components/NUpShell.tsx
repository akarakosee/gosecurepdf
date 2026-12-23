import { useCallback, useRef, useState } from 'react';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import type { ExportResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { ProgressPanel } from './ProgressPanel';
import { ResultPanel } from './ResultPanel';

type Phase = 'upload' | 'processing' | 'done';

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function NUpShell({ t = en, desktopAppUrl }: Props) {
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<{ message: string; percentage: number } | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [grid, setGrid] = useState<2 | 4 | 9 | 16>(4);

  const controllerRef = useRef<JobController | null>(null);
  const controller = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onUnavailable: () => setUnavailable(true),
        onNUpProgress: (processed, total) => {
          setProgress({
            message:
              t.lang === 'tr'
                ? `${processed} / ${total} sayfa yerleştiriliyor...`
                : `Layouting page ${processed} of ${total}...`,
            percentage: (processed / total) * 100,
          });
        },
        onDone: (res) => {
          setResult(res);
          setCancelling(false);
          setPhase('done');
        },
        onFatal: (message) => {
          setCancelling(false);
          setToast({
            kind: 'error',
            message: message || t.corruptFile || 'Could not process this PDF. Check that the file is readable and try again.',
          });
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
  }, [controller]);

  const addFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;
      const file = files[0];
      setPhase('processing');
      controller().runNUp(file, grid);
    },
    [controller, grid]
  );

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
              {t.reloadPage}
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
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2.5">
            <span className="text-xs font-medium text-ink">
              {t.lang === 'tr' ? 'Sayfa başına görsel' : 'Pages per sheet'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[2, 4, 9, 16].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrid(g as any)}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                    grid === g
                      ? 'border-seal bg-buff/60 text-ink font-semibold'
                      : 'border-hairline bg-canvas text-ink-muted hover:border-seal hover:text-ink'
                  }`}
                >
                  {g}-Up
                </button>
              ))}
            </div>
          </div>

          <DropZone t={t} hasFiles={false} onFiles={addFiles} onPreload={preload} multiple={false} accept=".pdf" />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={progress?.message ?? (t.lang === 'tr' ? 'İşleniyor...' : 'Processing...')}
          progressPercent={progress?.percentage}
          cancelling={cancelling}
          onCancel={cancel}
          cancelLabel={t.cancel}
        />
      )}

      {phase === 'done' && (result || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={result}
          onDownload={() => { if (result?.output) triggerDownload(result.output, result.outputName || 'n-up.pdf'); }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
