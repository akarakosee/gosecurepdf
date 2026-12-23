import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { JobController } from '../app/JobController';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Download, RefreshCw, Copy } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import Tesseract from 'tesseract.js';

type Phase = 'upload' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function OcrShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [extractedText, setExtractedText] = useState<string>('');
  const [progressMsg, setProgressMsg] = useState<string>('');
  const [progressPct, setProgressPct] = useState<number>(0);

  const textareaId = useId();
  const isTr = (t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal';
  const isTrRef = useRef(isTr);
  isTrRef.current = isTr;

  const controllerRef = useRef<JobController | null>(null);
  const getController = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onFatal: () =>
          setToast({
            kind: 'error',
            message: isTrRef.current
              ? 'İşlem motoru durdu. Sayfayı yenileyip dosyayı tekrar deneyin.'
              : 'Processing worker stopped. Reload the page and try the file again.',
          }),
      });
    }
    return controllerRef.current;
  }, []);

  useEffect(() => {
    return () => {
      controllerRef.current?.dispose();
    };
  }, []);

  const addFile = async (files: File[]) => {
    if (!files.length) return;
    const f = files[0];
    if (!f) return;
    
    // We allow images and PDFs
    if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) {
      const rej = await validatePdfFile(f);
      if (rej) {
        setToast({ kind: 'error', message: rej === 'empty-file' ? t.emptyFile : t.notPdf });
        return;
      }
    } else if (!f.type.startsWith('image/')) {
      setToast({
        kind: 'error',
        message: isTr ? 'Yalnızca PDF ve resim dosyaları desteklenir (JPG, PNG).' : 'Only PDF and image files are supported (JPG, PNG).',
      });
      return;
    }

    setFile(f);
    processFile(f);
  };

  const processFile = async (f: File) => {
    setPhase('processing');
    setExtractedText('');
    setProgressMsg(isTr ? 'OCR motoru yükleniyor...' : 'Loading OCR engine...');
    setProgressPct(0);

    try {
      let fullText = '';
      
      const logger = (m: any) => {
        if (m.status === 'recognizing text') {
          const pct = Math.round(m.progress * 100);
          setProgressPct(pct);
          setProgressMsg(isTr ? `Metin tanınıyor... ${pct}%` : `Recognizing text... ${pct}%`);
        } else if (m.status === 'loading tesseract core') {
          setProgressMsg(isTr ? 'OCR çekirdeği yükleniyor (ilk kullanımda)...' : 'Loading OCR core (one-time)...');
        } else if (m.status === 'loading language traineddata') {
          const pct = Math.round(m.progress * 100);
          setProgressMsg(
            isTr
              ? `Dil modeli indiriliyor (ilk kullanımda)... ${pct}%`
              : `Downloading language model (one-time)... ${pct}%`,
          );
        } else if (m.status) {
          setProgressMsg(isTr ? 'Hazırlanıyor...' : String(m.status));
        }
      };

      if (f.type.startsWith('image/')) {
        // Direct image OCR
        const result = await Tesseract.recognize(f, 'eng+tur', { logger });
        fullText = result.data.text;
      } else {
        // PDF OCR - process page by page
        setProgressMsg(isTr ? 'PDF sayfaları okunuyor...' : 'Reading PDF pages...');
        const { PDFDocument } = await import('pdf-lib');
        const arrayBuffer = await f.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const totalPages = pdfDoc.getPageCount();

        const ctrl = getController();
        
        for (let i = 1; i <= totalPages; i++) {
          setProgressMsg(isTr ? `Sayfa ${i} / ${totalPages} görselleştiriliyor...` : `Rasterizing page ${i} of ${totalPages}...`);
          // 200 DPI gives decent OCR accuracy without being too slow
          const blob = await ctrl.previewPage(f, i, 200);
          
          setProgressMsg(isTr ? `Sayfa ${i} / ${totalPages} üzerinde OCR çalışıyor...` : `Running OCR on page ${i} of ${totalPages}...`);
          const result = await Tesseract.recognize(blob, 'eng+tur', { logger });
          
          fullText += `--- ${isTr ? 'Sayfa' : 'Page'} ${i} ---\n\n`;
          fullText += result.data.text + '\n\n';
        }
      }

      setExtractedText(fullText.trim());
      setPhase('done');
    } catch (err: any) {
      console.error(err);
      setToast({
        kind: 'error',
        message:
          err?.message ||
          (isTr
            ? 'Metin çıkarılamadı. Dosyanın bozuk olmadığını kontrol edip tekrar deneyin.'
            : 'Could not extract text. Check that the file is readable and try again.'),
      });
      setErrorMsg(null);
      setPhase('upload');
    }
  };

  const output = useMemo(() => {
    if (!extractedText || !file) return null;
    return {
      blob: new Blob([extractedText], { type: 'text/plain;charset=utf-8' }),
      name: file.name.replace(/\.[^/.]+$/, '') + '-ocr.txt',
    };
  }, [extractedText, file]);

  const handleDownload = () => {
    if (!output) return;
    triggerDownload(output.blob, output.name);
  };

  const handleCopy = () => {
    if (!extractedText) return;
    navigator.clipboard
      .writeText(extractedText)
      .then(() => {
        setToast({ kind: 'info', message: isTr ? 'Panoya kopyalandı.' : 'Copied to clipboard.' });
      })
      .catch(() => {
        setToast({ kind: 'error', message: isTr ? 'Panoya kopyalanamadı.' : 'Could not copy to clipboard.' });
      });
  };

  const reset = () => {
    setFile(null);
    setExtractedText('');
    setErrorMsg(null);
    setPhase('upload');
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone hasFiles={false} onFiles={addFile} multiple={false} accept=".pdf,.png,.jpg,.jpeg" t={t} />
          <p className="shrink-0 text-center text-xs text-ink-muted">
            {isTr ? 'PDF veya resim dosyalarını destekler (JPG, PNG)' : 'Supports PDF or image files (JPG, PNG)'}
          </p>
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={progressMsg || (isTr ? 'Metin taranıyor...' : 'Extracting text...')}
          progressPercent={progressPct}
        />
      )}

      {phase === 'done' && (
        errorMsg ? (
          <ResultPanel
            errorMsg={errorMsg}
            t={t}
            result={null}
            skipped={[]}
            crossLink={null}
            onDownload={handleDownload}
            onConvertMore={reset}
          />
        ) : (
          <>
            <div className="shrink-0 flex items-center justify-between gap-2 border-b border-hairline pb-2">
              <label htmlFor={textareaId} className="text-xs font-medium text-ink">
                {isTr ? 'OCR sonuçları' : 'OCR results'}
              </label>
              <Button variant="ghost" className="h-8 px-2.5 text-xs font-medium" onClick={handleCopy}>
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                {isTr ? 'Kopyala' : 'Copy text'}
              </Button>
            </div>
            <textarea
              id={textareaId}
              className="w-full flex-1 min-h-0 resize-none rounded-sm border border-hairline bg-canvas/40 p-3 text-base sm:text-sm font-mono text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder={isTr ? 'Metin bulunamadı.' : 'No text found.'}
            />
            <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
              <Button variant="secondary" onClick={reset} className="w-full justify-center sm:w-auto">
                <RefreshCw aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {t.convertMore}
              </Button>
              <Button variant="primary" onClick={handleDownload} disabled={!output} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
                <Download aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {t.download}
              </Button>
            </div>
          </>
        )
      )}
    </ToolStage>
  );
}
