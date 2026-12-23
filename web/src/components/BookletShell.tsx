import { useCallback, useEffect, useRef, useState } from 'react';
import { buildBooklet } from '../engine/booklet';
import { JobController } from '../app/JobController';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { BookOpen, Check, Download, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function BookletShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const isTr = t.lang === 'tr';

  const controllerRef = useRef<JobController | null>(null);
  const getController = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onInspect: (_, count) => {
          setTotalPages(count);
          setPhase('options');
        },
        onFileError: (_, reason) => {
          setToast({ kind: 'error', message: reason === 'encrypted' ? t.encryptedFile : t.corruptFile });
          setPhase('upload');
        },
        onFatal: () => {
          setToast({ kind: 'error', message: t.toolUnavailable });
          setPhase('upload');
        },
      });
    }
    return controllerRef.current;
  }, [t]);

  useEffect(() => {
    return () => controllerRef.current?.dispose();
  }, []);

  const addFile = async (files: File[]) => {
    if (files.length === 0) return;
    const f = files[0];
    const v = await validatePdfFile(f);
    if (v) {
      setToast({ kind: 'error', message: v === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    setFile(f);
    setPhase('processing');
    try {
      await getController().inspect('preview', f);
    } catch {
      setToast({ kind: 'error', message: t.corruptFile });
      setPhase('upload');
    }
  };

  const processPdf = async () => {
    if (!file) return;
    setIsProcessing(true);
    setPhase('processing');

    try {
      const pdfBytes = await buildBooklet(await file.arrayBuffer());
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const newName = file.name.replace(/\.pdf$/i, '') + '-booklet.pdf';
      setOutput({ blob, name: newName });
      setPhase('done');
    } catch (err) {
      console.error(err);
      setToast({ kind: 'error', message: isTr ? 'Kitapçık oluşturulamadı.' : 'Failed to create booklet.' });
      setPhase('options');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (output) triggerDownload(output.blob, output.name);
  };

  const reset = () => {
    setFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone hasFiles={false} onFiles={addFile} multiple={false} accept=".pdf" t={t} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="flex flex-1 min-h-0 flex-col items-center justify-center gap-4 overflow-y-auto p-4 text-center">
            <BookOpen aria-hidden="true" className="h-8 w-8 text-seal" strokeWidth={1.75} />

            <div className="max-w-md space-y-2">
              <h3 className="font-display text-xl font-medium text-ink">
                {isTr ? 'PDF kitapçık düzeni' : 'PDF booklet layout'}
              </h3>
              <p className="text-sm text-ink-muted">
                {file.name} ({totalPages} {isTr ? 'sayfa' : 'pages'})
              </p>
              <p className="text-sm text-ink-muted">
                {isTr
                  ? `Kitapçık için ${Math.ceil(totalPages / 4)} yaprak gerekir. Kısa kenardan çift taraflı yazdırıp ortadan katlayın.`
                  : `Use ${Math.ceil(totalPages / 4)} sheet(s). Print double-sided, flip on the short edge and fold in half.`}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="secondary" onClick={reset} className="w-full justify-center min-h-11 sm:w-auto">
              {t.cancel}
            </Button>
            <Button variant="primary" onClick={processPdf} disabled={isProcessing} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {isTr ? 'Kitapçık oluştur' : 'Create booklet'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.lang === 'tr' ? 'Kitapçık düzeni oluşturuluyor...' : 'Creating Booklet...'} />
      )}

      {phase === 'done' && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={{
            totalPages: Math.ceil(totalPages / 4) * 2,
            succeeded: Math.ceil(totalPages / 4) * 2,
            failed: [],
            durationMs: 0,
            output: output?.blob,
            outputName: output?.name,
            cancelled: false
          }}
          skipped={[]}
          crossLink={null}
          onDownload={handleDownload}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
