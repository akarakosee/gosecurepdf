import { useCallback, useRef, useState } from 'react';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import type { ExportResult, ProgressData } from '../core/types';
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

export function GrayscaleShell({ t = en, desktopAppUrl }: Props) {
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
  }, [controller]);

  const addFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;
      const file = files[0];
      setPhase('processing');
      controller().runGrayscale(file);
    },
    [controller]
  );

  const preload = useCallback(() => controller().preload(), [controller]);

  if (!wasmOk) {
    return (
      <ToolStage>
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <p className="text-sm text-ink">{t.noWasm}</p>
          {desktopAppUrl && (
            <p className="mt-2 text-xs">
              <a
                href={desktopAppUrl}
                className="rounded-xs text-seal underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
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
        <div role="alert" className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <p className="text-sm text-ink">{t.toolUnavailable}</p>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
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
          <DropZone t={t} hasFiles={false} onFiles={addFiles} onPreload={preload} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={t.converting || 'Converting to grayscale...'}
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
            if (result?.output) triggerDownload(result.output, result.outputName || 'grayscale.pdf');
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
