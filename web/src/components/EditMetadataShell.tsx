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
import { toArrayBuffer } from '../core/bytes';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { PDFDocument } from 'pdf-lib';
import { Download, RefreshCw, Tags } from 'lucide-react';

type Phase = 'upload' | 'edit' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function EditMetadataShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const titleId = useId();
  const authorId = useId();
  const subjectId = useId();
  const keywordsId = useId();
  const creatorId = useId();
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const downloadedRef = useRef(false);
  const reveal = useMinProgressReveal(phase === 'done' && !!output);

  useEffect(() => {
    if (phase === 'done' && output && !reveal.pending && !downloadedRef.current) {
      downloadedRef.current = true;
      triggerDownload(output.blob, output.name);
    }
  }, [phase, output, reveal.pending]);

  const [metadata, setMetadata] = useState({
    title: '',
    author: '',
    subject: '',
    keywords: '',
    creator: '',
    producer: ''
  });

  const addFile = useCallback(async (incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setToast({ kind: 'error', message: t.notPdf });
      return;
    }
    setFile(f);
    
    try {
      const arrayBuffer = await f.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      
      setMetadata({
        title: pdfDoc.getTitle() || '',
        author: pdfDoc.getAuthor() || '',
        subject: pdfDoc.getSubject() || '',
        keywords: pdfDoc.getKeywords() || '',
        creator: pdfDoc.getCreator() || '',
        producer: pdfDoc.getProducer() || ''
      });
      
      setPhase('edit');
    } catch (err: any) {
      setToast({ kind: 'error', message: isTr ? 'PDF meta verileri okunamadı.' : 'Could not read PDF metadata.' });
    }
  }, [t, isTr]);

  const saveMetadata = async () => {
    if (!file) return;
    setIsProcessing(true);
    setPhase('processing');

    try {
      await new Promise((r) => setTimeout(r, 50));
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      if (metadata.title) pdfDoc.setTitle(metadata.title);
      if (metadata.author) pdfDoc.setAuthor(metadata.author);
      if (metadata.subject) pdfDoc.setSubject(metadata.subject);
      if (metadata.keywords) pdfDoc.setKeywords(metadata.keywords.split(',').map(k => k.trim()));
      if (metadata.creator) pdfDoc.setCreator(metadata.creator);
      if (metadata.producer) pdfDoc.setProducer(metadata.producer);

      const modifiedPdfBytes = await pdfDoc.save();
      const blob = new Blob([toArrayBuffer(modifiedPdfBytes)], { type: 'application/pdf' });
      
      const outName = file.name.replace(/\.[^/.]+$/, "") + "_metadata.pdf";
      downloadedRef.current = false;
      setOutput({ blob, name: outName });
      setPhase('done');
    } catch (err: any) {
      console.error(err);
      setToast({ kind: 'error', message: err.message || t.corruptFile });
      setPhase('edit');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setErrorMsg(null);
    downloadedRef.current = false;
    setPhase('upload');
    setFile(null);
    setOutput(null);
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} accept=".pdf" multiple={false} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {(phase === 'edit' || phase === 'processing') && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="shrink-0 flex items-center gap-3 border-b border-hairline pb-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
              <Tags aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h3 className="line-clamp-1 text-sm font-medium text-ink">{file.name}</h3>
              <p className="text-xs text-ink-muted">
                {isTr ? 'Meta verileri düzenle' : 'Edit metadata'}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto pr-1">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={titleId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'Başlık' : 'Title'}
                </label>
                <input id={titleId} type="text" value={metadata.title} onChange={e => setMetadata({...metadata, title: e.target.value})} className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface" placeholder={isTr ? 'Belge başlığı' : 'Document title'} />
              </div>
              <div>
                <label htmlFor={authorId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'Yazar' : 'Author'}
                </label>
                <input id={authorId} type="text" value={metadata.author} onChange={e => setMetadata({...metadata, author: e.target.value})} className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface" placeholder={isTr ? 'Belge yazarı' : 'Document author'} />
              </div>
              <div>
                <label htmlFor={subjectId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'Konu' : 'Subject'}
                </label>
                <input id={subjectId} type="text" value={metadata.subject} onChange={e => setMetadata({...metadata, subject: e.target.value})} className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface" placeholder={isTr ? 'Belge konusu' : 'Document subject'} />
              </div>
              <div>
                <label htmlFor={keywordsId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'Anahtar kelimeler' : 'Keywords'}
                </label>
                <input id={keywordsId} type="text" value={metadata.keywords} onChange={e => setMetadata({...metadata, keywords: e.target.value})} className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface" placeholder={isTr ? 'Virgülle ayrılmış kelimeler' : 'Comma-separated keywords'} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={creatorId} className="mb-1 block text-xs font-medium text-ink-muted">
                  {isTr ? 'Oluşturan uygulama' : 'Creator'}
                </label>
                <input id={creatorId} type="text" value={metadata.creator} onChange={e => setMetadata({...metadata, creator: e.target.value})} className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface" placeholder={isTr ? 'PDF oluşturan uygulama' : 'Application used to create PDF'} />
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="secondary" onClick={reset} disabled={isProcessing} className="w-full justify-center min-h-11 sm:w-auto">
              {t.cancel}
            </Button>
            <Button onClick={saveMetadata} disabled={isProcessing} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {isProcessing ? (isTr ? 'Kaydediliyor...' : 'Saving...') : isTr ? 'Meta verileri kaydet' : 'Save metadata'}
            </Button>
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

      {phase === 'done' && (output || errorMsg) && !reveal.pending && (
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center">
          <Tags aria-hidden="true" className="mb-4 h-8 w-8 text-success" strokeWidth={1.75} />
          <h2 className="mb-1.5 font-display text-xl font-medium text-ink">{t.doneTitle}</h2>
          <p className="mb-5 text-sm text-ink-muted">
            {isTr ? 'Meta veriler güncellendi.' : 'Metadata updated.'}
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
