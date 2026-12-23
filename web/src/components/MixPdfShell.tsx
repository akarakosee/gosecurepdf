import { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import {
  FileText,
  Shuffle,
  ArrowRightLeft,
  RotateCcw,
  Layers,
  ArrowRight,
  SlidersHorizontal,
  CheckCircle2,
  Plus,
  X,
  Upload,
} from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';

type Phase = 'upload' | 'options' | 'processing' | 'done';

type InterleavePattern = '1-1' | '2-2' | '1-2';

interface DocInfo {
  file: File;
  pageCount: number;
  thumbnailUrl: string | null;
}

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function MixPdfShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [doc1, setDoc1] = useState<DocInfo | null>(null);
  const [doc2, setDoc2] = useState<DocInfo | null>(null);
  const [pattern, setPattern] = useState<InterleavePattern>('1-1');
  const [reverseDoc2, setReverseDoc2] = useState(false);
  const [reverseDoc1, setReverseDoc1] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [progress, setProgress] = useState<{ message: string; percentage: number } | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string; totalPages: number } | null>(null);

  // File input refs for empty slots
  const fileInputRef1 = useRef<HTMLInputElement | null>(null);
  const fileInputRef2 = useRef<HTMLInputElement | null>(null);
  const [isDraggingSlot1, setIsDraggingSlot1] = useState(false);
  const [isDraggingSlot2, setIsDraggingSlot2] = useState(false);

  const controller = useRef<JobController | null>(null);
  const doc1Ref = useRef<DocInfo | null>(null);
  const doc2Ref = useRef<DocInfo | null>(null);
  doc1Ref.current = doc1;
  doc2Ref.current = doc2;

  const isTr = (t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal';
  const isTrRef = useRef(isTr);
  isTrRef.current = isTr;

  useEffect(() => {
    controller.current = new JobController({
      onMixPdfProgress: (processed, total) => {
        setProgress({
          message: isTrRef.current
            ? `Sayfalar birleştiriliyor: ${processed} / ${total}...`
            : `Combining pages: ${processed} of ${total}...`,
          percentage: total > 0 ? (processed / total) * 100 : 50,
        });
      },
      onMixPdfDone: (res) => {
        if (res.output) {
          setOutput({
            blob: res.output,
            name: res.outputName || `${doc1Ref.current?.file.name.replace(/\.pdf$/i, '')}_mixed.pdf`,
            totalPages: (doc1Ref.current?.pageCount || 0) + (doc2Ref.current?.pageCount || 0),
          });
          setPhase('done');
        } else {
          setErrorMsg(isTrRef.current ? "PDF'ler birleştirilemedi." : 'Failed to mix PDF documents.');
          setPhase('options');
        }
        setIsProcessing(false);
      },
      onFatal: (message) => {
        setToast({
          kind: 'error',
          message:
            message ||
            (isTrRef.current
              ? 'Birleştirme başarısız oldu. İki dosyanın da sağlam olduğundan emin olup tekrar deneyin.'
              : 'PDF interleaving failed. Check that both PDFs are readable and try again.'),
        });
        setIsProcessing(false);
        setPhase('options');
      },
    });

    return () => {
      controller.current?.dispose();
    };
  }, []);

  // Async non-blocking thumbnail loading for Doc 1
  useEffect(() => {
    if (doc1 && !doc1.thumbnailUrl && controller.current) {
      let isMounted = true;
      controller.current
        .previewPage(doc1.file, 1, 90)
        .then((blob) => {
          if (isMounted) {
            const url = URL.createObjectURL(blob);
            setDoc1((prev) => (prev ? { ...prev, thumbnailUrl: url } : null));
          }
        })
        .catch((e) => {
          console.warn('Thumbnail generation failed for doc1:', e);
        });
      return () => {
        isMounted = false;
      };
    }
  }, [doc1?.file]);

  // Async non-blocking thumbnail loading for Doc 2
  useEffect(() => {
    if (doc2 && !doc2.thumbnailUrl && controller.current) {
      let isMounted = true;
      controller.current
        .previewPage(doc2.file, 1, 90)
        .then((blob) => {
          if (isMounted) {
            const url = URL.createObjectURL(blob);
            setDoc2((prev) => (prev ? { ...prev, thumbnailUrl: url } : null));
          }
        })
        .catch((e) => {
          console.warn('Thumbnail generation failed for doc2:', e);
        });
      return () => {
        isMounted = false;
      };
    }
  }, [doc2?.file]);

  const loadDocInfo = async (file: File): Promise<DocInfo> => {
    try {
      const buf = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const pageCount = pdfDoc.getPageCount();
      return { file, pageCount, thumbnailUrl: null };
    } catch (e) {
      console.warn('Error reading PDF page count:', e);
      return { file, pageCount: 1, thumbnailUrl: null };
    }
  };

  const handleFilesAdded = useCallback(
    async (incoming: File[]) => {
      const validFiles: File[] = [];
      for (const f of incoming) {
        const rej = await validatePdfFile(f);
        if (!rej) validFiles.push(f);
      }

      if (validFiles.length === 0) {
        setToast({ kind: 'error', message: t.notPdf || 'No valid PDF files selected' });
        return;
      }

      if (!doc1 && !doc2) {
        if (validFiles.length >= 2) {
          const d1 = await loadDocInfo(validFiles[0]);
          const d2 = await loadDocInfo(validFiles[1]);
          setDoc1(d1);
          setDoc2(d2);
          setPhase('options');
        } else {
          const d1 = await loadDocInfo(validFiles[0]);
          setDoc1(d1);
          setPhase('options'); // Single PDF directly transitions to options!
        }
      } else if (doc1 && !doc2) {
        const d2 = await loadDocInfo(validFiles[0]);
        setDoc2(d2);
        setPhase('options');
      } else if (!doc1 && doc2) {
        const d1 = await loadDocInfo(validFiles[0]);
        setDoc1(d1);
        setPhase('options');
      }
    },
    [doc1, doc2, t]
  );

  const handleSlot1Add = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const rej = await validatePdfFile(file);
    if (rej) {
      setToast({ kind: 'error', message: t.notPdf || 'Invalid PDF file' });
      return;
    }
    const d1 = await loadDocInfo(file);
    setDoc1(d1);
  };

  const handleSlot2Add = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const rej = await validatePdfFile(file);
    if (rej) {
      setToast({ kind: 'error', message: t.notPdf || 'Invalid PDF file' });
      return;
    }
    const d2 = await loadDocInfo(file);
    setDoc2(d2);
  };

  const removeDoc1 = () => {
    if (doc1?.thumbnailUrl) URL.revokeObjectURL(doc1.thumbnailUrl);
    setDoc1(null);
    if (!doc2) setPhase('upload');
  };

  const removeDoc2 = () => {
    if (doc2?.thumbnailUrl) URL.revokeObjectURL(doc2.thumbnailUrl);
    setDoc2(null);
    if (!doc1) setPhase('upload');
  };

  const swapDocs = () => {
    const temp = doc1;
    setDoc1(doc2);
    setDoc2(temp);
  };

  const executeMix = async () => {
    if (!doc1 || !doc2) return;
    setIsProcessing(true);
    setPhase('processing');

    const step1 = pattern === '2-2' ? 2 : 1;
    const step2 = pattern === '2-2' ? 2 : pattern === '1-2' ? 2 : 1;

    try {
      await controller.current?.runMixPdf(doc1.file, doc2.file, {
        reverseDoc1,
        reverseDoc2,
        step1,
        step2,
      });
    } catch (err: any) {
      console.error(err);
      setToast({ kind: 'error', message: err?.message || (isTr ? 'İşlem başarısız oldu' : 'Mix failed') });
      setIsProcessing(false);
      setPhase('options');
    }
  };

  const cancel = useCallback(() => {
    setCancelling(true);
    controller.current?.cancel();
    setPhase('options');
    setCancelling(false);
  }, []);

  const reset = useCallback(() => {
    if (doc1?.thumbnailUrl) URL.revokeObjectURL(doc1.thumbnailUrl);
    if (doc2?.thumbnailUrl) URL.revokeObjectURL(doc2.thumbnailUrl);
    setDoc1(null);
    setDoc2(null);
    setOutput(null);
    setErrorMsg(null);
    setPattern('1-1');
    setReverseDoc1(false);
    setReverseDoc2(false);
    setPhase('upload');
  }, [doc1, doc2]);

  // Generate a live sample sequence preview
  const generatePreviewSequence = () => {
    if (!doc1 && !doc2) return [];
    const count1 = doc1 ? Math.min(doc1.pageCount, 6) : 3;
    const count2 = doc2 ? Math.min(doc2.pageCount, 6) : 3;
    const p1 = Array.from({ length: count1 }, (_, i) => `${i + 1}A`);
    if (reverseDoc1) p1.reverse();
    const p2 = Array.from({ length: count2 }, (_, i) => `${i + 1}B`);
    if (reverseDoc2) p2.reverse();

    const result: string[] = [];
    let i1 = 0;
    let i2 = 0;
    const s1 = pattern === '2-2' ? 2 : 1;
    const s2 = pattern === '2-2' ? 2 : pattern === '1-2' ? 2 : 1;

    while ((i1 < p1.length || i2 < p2.length) && result.length < 10) {
      for (let s = 0; s < s1 && i1 < p1.length && result.length < 10; s++) {
        const val = doc1 ? p1[i1] : '?A';
        i1++;
        result.push(val);
      }
      for (let s = 0; s < s2 && i2 < p2.length && result.length < 10; s++) {
        const val = doc2 ? p2[i2] : '?B';
        i2++;
        result.push(val);
      }
    }
    return result;
  };

  const sampleSeq = generatePreviewSequence();
  const totalPages = (doc1?.pageCount || 0) + (doc2?.pageCount || 0);
  const bothDocsReady = !!doc1 && !!doc2;

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {/* Upload Phase (Initial state before any files) */}
      {phase !== 'processing' && phase !== 'done' && !doc1 && !doc2 && (
        <>
          <DropZone
            t={t}
            hasFiles={false}
            onFiles={handleFilesAdded}
            multiple={true}
          />
          <PrivacyLine t={t} />
        </>
      )}

      {/* Options Phase (Active whenever at least 1 document is present) */}
      {phase !== 'processing' && phase !== 'done' && (doc1 || doc2) && (
        <>
          <div className="phase-enter flex flex-1 min-h-0 flex-col gap-3 overflow-x-hidden overflow-y-auto">
            {/* Dual Document Cards with Center Swap */}
            <div className="shrink-0 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2">
              {/* Slot 1: Document 1 OR Empty Slot 1 */}
              {doc1 ? (
                <div className="relative group flex h-full min-w-0 items-center justify-between gap-2 rounded-sm border border-hairline bg-canvas/40 p-2">
                  <div className="flex flex-1 items-center gap-2.5 min-w-0">
                    <div className="relative aspect-[1/1.3] w-9 shrink-0 rounded-sm border border-hairline bg-surface overflow-hidden flex items-center justify-center">
                      {doc1.thumbnailUrl ? (
                        <img src={doc1.thumbnailUrl} alt={isTr ? 'Belge 1' : 'Doc 1'} className="h-full w-full object-contain" />
                      ) : (
                        <FileText className="h-4 w-4 text-ink-muted" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col overflow-hidden min-w-0">
                      <span className="self-start text-[11px] font-medium px-1.5 py-0.5 rounded-xs bg-buff text-ink">
                        {isTr ? '1. PDF (Başlangıç)' : '1st PDF (Start)'}
                      </span>
                      <span className="truncate text-xs font-semibold text-ink mt-0.5" title={doc1.file.name}>
                        {doc1.file.name}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {doc1.pageCount} {isTr ? 'sayfa' : 'pages'}
                      </span>
                    </div>
                  </div>

                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={removeDoc1}
                    className="btn-motion inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm hover:bg-buff/50 text-ink-muted hover:text-danger transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:h-8 sm:w-8"
                    title={isTr ? 'Bu dosyayı kaldır' : 'Remove file'}
                    aria-label={isTr ? '1. PDF dosyasını kaldır' : 'Remove first PDF'}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="min-w-0">
                  <input
                    ref={fileInputRef1}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(e) => e.target.files && handleSlot1Add(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef1.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingSlot1(true);
                    }}
                    onDragLeave={() => setIsDraggingSlot1(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingSlot1(false);
                      if (e.dataTransfer.files) handleSlot1Add(e.dataTransfer.files);
                    }}
                    className={`btn-motion flex h-full w-full items-center justify-center gap-2 rounded-sm border-2 border-dashed p-2.5 cursor-pointer transition-colors min-h-[60px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      isDraggingSlot1
                        ? 'border-seal bg-buff/60'
                        : 'border-hairline hover:border-seal hover:bg-buff/30'
                    }`}
                  >
                    <Plus className="h-4 w-4 text-seal shrink-0" />
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-semibold text-ink">
                        {isTr ? "1. PDF'i seç" : 'Add 1st PDF'}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {isTr ? 'İlk sayfanın olduğu dosya' : 'File with the first page'}
                      </span>
                    </div>
                  </button>
                </div>
              )}

              {/* Center Swap Button */}
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  disabled={!bothDocsReady}
                  onClick={swapDocs}
                  className="btn-motion group flex h-11 w-11 items-center justify-center rounded-sm border border-hairline bg-surface hover:border-seal hover:bg-buff/40 text-ink disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:h-8 sm:w-8"
                  title={isTr ? "1. ve 2. PDF'in yerini değiştir" : 'Swap 1st and 2nd PDF'}
                  aria-label={isTr ? "1. ve 2. PDF'in yerini değiştir" : 'Swap 1st and 2nd PDF'}
                >
                  <ArrowRightLeft className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 duration-300" />
                </button>
              </div>

              {/* Slot 2: Document 2 OR Empty Slot 2 */}
              {doc2 ? (
                <div className="relative group flex h-full min-w-0 items-center justify-between gap-2 rounded-sm border border-hairline bg-canvas/40 p-2">
                  <div className="flex flex-1 items-center gap-2.5 min-w-0">
                    <div className="relative aspect-[1/1.3] w-9 shrink-0 rounded-sm border border-hairline bg-surface overflow-hidden flex items-center justify-center">
                      {doc2.thumbnailUrl ? (
                        <img src={doc2.thumbnailUrl} alt={isTr ? 'Belge 2' : 'Doc 2'} className="h-full w-full object-contain" />
                      ) : (
                        <FileText className="h-4 w-4 text-ink-muted" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col overflow-hidden min-w-0">
                      <span className="self-start text-[11px] font-medium px-1.5 py-0.5 rounded-xs bg-seal/10 text-seal">
                        {isTr ? '2. PDF (Araya giren)' : '2nd PDF (Interleaved)'}
                      </span>
                      <span className="truncate text-xs font-semibold text-ink mt-0.5" title={doc2.file.name}>
                        {doc2.file.name}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {doc2.pageCount} {isTr ? 'sayfa' : 'pages'}
                      </span>
                    </div>
                  </div>

                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={removeDoc2}
                    className="btn-motion inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm hover:bg-buff/50 text-ink-muted hover:text-danger transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:h-8 sm:w-8"
                    title={isTr ? 'Bu dosyayı kaldır' : 'Remove file'}
                    aria-label={isTr ? '2. PDF dosyasını kaldır' : 'Remove second PDF'}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="min-w-0">
                  <input
                    ref={fileInputRef2}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(e) => e.target.files && handleSlot2Add(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef2.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingSlot2(true);
                    }}
                    onDragLeave={() => setIsDraggingSlot2(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingSlot2(false);
                      if (e.dataTransfer.files) handleSlot2Add(e.dataTransfer.files);
                    }}
                    className={`btn-motion flex h-full w-full items-center justify-center gap-2 rounded-sm border-2 border-dashed p-2.5 cursor-pointer transition-colors min-h-[60px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      isDraggingSlot2
                        ? 'border-seal bg-buff/60'
                        : 'border-hairline hover:border-seal hover:bg-buff/30'
                    }`}
                  >
                    <Plus className="h-4 w-4 text-seal shrink-0" />
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-semibold text-ink">
                        {isTr ? "2. PDF'i seç" : 'Add 2nd PDF'}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {isTr ? 'Araya eklenecek dosya' : 'File to weave between pages'}
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Mixing Settings & Pattern Controls */}
            <div className="flex w-full min-w-0 flex-col gap-3 rounded-sm border border-hairline bg-canvas/40 p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <SlidersHorizontal className="h-3.5 w-3.5 text-seal" />
                <span>{isTr ? 'Birleştirme ayarları' : 'Combine settings'}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Pattern Selector */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink">
                    {isTr ? 'Sayfalar nasıl eklensin?' : 'Page pattern:'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    {[
                      { id: '1-1', label: '1 - 1', desc: isTr ? 'Birer sayfa sırayla' : '1 from each' },
                      { id: '2-2', label: '2 - 2', desc: isTr ? 'İkişer sayfa sırayla' : '2 from each' },
                      { id: '1-2', label: '1 - 2', desc: isTr ? "1. PDF'ten 1, 2.'den 2" : '1st: 1, 2nd: 2' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPattern(p.id as InterleavePattern)}
                        className={`btn-motion flex min-h-11 flex-col items-center justify-center rounded-sm border px-1.5 py-2 text-center leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          pattern === p.id
                            ? 'border-seal bg-buff/60 text-ink font-semibold'
                            : 'border-hairline bg-surface hover:border-seal text-ink'
                        }`}
                      >
                        <span className="text-xs font-semibold">{p.label}</span>
                        <span className="text-[10px] text-ink-muted mt-0.5">{p.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reverse Scan Options */}
                <div className="flex flex-col gap-1.5 justify-center">
                  <span className="text-xs font-medium text-ink">
                    {isTr ? 'Sayfa sırasını ters çevir:' : 'Reverse page order:'}
                  </span>

                  <label
                    className={`flex min-h-11 items-center gap-2 cursor-pointer text-xs font-medium select-none p-2 rounded-sm border transition-colors ${
                      reverseDoc1
                        ? 'border-seal bg-buff/50 text-ink'
                        : 'border-hairline bg-surface text-ink hover:border-seal'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={reverseDoc1}
                      onChange={(e) => setReverseDoc1(e.target.checked)}
                      className="h-3.5 w-3.5 rounded-xs border-hairline accent-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                    <span>
                      {isTr
                        ? "1. PDF'i sondan başa al"
                        : 'Reverse 1st PDF (last page first)'}
                    </span>
                  </label>

                  <label
                    className={`flex min-h-11 items-center gap-2 cursor-pointer text-xs font-medium select-none p-2 rounded-sm border transition-colors ${
                      reverseDoc2
                        ? 'border-seal bg-buff/50 text-ink'
                        : 'border-hairline bg-surface text-ink hover:border-seal'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={reverseDoc2}
                      onChange={(e) => setReverseDoc2(e.target.checked)}
                      className="h-3.5 w-3.5 rounded-xs border-hairline accent-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    />
                    <span>
                      {isTr
                        ? "2. PDF'i sondan başa al (arka yüzler tersse)"
                        : 'Reverse 2nd PDF (back-to-front scans)'}
                    </span>
                  </label>
                </div>
              </div>

              {/* Live Sequence Preview Strip */}
              <div className="flex flex-col gap-1.5 pt-2.5 border-t border-hairline">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <span className="text-[11px] font-medium text-ink-muted">
                    {isTr ? 'Çıktı sırası önizlemesi:' : 'Output order preview:'}
                  </span>
                  <span className="text-[11px] text-ink-muted">
                    {bothDocsReady
                      ? isTr
                        ? `Toplam ${totalPages} sayfa`
                        : `${totalPages} pages total`
                      : isTr
                      ? "2. PDF bekleniyor..."
                      : 'Waiting for 2nd PDF...'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 py-0.5 text-xs">
                  {sampleSeq.map((label, idx) => {
                    const isA = label.endsWith('A');
                    const isMissing = label.startsWith('?');
                    const pageNum = label.replace(/[AB]/g, '');
                    return (
                      <div key={idx} className="flex items-center gap-1 shrink-0">
                        <span
                          className={`px-1.5 py-0.5 rounded-sm font-medium text-[11px] ${
                            isMissing
                              ? 'border border-dashed border-hairline text-ink-muted bg-canvas'
                              : isA
                              ? 'bg-buff text-ink border border-hairline'
                              : 'bg-seal/10 text-seal border border-seal/30'
                          }`}
                        >
                          {isMissing
                            ? isA
                              ? isTr ? '1. PDF' : 'PDF 1'
                              : isTr ? '2. PDF' : 'PDF 2'
                            : isA
                            ? isTr ? `1. PDF s.${pageNum}` : `PDF 1 p.${pageNum}`
                            : isTr ? `2. PDF s.${pageNum}` : `PDF 2 p.${pageNum}`}
                        </span>
                        {idx < sampleSeq.length - 1 && (
                          <ArrowRight className="h-3 w-3 text-ink-muted shrink-0" />
                        )}
                      </div>
                    );
                  })}
                  {totalPages > 10 && (
                    <span className="text-ink-muted px-1">...</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
            <button
              type="button"
              onClick={reset}
              className="btn-motion inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:w-auto"
            >
              {t.cancel || (isTr ? 'Vazgeç' : 'Cancel')}
            </button>
            <button
              type="button"
              disabled={!bothDocsReady}
              onClick={executeMix}
              className="btn-motion inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal hover:bg-seal-hover px-5 py-2 text-center text-sm font-medium text-on-seal disabled:opacity-50 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <Shuffle className="h-4 w-4 shrink-0" />
              <span>
                {bothDocsReady
                  ? isTr
                    ? `Birleştir ve İndir (${totalPages} sayfa)`
                    : `Combine & Download (${totalPages} pages)`
                  : isTr
                  ? "Devam etmek için 2. PDF'i ekle"
                  : 'Add 2nd PDF to continue'}
              </span>
            </button>
          </div>
        </>
      )}

      {/* Processing Phase */}
      {phase === 'processing' && (
        <ProgressPanel
          cancelling={cancelling}
          label={progress?.message || (isTr ? 'Sayfalar birleştiriliyor...' : 'Combining pages...')}
          progressPercent={progress?.percentage || 0}
          cancelLabel={t.cancel || (isTr ? 'İptal' : 'Cancel')}
          cancellingLabel={isTr ? 'İptal ediliyor...' : 'Cancelling...'}
          onCancel={cancel}
        />
      )}

      {/* Done Phase */}
      {phase === 'done' && (output || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          customHeadline={
            output
              ? isTr
                ? `2 PDF birleştirildi — toplam ${output.totalPages} sayfa hazır!`
                : `2 PDFs combined — ${output.totalPages} pages ready!`
              : null
          }
          t={t}
          result={
            output
              ? {
                  totalPages: output.totalPages,
                  succeeded: 1,
                  failed: [],
                  durationMs: 0,
                  output: output.blob,
                  outputName: output.name,
                  cancelled: false,
                }
              : null
          }
          skipped={[]}
          crossLink={null}
          onDownload={() => {
            if (output) triggerDownload(output.blob, output.name);
          }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}


