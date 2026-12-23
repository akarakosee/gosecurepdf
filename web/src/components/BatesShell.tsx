import { useCallback, useId, useRef, useState } from 'react';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import type { ExportResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { ProgressPanel } from './ProgressPanel';
import { ResultPanel } from './ResultPanel';

type Phase = 'upload' | 'processing' | 'done';

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function BatesShell({ t = en, desktopAppUrl }: Props) {
  const isTr = t.lang === 'tr';
  const prefixId = useId();
  const suffixId = useId();
  const startId = useId();
  const paddingId = useId();
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<{ message: string; percentage: number } | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Configuration for Bates numbering
  const [prefix, setPrefix] = useState('Exhibit ');
  const [suffix, setSuffix] = useState('');
  const [startNumber, setStartNumber] = useState(1);
  const [padding, setPadding] = useState(6);

  const controllerRef = useRef<JobController | null>(null);
  const controller = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onUnavailable: () => setUnavailable(true),
        onBatesProgress: (processed, total) => {
          setProgress({
            message: isTr
              ? `${total} sayfadan ${processed}. sayfa numaralandırılıyor...`
              : `Stamping page ${processed} of ${total}...`,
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
            message:
              message ||
              t.corruptFile ||
              (isTr
                ? 'Bates numaralandırma başarısız oldu. Dosyanın bozuk veya şifreli olmadığını kontrol edip yeniden deneyin.'
                : 'Bates numbering failed. Check that the PDF is not damaged or encrypted and try again.'),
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
      controller().runBates(file, prefix, suffix, startNumber, padding);
    },
    [controller, prefix, suffix, startNumber, padding]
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
          <div className="shrink-0 grid grid-cols-1 gap-2.5 border-b border-hairline pb-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor={prefixId} className="mb-1 block text-xs font-medium text-ink-muted">
                {isTr ? 'Ön ek' : 'Prefix'}
              </label>
              <input
                id={prefixId}
                type="text"
                value={prefix}
                onChange={e => setPrefix(e.target.value)}
                className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                placeholder={isTr ? 'Ek ' : 'Exhibit '}
              />
            </div>
            <div>
              <label htmlFor={suffixId} className="mb-1 block text-xs font-medium text-ink-muted">
                {isTr ? 'Son ek' : 'Suffix'}
              </label>
              <input
                id={suffixId}
                type="text"
                value={suffix}
                onChange={e => setSuffix(e.target.value)}
                className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                placeholder={isTr ? 'ör. -GİZLİ' : 'e.g. -CONF'}
              />
            </div>
            <div>
              <label htmlFor={startId} className="mb-1 block text-xs font-medium text-ink-muted">
                {isTr ? 'Başlangıç' : 'Start'}
              </label>
              <input
                id={startId}
                type="number"
                value={startNumber}
                onChange={e => setStartNumber(parseInt(e.target.value) || 1)}
                min={1}
                className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              />
            </div>
            <div>
              <label htmlFor={paddingId} className="mb-1 block text-xs font-medium text-ink-muted">
                {isTr ? 'Basamak' : 'Padding'}
              </label>
              <input
                id={paddingId}
                type="number"
                value={padding}
                onChange={e => setPadding(parseInt(e.target.value) || 0)}
                min={1}
                max={10}
                className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-2.5 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              />
            </div>
          </div>
          <DropZone t={t} hasFiles={false} onFiles={addFiles} onPreload={preload} multiple={false} accept=".pdf" />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={progress?.message ?? (isTr ? 'İşleniyor...' : 'Processing...')}
          progressPercent={progress?.percentage}
          cancelling={cancelling}
          onCancel={cancel}
          cancelLabel={t.cancel}
          cancellingLabel={t.cancelling}
        />
      )}

      {phase === 'done' && (result || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={result}
          onDownload={() => {
            if (result?.output && result?.outputName) {
              triggerDownload(result.output, result.outputName);
            }
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
