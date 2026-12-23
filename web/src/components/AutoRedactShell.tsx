import { useCallback, useEffect, useState, useRef } from 'react';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';
import type { ExportResult } from '../core/types';
import { FileUp, FileText, Sun } from 'lucide-react';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function AutoRedactShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<ExportResult | null>(null);
  const controller = useRef<JobController | null>(null);

  const fail = useCallback(() => {
    setToast({ kind: 'error', message: t.lang === 'tr'
      ? 'Karartma tamamlanamadı. Çıktı oluşturulmadı.'
      : 'Redaction failed. No output was created.' });
    setPhase('upload');
  }, [t]);

  useEffect(() => {
    controller.current = new JobController({
      onFatal: fail,
      onAutoRedactDone: result => {
        if (result.cancelled || result.failed.length) return fail();
        if (result.succeeded && result.output) {
          setOutput(result);
        } else {
          setErrorMsg(t.lang === 'tr'
            ? 'Metinde eşleşme bulunamadı. Görseller ve taramalar için alanları elle karartın.'
            : 'No text matched. Manually redact areas in images or scans.');
        }
        setPhase('done');
      },
    });
    return () => controller.current?.dispose();
  }, [t, fail]);

  const addFile = useCallback(async (incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    const rejection = await validatePdfFile(f);
    if (rejection) {
      setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    setPhase('processing');
    await controller.current?.runAutoRedact(f).catch(fail);
  }, [t, fail]);

  const reset = useCallback(() => {
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
  }, []);

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.lang === 'tr' ? 'Eşleşen metinler kalıcı olarak karartılıyor...' : 'Redacting matching text...'} />
      )}

      {phase === 'done' && (output || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={output}
          skipped={[]}
          crossLink={null}
          onDownload={() => output?.output && triggerDownload(output.output, output.outputName!)}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
