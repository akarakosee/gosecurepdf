import { useEffect, useId, useState, useRef } from 'react';
import { Button } from './ui/Button';
import { ProgressPanel } from './ProgressPanel';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { useMinProgressReveal } from './ui/progressTiming';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Download, RefreshCw, FileCode } from 'lucide-react';
import { marked } from 'marked';

interface Props {
  t?: Strings;
}

const DEFAULT_MARKDOWN = {
  en: `## Project notes
Use the preview to check the headings and list before saving the PDF.

### Tasks
1. Check the **document title**.
2. Confirm the date with the team.
3. Save a copy for the meeting.

### Schedule
| Task | Day |
|------|-----|
| Review | Tuesday |
| Meeting | Thursday |

> Check page breaks in the saved PDF.
`,
  tr: `## Proje notları
PDF'i kaydetmeden önce başlıkları ve listeyi önizlemede inceleyin.

### Yapılacaklar
1. **Belge başlığını** kontrol edin.
2. Tarihi ekiple görüşün.
3. Toplantı için bir kopya kaydedin.

### Takvim
| Görev | Gün |
|-------|-----|
| İnceleme | Salı |
| Toplantı | Perşembe |

> Sayfa sonlarını kaydettiğiniz PDF'te kontrol edin.
`,
};

export function MarkdownShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const editorId = useId();
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN[isTr ? 'tr' : 'en']);
  const [isProcessing, setIsProcessing] = useState(false);
  const [revealDone, setRevealDone] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const reveal = useMinProgressReveal(revealDone);

  useEffect(() => {
    if (revealDone && !reveal.pending) {
      setRevealDone(false);
      setToast({ kind: 'success', message: isTr ? 'PDF indirildi.' : 'PDF downloaded successfully!' });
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
        filename:     'markdown_document.pdf',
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
              body { margin: 0; background: #ffffff; color: #171718; font-family: Arial, Helvetica, sans-serif; font-size: 14px; line-height: 1.6; }
              * { box-sizing: border-box; color: #171718; border-color: #ddd4c2; }
              h1 { font-size: 24px; font-weight: 700; margin: 0 0 12px; }
              h2 { font-size: 19px; font-weight: 700; margin: 20px 0 8px; }
              h3 { font-size: 16px; font-weight: 700; margin: 16px 0 6px; }
              p { margin: 0 0 10px; }
              ul, ol { margin: 0 0 10px; padding-left: 22px; }
              li { margin: 3px 0; }
              table { width: 100%; border-collapse: collapse; margin: 12px 0; }
              th, td { border: 1px solid #ddd4c2; padding: 6px 10px; text-align: left; }
              th { background: #f6f1e5; font-weight: 600; }
              blockquote { border-left: 3px solid #b03b0e; margin: 12px 0; padding: 4px 12px; color: #565048; }
              code { font-family: monospace; background: #f6f1e5; padding: 1px 4px; border-radius: 3px; }
              pre { font-family: monospace; background: #f6f1e5; padding: 10px; border-radius: 4px; overflow-x: auto; }
              a { color: #b03b0e; text-decoration: underline; }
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
    setMarkdown(DEFAULT_MARKDOWN[t.lang === 'tr' ? 'tr' : 'en']);
  };

  // Convert markdown to HTML securely using marked
  const rawHtml = marked.parse(markdown) as string;

  return (
    <ToolStage className="relative" toast={toast} onClearToast={() => setToast(null)}>
      <div className="flex flex-1 min-h-0 flex-col gap-3 lg:flex-row overflow-visible lg:overflow-hidden">
        {/* Editor Column */}
        <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-sm border border-hairline bg-canvas/30">
          <div className="shrink-0 flex items-center justify-between border-b border-hairline bg-buff/40 px-3 py-1.5">
            <label htmlFor={editorId} className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <FileCode className="w-3.5 h-3.5" /> {t.lang === 'tr' ? 'Markdown düzenleyici' : 'Markdown editor'}
            </label>
          </div>
          <textarea
            id={editorId}
            className="flex-1 min-h-[220px] lg:min-h-0 w-full resize-none bg-transparent p-3 font-mono text-base sm:text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-seal"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder={t.lang === 'tr' ? 'Markdown içeriğini yazın...' : 'Write Markdown content...'}
          />
        </div>

        {/* Preview Column */}
        <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden rounded-sm border border-hairline bg-canvas/30">
          <div className="shrink-0 flex items-center justify-between border-b border-hairline bg-buff/40 px-3 py-1.5">
            <h2 className="text-xs font-medium text-ink-muted">{t.lang === 'tr' ? 'Canlı önizleme' : 'Live preview'}</h2>
          </div>

          <div className="flex-1 min-h-[220px] max-h-[420px] lg:min-h-0 lg:max-h-none overflow-auto bg-canvas p-3">
            <div
              ref={previewRef}
              className="mx-auto min-h-[220px] lg:min-h-[297mm] border border-hairline bg-[#fff] p-4 text-[#000]"
              style={{ width: '210mm', maxWidth: '100%' }} // A4 proportions
            >
              <div 
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: rawHtml }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" onClick={reset} className="w-full sm:w-auto">{t.lang === 'tr' ? 'Sıfırla' : 'Reset'}</Button>
        <Button onClick={generatePdf} disabled={isProcessing || revealDone} className="flex w-full min-h-12 items-center gap-2 sm:w-auto sm:min-h-11">
          <Download className="w-4 h-4" /> {isProcessing ? (isTr ? 'Oluşturuluyor...' : 'Generating...') : (isTr ? 'PDF İndir' : 'Download PDF')}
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
