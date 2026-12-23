import { useCallback, useState } from 'react';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { FileText, Check, Download, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { MuPdfEngine } from '../engine/MuPdfEngine';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function ExtractShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);

  const addFile = useCallback((incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setToast({ kind: 'error', message: t.notPdf });
      return;
    }
    setFile(f);
    setPhase('options');
  }, [t]);

  const extractText = async () => {
    if (!file) return;
    setIsProcessing(true);
    setPhase('processing');

    try {
      // Yield to React to paint the processing state
      await new Promise((r) => setTimeout(r, 50));

      const arrayBuffer = await file.arrayBuffer();
      
      const engine = new MuPdfEngine();
      await engine.init();
      
      const doc = await engine.open(arrayBuffer);
      try {
        const textPages = await engine.extractText(doc);
        const combinedText = textPages.join('\n\n--- Page Break ---\n\n');
        
        const blob = new Blob([combinedText], { type: 'text/plain;charset=utf-8' });
        const newName = file.name.replace(/\.pdf$/i, '') + '-extracted.txt';
        
        setOutput({ blob, name: newName });
        setPhase('done');
      } finally {
        engine.close(doc);
      }
    } catch (err: any) {
      console.error(err);
      if (err?.name === 'EncryptedError' || err?.message?.includes('password') || err?.message?.includes('encrypt')) {
        setToast({ kind: 'error', message: t.lang === 'tr' ? 'Bu belge şifreli. Önce kilidini açmalısınız.' : 'This document is encrypted. Please unlock it first.' });
      } else {
        setToast({ kind: 'error', message: t.corruptFile || 'Failed to extract text.' });
      }
      setPhase('options');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = useCallback(() => {
    setFile(null);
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

      {phase === 'options' && file && (
        <div className="phase-enter flex flex-1 min-h-0 flex-col gap-3">
          <div className="flex flex-1 min-h-0 flex-col gap-4 overflow-y-auto p-1">
            <div className="flex min-w-0 items-center gap-3 rounded-md border border-hairline bg-buff/20 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                <FileText aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <div className="overflow-x-auto whitespace-nowrap scrollbar-thin pr-2 text-sm font-medium text-ink" title={file.name}>{file.name}</div>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            </div>

            <p className="text-sm text-ink-muted">
              {t.lang === 'tr'
                ? 'Bu belge tarayıcınızda taranacak ve içindeki tüm metinler kopyalanıp size bir TXT dosyası olarak verilecektir.'
                : 'This document will be scanned in your browser and all text will be extracted into a TXT file for you.'}
            </p>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="secondary" onClick={reset} className="w-full justify-center min-h-11 sm:w-auto">
              {t.cancel}
            </Button>
            <Button onClick={extractText} disabled={isProcessing} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {t.lang === 'tr' ? 'Metni Çıkar' : 'Extract Text'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || 'Processing...'} />
      )}

      {phase === 'done' && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={{
            totalPages: 1,
            succeeded: 1,
            failed: [],
            durationMs: 0,
            output: output?.blob,
            outputName: output?.name,
            cancelled: false
          }}
          skipped={[]}
          crossLink={null}
          onDownload={() => { if (output) triggerDownload(output.blob, output.name); }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
