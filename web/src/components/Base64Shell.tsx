import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ProgressPanel } from './ProgressPanel';
import { DoneShareButton } from './ResultPanel';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { useMinProgressReveal } from './ui/progressTiming';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Download, RefreshCw, Code, Copy, FileUp } from 'lucide-react';

type Phase = 'choose' | 'upload_pdf' | 'paste_base64' | 'result_base64' | 'done';

interface Props {
  t?: Strings;
}

export function Base64Shell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const outputId = useId();
  const inputId = useId();
  const [phase, setPhase] = useState<Phase>('choose');
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // State for PDF to Base64
  const [base64Output, setBase64Output] = useState('');
  const [fileName, setFileName] = useState('');
  
  // State for Base64 to PDF
  const [base64Input, setBase64Input] = useState('');
  const [decodedOutput, setDecodedOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const downloadedRef = useRef(false);

  const isRevealingBase64 = phase === 'result_base64';
  const isRevealingPdf = phase === 'done' && !!decodedOutput;
  const reveal = useMinProgressReveal(isRevealingBase64 || isRevealingPdf);

  useEffect(() => {
    if (isRevealingPdf && decodedOutput && !reveal.pending && !downloadedRef.current) {
      downloadedRef.current = true;
      triggerDownload(decodedOutput.blob, decodedOutput.name);
    }
  }, [isRevealingPdf, decodedOutput, reveal.pending]);

  const handlePdfUpload = useCallback(async (incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setToast({ kind: 'error', message: t.notPdf });
      return;
    }
    
    setFileName(f.name);
    
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // The result includes the Data URL prefix: "data:application/pdf;base64,..."
        // We can just strip the prefix to get the raw base64, or keep it depending on the user.
        // Let's keep the raw base64, but also offer a data URL option if needed. We'll just provide raw base64.
        const base64 = result.split(',')[1] || result;
        setBase64Output(base64);
        setPhase('result_base64');
      };
      reader.onerror = () => {
        setToast({ kind: 'error', message: isTr ? 'Dosya okunamadı.' : 'Failed to read file.' });
      };
      reader.readAsDataURL(f);
    } catch (err: any) {
      setToast({ kind: 'error', message: err.message || (isTr ? 'Dosya okunamadı.' : 'Failed to read file.') });
    }
  }, [t, isTr]);

  const convertBase64ToPdf = () => {
    if (!base64Input.trim()) {
      setToast({ kind: 'error', message: isTr ? 'Lütfen önce bir Base64 metni yapıştırın.' : 'Please paste a Base64 string first.' });
      return;
    }

    try {
      let rawBase64 = base64Input.trim();
      // Remove data URL prefix if present
      if (rawBase64.startsWith('data:application/pdf;base64,')) {
        rawBase64 = rawBase64.replace('data:application/pdf;base64,', '');
      }

      // atob parses the base64 string to a binary string
      const binaryString = window.atob(rawBase64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const blob = new Blob([bytes], { type: 'application/pdf' });
      downloadedRef.current = false;
      setDecodedOutput({ blob, name: 'decoded_document.pdf' });
      setPhase('done');
    } catch (err: any) {
      setToast({ kind: 'error', message: isTr ? 'Geçersiz Base64 metni.' : 'Invalid Base64 string.' });
    }
  };

  const copyToBase64 = () => {
    navigator.clipboard.writeText(base64Output).then(() => {
      setToast({ kind: 'success', message: isTr ? 'Panoya kopyalandı.' : 'Copied to clipboard!' });
    }).catch(() => {
      setToast({ kind: 'error', message: isTr ? 'Kopyalanamadı.' : 'Failed to copy.' });
    });
  };

  const reset = () => {
    setPhase('choose');
    setBase64Input('');
    setBase64Output('');
    setFileName('');
    setDecodedOutput(null);
    downloadedRef.current = false;
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'choose' && (
        <>
          <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setPhase('upload_pdf')}
              className="group flex cursor-pointer flex-col items-center justify-center rounded-md border border-hairline bg-canvas/40 p-6 text-center transition-colors duration-150 hover:border-seal hover:bg-buff/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                <Code aria-hidden="true" className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <h2 className="font-display text-lg font-medium text-ink">
                {isTr ? "PDF'ten Base64'e" : 'PDF to Base64'}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                {isTr ? 'Bir PDF dosyasını Base64 metnine dönüştürün' : 'Convert a PDF file into a Base64 string'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPhase('paste_base64')}
              className="group flex cursor-pointer flex-col items-center justify-center rounded-md border border-hairline bg-canvas/40 p-6 text-center transition-colors duration-150 hover:border-seal hover:bg-buff/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                <FileUp aria-hidden="true" className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <h2 className="font-display text-lg font-medium text-ink">
                {isTr ? "Base64'ten PDF'e" : 'Base64 to PDF'}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                {isTr ? 'Base64 metnini tekrar PDF dosyasına çevirin' : 'Decode a Base64 string back into a PDF file'}
              </p>
            </button>
          </div>
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'upload_pdf' && (
        <>
          <div className="shrink-0 flex items-center justify-between gap-3 border-b border-hairline pb-2">
            <span className="text-sm font-medium text-ink">
              {isTr ? 'PDF dosyası seçin' : 'Upload a PDF file'}
            </span>
            <Button variant="secondary" onClick={() => setPhase('choose')}>
              {isTr ? 'Geri' : 'Back'}
            </Button>
          </div>
          <DropZone t={t} hasFiles={false} onFiles={handlePdfUpload} accept=".pdf" multiple={false} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {(isRevealingBase64 || isRevealingPdf) && reveal.pending && (
        <ProgressPanel
          trackMount={false}
          instantTransform
          label={
            reveal.percent >= 100
              ? isTr ? 'Tamamlandı' : 'Done'
              : isRevealingBase64
                ? isTr ? 'Base64 hazırlanıyor...' : 'Preparing Base64...'
                : isTr ? 'Belge hazırlanıyor...' : 'Preparing document...'
          }
          progressPercent={reveal.percent}
        />
      )}

      {phase === 'result_base64' && !reveal.pending && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="shrink-0 flex items-center justify-between gap-3 border-b border-hairline pb-2">
            <label htmlFor={outputId} className="min-w-0 truncate text-sm font-medium text-ink">
              {isTr ? `Base64 çıktısı: ${fileName}` : `Base64 output: ${fileName}`}
            </label>
          </div>
          <textarea
            id={outputId}
            readOnly
            value={base64Output}
            className="flex-1 min-h-0 w-full resize-none break-all rounded-sm border border-hairline bg-canvas p-3 font-mono text-base sm:text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          />
          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="secondary" onClick={reset} className="w-full justify-center min-h-11 sm:w-auto">
              {isTr ? 'Baştan başla' : 'Start over'}
            </Button>
            <Button onClick={copyToBase64} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {isTr ? 'Kopyala' : 'Copy'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'paste_base64' && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <label htmlFor={inputId} className="shrink-0 text-xs font-medium text-ink-muted">
            {isTr ? 'Base64 metni' : 'Base64 string'}
          </label>
          <textarea
            id={inputId}
            value={base64Input}
            onChange={(e) => setBase64Input(e.target.value)}
            placeholder={
              isTr
                ? 'data:application/pdf;base64,JVBERi0xLjc... veya ham base64'
                : 'data:application/pdf;base64,JVBERi0xLjc... or raw base64'
            }
            className="flex-1 min-h-0 w-full resize-none rounded-sm border border-hairline bg-canvas p-3 font-mono text-base sm:text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          />
          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="secondary" onClick={() => setPhase('choose')} className="w-full justify-center min-h-11 sm:w-auto">
              {isTr ? 'Geri' : 'Back'}
            </Button>
            <Button onClick={convertBase64ToPdf} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {isTr ? 'PDF İndir' : 'Download PDF'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'done' && (!decodedOutput || !reveal.pending) && (
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <Download aria-hidden="true" className="mb-4 h-8 w-8 text-success" strokeWidth={1.75} />
          <h2 className="mb-1.5 font-display text-xl font-medium text-ink">{t.doneTitle}</h2>
          <p className="mb-5 text-sm text-ink-muted">
            {isTr ? 'PDF dosyanız cihazınıza kaydedildi.' : 'Your PDF has been saved to your device.'}
          </p>
          <div className="flex w-full flex-col-reverse gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
            <Button variant="secondary" onClick={reset} className="w-full sm:w-auto">
              <RefreshCw aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {t.convertMore}
            </Button>
            <DoneShareButton fileBlob={decodedOutput?.blob} fileName={decodedOutput?.name} isTr={isTr} />
            <Button
              variant="primary"
              disabled={!decodedOutput}
              onClick={() => decodedOutput && triggerDownload(decodedOutput.blob, decodedOutput.name)}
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
