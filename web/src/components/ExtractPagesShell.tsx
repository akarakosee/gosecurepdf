import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { JobController } from '../app/JobController';
import type { ExportResult } from '../core/types';
import { triggerDownload } from '../app/download';
import { toArrayBuffer } from '../core/bytes';
import { validatePdfFile } from '../app/validators';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Button } from './ui/Button';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { PageCard } from './PageCard';
import { ProgressPanel } from './ProgressPanel';
import { Download, Check, FilePlus } from 'lucide-react';
import { ResultPanel } from './ResultPanel';

type Phase = 'upload' | 'grid' | 'processing' | 'done';

interface ExtractPageData {
  id: string;
  originalPage: number;
  isSelected: boolean;
}

interface Props {
  t?: Strings;
}

function PageItem(props: {
  pageData: ExtractPageData;
  index: number;
  file: File;
  controller: JobController;
  onToggleSelect: (id: string) => void;
}) {
  const { pageData, index, file, controller, onToggleSelect } = props;

  return (
    <PageCard
      page={pageData.originalPage}
      file={file}
      controller={controller}
      index={index}
      rotation={0}
      isSelected={pageData.isSelected}
      onToggle={() => onToggleSelect(pageData.id)}
      badgeText={index + 1}
    >
      <div
        className={`flex h-full w-full items-center justify-center rounded-md transition-opacity duration-150 ${
          pageData.isSelected
            ? 'bg-seal/15 opacity-100'
            : 'bg-ink/25 opacity-100 md:opacity-0 md:group-hover:opacity-100'
        }`}
      >
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-sm border-2 ${
            pageData.isSelected
              ? 'border-seal bg-seal text-on-seal'
              : 'border-on-seal bg-ink/40 text-on-seal'
          }`}
        >
          {pageData.isSelected && <Check aria-hidden="true" className="h-5 w-5" strokeWidth={2} />}
        </span>
      </div>
    </PageCard>
  );
}

export function ExtractPagesShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<ExtractPageData[]>([]);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [progress, setProgress] = useState({ text: '', percentage: 0 });
  const [result, setResult] = useState<ExportResult | null>(null);

  const controllerRef = useRef<JobController | null>(null);

  useEffect(() => {
    controllerRef.current = new JobController({});
    return () => {
      if (controllerRef.current) {
        controllerRef.current.dispose();
        controllerRef.current = null;
      }
    };
  }, []);

  const handleFileSelect = async (selectedFiles: File[]) => {
    const f = selectedFiles[0];
    const err = await validatePdfFile(f);
    if (err) {
      setToast({
        kind: 'error',
        message: err === 'empty-file' ? t.emptyFile : t.notPdf,
      });
      return;
    }
    
    setPhase('processing');
    setProgress({ text: isTr ? 'PDF okunuyor...' : 'Reading PDF...', percentage: 10 });
    
    try {
      if (!controllerRef.current) throw new Error("Controller not initialized");
      
      const arrayBuffer = await f.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const numPages = pdfDoc.getPageCount();
      
      const initialPages: ExtractPageData[] = Array.from({ length: numPages }).map((_, i) => ({
        id: `page-${i}-${Date.now()}`,
        originalPage: i + 1,
        isSelected: false,
      }));

      setPages(initialPages);
      setFile(f);
      setPhase('grid');
    } catch (e: any) {
      console.error(e);
      setToast({
        kind: 'error',
        message: isTr
          ? 'PDF okunamadı. Dosya şifreli veya bozuk olabilir; farklı bir dosya deneyin.'
          : 'Failed to load PDF. It may be encrypted or damaged; try another file.',
      });
      setErrorMsg(null);
      setPhase('upload');
    }
  };

  const handleToggleSelect = (id: string) => {
    setPages(pages.map(p => p.id === id ? { ...p, isSelected: !p.isSelected } : p));
  };

  const selectAll = () => setPages(pages.map(p => ({ ...p, isSelected: true })));
  const clearSelection = () => setPages(pages.map(p => ({ ...p, isSelected: false })));

  const handleExtract = async () => {
    const selectedPages = pages.filter(p => p.isSelected);
    if (selectedPages.length === 0) {
      setToast({
        kind: 'error',
        message: isTr
          ? 'Çıkarmak için en az bir sayfa seçin.'
          : 'Please select at least one page to extract.',
      });
      return;
    }
    
    if (!file) return;
    
    setPhase('processing');
    setProgress({ text: isTr ? 'Sayfalar çıkarılıyor...' : 'Extracting pages...', percentage: 30 });
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      setProgress({ text: isTr ? 'PDF yükleniyor...' : 'Loading PDF...', percentage: 50 });
      const srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const newPdf = await PDFDocument.create();
      
      const pageIndices = selectedPages.map(p => p.originalPage - 1);
      setProgress({ text: isTr ? 'Sayfalar kopyalanıyor...' : 'Copying pages...', percentage: 70 });
      
      const copiedPages = await newPdf.copyPages(srcDoc, pageIndices);
      copiedPages.forEach(p => newPdf.addPage(p));
      
      setProgress({ text: isTr ? 'Yeni PDF kaydediliyor...' : 'Saving new PDF...', percentage: 90 });
      const startedAt = performance.now();
      const pdfBytes = await newPdf.save();
      const outName = file.name.replace(/\.[^/.]+$/, '') + '_extracted.pdf';
      const blob = new Blob([toArrayBuffer(pdfBytes)], { type: 'application/pdf' });
      triggerDownload(blob, outName);

      setResult({
        totalPages: selectedPages.length,
        succeeded: selectedPages.length,
        failed: [],
        durationMs: Math.round(performance.now() - startedAt),
        output: blob,
        outputName: outName,
        cancelled: false,
      });

      setPhase('done');
    } catch (e: any) {
      console.error(e);
      setToast({
        kind: 'error',
        message: isTr
          ? 'Sayfalar çıkarılamadı. Dosyanın bozuk olmadığını kontrol edip yeniden deneyin.'
          : 'Failed to extract pages. Verify the PDF is valid and try again.',
      });
      setPhase('grid');
    }
  };

  const handleReset = () => {
    setErrorMsg(null);
    setPhase('upload');
    setFile(null);
    setPages([]);
    setResult(null);
  };

  const selectedCount = pages.filter(p => p.isSelected).length;

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={handleFileSelect} accept=".pdf" />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={progress.text} progressPercent={progress.percentage} />
      )}

      {phase === 'grid' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2.5">
            <div>
              <h2 className="font-display text-base font-medium text-ink">
                {isTr ? 'Çıkarılacak Sayfaları Seçin' : 'Select Pages to Extract'}
              </h2>
              <p className="text-xs text-ink-muted tabular-nums">
                {isTr
                  ? `${selectedCount} / ${pages.length} sayfa seçildi`
                  : `${selectedCount} / ${pages.length} pages selected`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={selectAll}>
                {isTr ? 'Tümünü Seç' : 'Select All'}
              </Button>
              <Button variant="ghost" onClick={clearSelection}>
                {isTr ? 'Temizle' : 'Clear'}
              </Button>
            </div>
          </div>

          <div className="max-h-[58dvh] flex-1 min-h-0 overflow-y-auto p-1 lg:max-h-none">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {pages.map((page, index) => (
                <PageItem
                  key={page.id}
                  pageData={page}
                  index={index}
                  file={file}
                  controller={controllerRef.current!}
                  onToggleSelect={handleToggleSelect}
                />
              ))}
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="secondary" onClick={handleReset} className="w-full sm:w-auto">
              {t.cancel}
            </Button>
            <Button onClick={handleExtract} disabled={selectedCount === 0} className="w-full min-h-12 gap-2 sm:w-auto sm:min-h-11">
              <FilePlus aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {isTr ? 'Sayfaları Çıkar' : 'Extract Pages'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <ResultPanel
          t={t}
          result={result}
          skipped={[]}
          crossLink={null}
          errorMsg={errorMsg}
          onDownload={() => {
            if (result?.output && result?.outputName) {
              triggerDownload(result.output, result.outputName);
            }
          }}
          onConvertMore={handleReset}
        />
      )}
    </ToolStage>
  );
}
