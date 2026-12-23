import { useEffect, useRef, useState } from 'react';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { JobController } from '../app/JobController';
import { validatePdfFile } from '../app/validators';
import { ProgressPanel } from './ProgressPanel';
import { DoneShareButton } from './ResultPanel';
import { useMinProgressReveal } from './ui/progressTiming';
import { Download, RefreshCw, Moon } from 'lucide-react';

type Phase = 'upload' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function InvertShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const [phase, setPhase] = useState<Phase>('upload');
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const downloadedRef = useRef(false);
  const reveal = useMinProgressReveal(phase === 'done' && !!output);

  useEffect(() => {
    if (phase === 'done' && output && !reveal.pending && !downloadedRef.current) {
      downloadedRef.current = true;
      triggerDownload(output.blob, output.name);
    }
  }, [phase, output, reveal.pending]);

  const controller = useRef<JobController | null>(null);
  useEffect(() => () => controller.current?.dispose(), []);

  const invertColors = async ([file]: File[]) => {
    if (!file) return;
    const rejection = await validatePdfFile(file);
    if (rejection) {
      setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    const fail = () => {
      setToast({ kind: 'error', message: t.corruptFile });
      setPhase('upload');
    };
    controller.current ??= new JobController({
      onProgress: ({ page, totalPages }) => setProgress(Math.round(page / totalPages * 100)),
      onFatal: fail,
      onDone: result => {
        if (!result.output || !result.outputName || result.cancelled) return fail();
        setOutput({ blob: result.output, name: result.outputName });
        setPhase('done');
      },
    });
    downloadedRef.current = false;
    setPhase('processing');
    setProgress(0);
    await controller.current.runRasterPdf(file, { kind: 'invert' }).catch(fail);
  };

  const reset = () => {
    downloadedRef.current = false;
    setPhase('upload');
    setOutput(null);
    setProgress(0);
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={invertColors} accept=".pdf" multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={t.lang === 'tr' ? 'Renkler tersine çevriliyor...' : 'Inverting colors...'}
          progressPercent={progress}
        />
      )}

      {phase === 'done' && output && reveal.pending && (
        <ProgressPanel
          trackMount={false}
          instantTransform
          label={reveal.percent >= 100 ? (isTr ? 'Tamamlandı' : 'Done') : (isTr ? 'Belge hazırlanıyor...' : 'Preparing document...')}
          progressPercent={reveal.percent}
        />
      )}

      {phase === 'done' && output && !reveal.pending && (
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <Moon aria-hidden="true" className="mx-auto mb-5 h-8 w-8 text-seal" strokeWidth={1.75} />
          <h2 className="mb-2 font-display text-xl font-medium text-ink">{t.doneTitle}</h2>
          <p className="mb-6 text-sm text-ink-muted">
            {t.lang === 'tr' ? 'Renkleri ters çevrilmiş PDF hazır.' : 'Your PDF with inverted colors is ready.'}
          </p>
          
          <div className="flex w-full flex-col-reverse gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
            <Button variant="secondary" onClick={reset} className="w-full sm:w-auto">
              <RefreshCw aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {t.convertMore}
            </Button>
            <DoneShareButton fileBlob={output.blob} fileName={output.name} isTr={t.lang === 'tr'} />
            <Button
              variant="primary"
              onClick={() => triggerDownload(output.blob, output.name)}
              className="w-full min-h-12 text-[15px] sm:w-auto sm:min-h-11 sm:text-sm"
            >
              <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {t.download}
            </Button>
          </div>
        </div>
      )}
    </ToolStage>
  );
}
