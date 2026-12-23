import { useEffect, useId, useRef, useState } from 'react';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Download, RefreshCw, PenTool } from 'lucide-react';
import { PDFDocument, rgb } from 'pdf-lib';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ProgressPanel } from './ProgressPanel';
import { DoneShareButton } from './ResultPanel';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { useMinProgressReveal } from './ui/progressTiming';
import { triggerDownload } from '../app/download';
import { toArrayBuffer } from '../core/bytes';

interface Props {
  t?: Strings;
}

export function AnnotateShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const textId = useId();
  const pageId = useId();
  const xId = useId();
  const yId = useId();
  const [phase, setPhase] = useState<'upload' | 'annotate' | 'done'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const downloadedRef = useRef(false);
  const reveal = useMinProgressReveal(phase === 'done' && !!output);

  useEffect(() => {
    if (phase === 'done' && output && !reveal.pending && !downloadedRef.current) {
      downloadedRef.current = true;
      triggerDownload(output.blob, output.name);
      setToast({ kind: 'success', message: isTr ? 'PDF metin eklenerek kaydedildi.' : 'PDF annotated successfully!' });
    }
  }, [phase, output, reveal.pending, isTr]);
  
  const [text, setText] = useState('');
  const [pageNumber, setPageNumber] = useState(1);
  const [xPos, setXPos] = useState(50);
  const [yPos, setYPos] = useState(700);

  const handleFile = async (files: File[]) => {
    if (!files.length) return;
    const f = files[0];
    setFile(f);
    
    try {
      const arrayBuffer = await f.arrayBuffer();
      setPdfBytes(new Uint8Array(arrayBuffer));
      setPhase('annotate');
    } catch (e) {
      console.error(e);
      setToast({ kind: 'error', message: isTr ? 'PDF yüklenemedi.' : 'Failed to load PDF.' });
    }
  };

  const handleAnnotate = async () => {
    if (!pdfBytes || !file || !text) {
      setToast({ kind: 'error', message: isTr ? 'Lütfen eklenecek metni girin.' : 'Please enter text to annotate.' });
      return;
    }

    try {
      const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();
      
      const targetPageIdx = pageNumber - 1;
      if (targetPageIdx < 0 || targetPageIdx >= pages.length) {
        setToast({
          kind: 'error',
          message: isTr
            ? `Geçersiz sayfa numarası. Belge ${pages.length} sayfa içeriyor.`
            : `Invalid page number. Document has ${pages.length} pages.`,
        });
        return;
      }
      
      const page = pages[targetPageIdx];
      page.drawText(text, {
        x: xPos,
        y: yPos,
        size: 24,
        color: rgb(1, 0, 0), // Red text for visibility
      });

      const modifiedPdfBytes = await pdfDoc.save();
      
      const blob = new Blob([toArrayBuffer(modifiedPdfBytes)], { type: 'application/pdf' });
      const outName = file.name.replace(/\.[^/.]+$/, "") + '_annotated.pdf';
      downloadedRef.current = false;
      setOutput({ blob, name: outName });
      setPhase('done');
    } catch (e) {
      console.error(e);
      setToast({ kind: 'error', message: isTr ? 'PDF üzerine metin eklenemedi.' : 'Failed to annotate PDF.' });
    }
  };

  const reset = () => {
    setErrorMsg(null);
    downloadedRef.current = false;
    setOutput(null);
    setPhase('upload');
    setFile(null);
    setPdfBytes(null);
    setText('');
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={handleFile} accept=".pdf" multiple={false} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'annotate' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="shrink-0 flex items-center gap-3 border-b border-hairline pb-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
              <PenTool aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h3 className="line-clamp-1 text-sm font-medium text-ink">{file.name}</h3>
              <p className="text-xs text-ink-muted">
                {isTr ? 'Metin ekle' : 'Add text'}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
            <div>
              <label htmlFor={textId} className="mb-1 block text-xs font-medium text-ink-muted">
                {isTr ? 'Eklenecek metin' : 'Text to add'}
              </label>
              <input
                id={textId}
                type="text"
                value={text}
                onChange={e => setText(e.target.value)}
                className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                placeholder={isTr ? 'ör. ONAYLANDI' : 'e.g. APPROVED'}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor={pageId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'Sayfa numarası' : 'Page number'}
                </label>
                <input
                  id={pageId}
                  type="number"
                  min="1"
                  value={pageNumber}
                  onChange={e => setPageNumber(parseInt(e.target.value) || 1)}
                  className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                />
              </div>
              <div>
                <label htmlFor={xId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'X konumu' : 'X position'}
                </label>
                <input
                  id={xId}
                  type="number"
                  value={xPos}
                  onChange={e => setXPos(parseInt(e.target.value) || 0)}
                  className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                />
              </div>
              <div>
                <label htmlFor={yId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'Y konumu' : 'Y position'}
                </label>
                <input
                  id={yId}
                  type="number"
                  value={yPos}
                  onChange={e => setYPos(parseInt(e.target.value) || 0)}
                  className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                />
              </div>
            </div>
            <p className="text-xs text-ink-muted">
              {isTr
                ? 'Not: PDF koordinatları sol alt köşeden başlar.'
                : 'Note: PDF coordinates start from the bottom-left corner.'}
            </p>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={reset}
              className="w-full justify-center min-h-11 sm:w-auto sm:min-h-10 rounded-sm px-4 text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-buff/30 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={handleAnnotate}
              className="inline-flex w-full justify-center min-h-12 sm:w-auto sm:min-h-11 items-center gap-2 rounded-sm bg-seal px-4 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {isTr ? 'Metni Ekle ve İndir' : 'Add Text and Download'}
            </button>
          </div>
        </div>
      )}

      {phase === 'done' && output && reveal.pending && (
        <ProgressPanel
          trackMount={false}
          instantTransform
          label={reveal.percent >= 100 ? (isTr ? 'Tamamlandı' : 'Done') : (isTr ? 'Belge hazırlanıyor...' : 'Preparing document...')}
          progressPercent={reveal.percent}
        />
      )}

      {phase === 'done' && (!output || !reveal.pending) && (
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <Download aria-hidden="true" className="mb-4 h-8 w-8 text-success" strokeWidth={1.75} />
          <h2 className="mb-1.5 font-display text-xl font-medium text-ink">{t.doneTitle}</h2>
          <p className="mb-5 text-sm text-ink-muted">
            {isTr ? 'Metin eklenen PDF indirildi.' : 'Your PDF with the added text has been downloaded.'}
          </p>
          <div className="flex w-full flex-col-reverse gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
            <Button variant="secondary" onClick={reset} className="w-full sm:w-auto">
              <RefreshCw aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {t.convertMore}
            </Button>
            <DoneShareButton fileBlob={output?.blob} fileName={output?.name} isTr={isTr} />
            <Button
              variant="primary"
              disabled={!output}
              onClick={() => output && triggerDownload(output.blob, output.name)}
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
