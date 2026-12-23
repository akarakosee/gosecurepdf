import { useEffect, useId, useRef, useState } from 'react';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Download, RefreshCw, FormInput } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ProgressPanel } from './ProgressPanel';
import { DoneShareButton } from './ResultPanel';
import { Button } from './ui/Button';
import { ToolStage } from './ToolStage';
import { useMinProgressReveal } from './ui/progressTiming';
import { triggerDownload } from '../app/download';
import { toArrayBuffer } from '../core/bytes';

interface Props {
  t?: Strings;
}

interface FormField {
  name: string;
  type: string;
  value: string;
}

export function FormsShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const formIdPrefix = useId();
  const [phase, setPhase] = useState<'upload' | 'fill' | 'done'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const downloadedRef = useRef(false);
  const reveal = useMinProgressReveal(phase === 'done' && !!output);

  useEffect(() => {
    if (phase === 'done' && output && !reveal.pending && !downloadedRef.current) {
      downloadedRef.current = true;
      triggerDownload(output.blob, output.name);
      setToast({ kind: 'success', message: isTr ? 'PDF formu dolduruldu ve indirildi.' : 'PDF filled successfully!' });
    }
  }, [phase, output, reveal.pending, isTr]);
  
  const [fields, setFields] = useState<FormField[]>([]);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});

  const handleFile = async (files: File[]) => {
    if (!files.length) return;
    const f = files[0];
    setFile(f);
    
    try {
      const arrayBuffer = await f.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      setPdfBytes(bytes);
      
      // Parse forms
      const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const form = pdfDoc.getForm();
      const extractedFields: FormField[] = [];
      const initialValues: Record<string, string> = {};
      
      const pdfFields = form.getFields();
      for (const field of pdfFields) {
        const name = field.getName();
        const type = field.constructor.name; // PDFTextField, PDFCheckBox, etc.
        
        // We will only support text fields in this simplified version
        if (type === 'PDFTextField') {
          const textField = form.getTextField(name);
          const value = textField.getText() || '';
          extractedFields.push({ name, type: 'text', value });
          initialValues[name] = value;
        }
      }
      
      if (extractedFields.length === 0) {
        setToast({
          kind: 'error',
          message: isTr ? 'Bu PDF formunda metin alanı bulunamadı.' : 'No text fields found in this PDF form.',
        });
        setErrorMsg(null);
    setPhase('upload');
        return;
      }
      
      setFields(extractedFields);
      setFieldValues(initialValues);
      setPhase('fill');
    } catch (e) {
      console.error(e);
      setToast({
        kind: 'error',
        message: isTr ? 'PDF yüklenemedi veya form alanları okunamadı.' : 'Failed to load PDF or extract forms.',
      });
      setErrorMsg(null);
    setPhase('upload');
    }
  };

  const handleFill = async () => {
    if (!pdfBytes || !file) return;

    try {
      const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const form = pdfDoc.getForm();
      
      for (const field of fields) {
        if (field.type === 'text') {
          const textField = form.getTextField(field.name);
          textField.setText(fieldValues[field.name] || '');
        }
      }

      // Flatten the form so it becomes part of the document
      form.flatten();

      const modifiedPdfBytes = await pdfDoc.save();
      
      const blob = new Blob([toArrayBuffer(modifiedPdfBytes)], { type: 'application/pdf' });
      const outName = file.name.replace(/\.[^/.]+$/, "") + '_filled.pdf';
      downloadedRef.current = false;
      setOutput({ blob, name: outName });
      setPhase('done');
    } catch (e) {
      console.error(e);
      setToast({ kind: 'error', message: isTr ? 'PDF formu doldurulamadı.' : 'Failed to fill PDF.' });
    }
  };

  const reset = () => {
    setErrorMsg(null);
    downloadedRef.current = false;
    setOutput(null);
    setPhase('upload');
    setFile(null);
    setPdfBytes(null);
    setFields([]);
    setFieldValues({});
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={handleFile} accept=".pdf" multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'fill' && file && (
        <>
          <div className="shrink-0 flex items-center gap-3 border-b border-hairline pb-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
              <FormInput aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-medium text-ink">{file.name}</h3>
              <p className="text-xs text-ink-muted">
                {isTr ? 'PDF formunu doldur' : 'Fill PDF form'}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
            {fields.map((field, idx) => {
              const fieldId = `${formIdPrefix}-${idx}`;
              return (
                <div key={field.name}>
                  <label htmlFor={fieldId} className="mb-1 block text-xs font-medium text-ink-muted">
                    {field.name}
                  </label>
                  <input
                    id={fieldId}
                    type="text"
                    value={fieldValues[field.name] || ''}
                    onChange={e => setFieldValues({...fieldValues, [field.name]: e.target.value})}
                    className="min-h-11 sm:min-h-10 w-full rounded-sm border border-hairline bg-canvas px-3 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  />
                </div>
              );
            })}
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button type="button" onClick={reset} className="w-full justify-center min-h-11 sm:w-auto sm:min-h-10 rounded-sm px-3 text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-buff/30 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface">
              {t.cancel}
            </button>
            <button type="button" onClick={handleFill} className="inline-flex w-full justify-center min-h-12 sm:w-auto sm:min-h-11 items-center gap-2 rounded-sm bg-seal px-4 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface">
              <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {isTr ? 'Doldurulmuş PDF İndir' : 'Save filled PDF'}
            </button>
          </div>
        </>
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
          <Download aria-hidden="true" className="mx-auto mb-5 h-8 w-8 text-success" strokeWidth={1.75} />
          <h2 className="mb-2 font-display text-xl font-medium text-ink">{t.doneTitle}</h2>
          <p className="mb-6 text-sm text-ink-muted">
            {isTr ? 'Doldurulmuş PDF indirildi.' : 'Your filled PDF has been downloaded.'}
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
