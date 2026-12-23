import { useEffect, useId, useRef, useState } from 'react';
import { Button } from './ui/Button';
import { ProgressPanel } from './ProgressPanel';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { useMinProgressReveal } from './ui/progressTiming';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Download, Code } from 'lucide-react';

interface Props {
  t?: Strings;
}

const DEFAULT_HTML = (isTr: boolean) => `<div>
  <h2 style="color: #B03B0E; font-family: sans-serif;">${isTr ? 'Toplantı notları' : 'Meeting notes'}</h2>
  <p style="font-size: 16px; color: #565048; font-family: serif;">
    ${isTr ? 'Toplantıdan önce gündemi ekibinizle paylaşın.' : 'Share the agenda with your team before the meeting.'}
  </p>
  <div style="padding: 20px; background: #F6F1E5; border-radius: 8px; margin-top: 20px;">
    <strong>${isTr ? 'Gündem' : 'Agenda'}</strong>
    <ul>
      <li>${isTr ? 'Geçen haftanın kararları' : 'Decisions from last week'}</li>
      <li>${isTr ? 'Açık sorular' : 'Open questions'}</li>
      <li>${isTr ? 'Sonraki adımlar' : 'Next steps'}</li>
    </ul>
  </div>
</div>`;

export function HtmlShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const editorId = useId();
  const [htmlCode, setHtmlCode] = useState(DEFAULT_HTML(isTr));
  const [isProcessing, setIsProcessing] = useState(false);
  const [revealDone, setRevealDone] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const reveal = useMinProgressReveal(revealDone);

  useEffect(() => {
    if (revealDone && !reveal.pending) {
      setRevealDone(false);
      setToast({ kind: 'success', message: isTr ? 'PDF indirildi.' : 'PDF downloaded.' });
    }
  }, [revealDone, reveal.pending, isTr]);
  
  const previewRef = useRef<HTMLDivElement>(null);

  const generatePdf = async () => {
    if (!previewRef.current) return;
    
    setIsProcessing(true);
    setRevealDone(false);
    try {
      // Yield to allow UI update
      await new Promise(r => setTimeout(r, 50));
      
      const opt = {
        margin:       10,
        filename:     'html_document.pdf',
        image:        { type: 'jpeg' as const, quality: 0.98 },
        html2canvas:  {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          onclone: (clonedDoc: Document) => {
            // Strip Tailwind v4 stylesheets (oklch/color-mix crash legacy html2canvas)
            clonedDoc.querySelectorAll('style, link[rel="stylesheet"]').forEach((el) => el.remove());
            const style = clonedDoc.createElement('style');
            style.textContent = `
              body { margin: 0; background: #ffffff; color: #171718; font-family: Arial, Helvetica, sans-serif; }
              * { box-sizing: border-box; }
            `;
            clonedDoc.head.appendChild(style);
          },
        },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
      };

      const html2pdf = (await import('html2pdf.js')).default;
      await html2pdf().set(opt).from(previewRef.current).save();
      setRevealDone(true);
    } catch (err: any) {
      console.error(err);
      setRevealDone(false);
      setToast({ kind: 'error', message: isTr ? 'PDF oluşturulamadı.' : 'Failed to generate PDF.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setHtmlCode(DEFAULT_HTML(isTr));
  };

  return (
    <ToolStage className="relative" toast={toast} onClearToast={() => setToast(null)}>
      <div className="flex flex-1 min-h-0 flex-col gap-3 lg:flex-row overflow-visible lg:overflow-hidden">
        <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-sm border border-hairline bg-canvas/30">
          <div className="shrink-0 flex items-center justify-between border-b border-hairline bg-buff/30 px-3 py-1.5">
            <label htmlFor={editorId} className="flex items-center gap-1.5 text-xs font-medium text-ink">
              <Code aria-hidden="true" className="h-3.5 w-3.5 text-seal" strokeWidth={1.75} />
              {isTr ? 'HTML kodu' : 'HTML code'}
            </label>
          </div>
          <textarea
            id={editorId}
            className="w-full flex-1 min-h-[220px] lg:min-h-0 resize-none bg-transparent p-3 font-mono text-base sm:text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-seal"
            value={htmlCode}
            onChange={(e) => setHtmlCode(e.target.value)}
            placeholder={isTr ? 'HTML kodunu buraya yapıştırın...' : 'Paste raw HTML here...'}
          />
        </div>

        <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden rounded-sm border border-hairline bg-canvas/30">
          <div className="shrink-0 flex items-center justify-between border-b border-hairline bg-buff/30 px-3 py-1.5">
            <h2 className="text-xs font-medium text-ink">
              {isTr ? 'Canlı önizleme' : 'Live preview'}
            </h2>
          </div>

          <div className="flex-1 min-h-[220px] max-h-[420px] lg:min-h-0 lg:max-h-none overflow-auto bg-canvas p-3">
            <div
              ref={previewRef}
              className="mx-auto min-h-[220px] lg:min-h-[297mm] border border-hairline bg-[#FFFFFF] p-4 text-[#171718]"
              style={{ width: '210mm', maxWidth: '100%' }}
              dangerouslySetInnerHTML={{ __html: htmlCode }}
            />
          </div>
        </div>
      </div>

      <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" onClick={reset} className="w-full sm:w-auto">
          {isTr ? 'Sıfırla' : 'Reset'}
        </Button>
        <Button onClick={generatePdf} disabled={isProcessing || revealDone} className="w-full min-h-12 sm:w-auto sm:min-h-11">
          <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          {isProcessing
            ? isTr
              ? 'Oluşturuluyor...'
              : 'Generating...'
            : isTr
              ? 'PDF İndir'
              : 'Download PDF'}
        </Button>
      </div>
      {(isProcessing || (revealDone && reveal.pending)) && (
        <div className="absolute inset-0 z-10 flex flex-col bg-surface p-2 sm:p-3">
          {isProcessing ? (
            <ProgressPanel label={isTr ? 'PDF oluşturuluyor...' : 'Generating PDF...'} />
          ) : (
            <ProgressPanel
              trackMount={false}
              instantTransform
              label={reveal.percent >= 100 ? (isTr ? 'Tamamlandı' : 'Done') : (isTr ? 'Belge hazırlanıyor...' : 'Preparing document...')}
              progressPercent={reveal.percent}
            />
          )}
        </div>
      )}
    </ToolStage>
  );
}
