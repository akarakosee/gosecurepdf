import { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { JobController } from '../app/JobController';
import { triggerDownload } from '../app/download';
import { validatePdfFile } from '../app/validators';
import type { SplitResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { en, fmt } from '../i18n/en';
import { Button } from './ui/Button';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { PageCard } from './PageCard';
import { ProgressPanel } from './ProgressPanel';
import { Scissors, FileArchive, Check, Download, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';

type Phase = 'upload' | 'grid' | 'processing' | 'done';

interface Props {
  t?: Strings;
  desktopAppUrl?: string;
}

export function SplitShell({ t = en, desktopAppUrl }: Props) {
  const [wasmOk, setWasmOk] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<{ id: string; file: File; pageCount: number } | null>(null);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [cancelling, setCancelling] = useState(false);
  
  const [splitProgress, setSplitProgress] = useState<{ extractedPages: number; totalSelected: number } | null>(null);
  const [splitResult, setSplitResult] = useState<SplitResult | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const controllerRef = useRef<JobController | null>(null);
  const controller = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onInspect: (fileId, pageCount) => {
          setFile((prev) => prev?.id === fileId ? { ...prev, pageCount } : prev);
          const all = new Set(Array.from({ length: pageCount }, (_, i) => i + 1));
          setSelectedPages(all);
          setPhase('grid');
        },
        onFileError: (fileId, message) => {
          setToast({ kind: 'error', message: t.corruptFile });
          setErrorMsg(null);
    setPhase('upload');
        },
        onSplitProgress: (extractedPages, totalSelected) => setSplitProgress({ extractedPages, totalSelected }),
        onSplitDone: (result) => {
          setSplitResult(result);
          setCancelling(false);
          setPhase('done');
        },
        onFatal: () => {
          setCancelling(false);
          setToast({ kind: 'error', message: t.corruptFile });
          setPhase((p) => (p === 'processing' ? 'grid' : p));
        },
        onUnavailable: () => setUnavailable(true),
      });
    }
    return controllerRef.current;
  }, [t]);

  useEffect(() => {
    if (typeof WebAssembly === 'undefined' || typeof Worker === 'undefined') setWasmOk(false);
    return () => controllerRef.current?.dispose();
  }, []);

  const preload = useCallback(() => controller().preload(), [controller]);

  const addFiles = useCallback(
    async (incoming: File[]) => {
      // Split takes only ONE file.
      const f = incoming[0];
      if (!f) return;
      
      const rejection = await validatePdfFile(f);
      if (rejection) {
        setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
        return;
      }
      
      const id = 's1';
      setFile({ id, file: f, pageCount: 0 });
      void controller().inspect(id, f);
    },
    [controller, t]
  );

  const togglePage = useCallback((page: number) => {
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    if (!file) return;
    const all = new Set(Array.from({ length: file.pageCount }, (_, i) => i + 1));
    setSelectedPages(all);
  }, [file]);

  const clearSelection = useCallback(() => setSelectedPages(new Set()), []);

  const runSplit = useCallback(
    (mode: 'extract' | 'burst') => {
      if (!file || selectedPages.size === 0) return;
      
      // Sort selected pages
      const pages = Array.from(selectedPages).sort((a, b) => a - b);
      setPhase('processing');
      setSplitProgress({ extractedPages: 0, totalSelected: pages.length });
      controller().splitFiles(file.file, file.id, pages, mode).catch(() => {
        setToast({
          kind: 'error',
          message:
            (t as { fatalError?: string }).fatalError ||
            (t.lang === 'tr' ? 'İşlem başarısız oldu.' : 'Operation failed.'),
        });
        setPhase('grid');
      });
    },
    [file, selectedPages, controller, t]
  );

  const cancel = useCallback(() => {
    setCancelling(true);
    controller().cancel();
  }, [controller]);

  const reset = useCallback(() => {
    setFile(null);
    setSelectedPages(new Set());
    setSplitResult(null);
    setSplitProgress(null);
    setErrorMsg(null);
    setPhase('upload');
  }, []);

  const splitSameFile = useCallback(() => {
    setSelectedPages(new Set());
    setSplitResult(null);
    setSplitProgress(null);
    setPhase('grid');
  }, []);

  if (!wasmOk) {
    return (
      <ToolStage>
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center text-ink">
          <p className="text-sm">{t.noWasm}</p>
          {desktopAppUrl && (
            <p className="mt-2 text-xs">
              <a href={desktopAppUrl} className="underline underline-offset-2 text-seal">
                {t.desktopAppLink}
              </a>
            </p>
          )}
        </div>
      </ToolStage>
    );
  }

  if (unavailable) {
    return (
      <ToolStage>
        <div role="alert" className="flex flex-1 min-h-0 flex-col items-center justify-center p-4 text-center text-ink">
          <p className="text-sm">{t.toolUnavailable}</p>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
            >
              {t.reloadPage}
            </button>
          </div>
        </div>
      </ToolStage>
    );
  }

  // The grid display
  const pages = file && file.pageCount > 0 ? Array.from({ length: file.pageCount }, (_, i) => i + 1) : [];

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFiles} onPreload={preload} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'grid' && file && (
        <div className="phase-enter flex flex-1 min-h-0 flex-col gap-2.5">
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-col min-w-0 flex-1">
              <div className="text-sm font-semibold overflow-x-auto whitespace-nowrap scrollbar-thin pr-2" title={file.file.name}>{file.file.name}</div>
              <p className="text-xs text-ink-muted">
                {fmt(t.splitPagesSelected, { selected: selectedPages.size, total: file.pageCount })}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="secondary" onClick={selectAll} className="text-xs h-8 px-3">{t.splitSelectAll}</Button>
              <Button variant="secondary" onClick={clearSelection} disabled={selectedPages.size === 0} className="text-xs h-8 px-3">{t.splitClear}</Button>
            </div>
          </div>

          <div className="grid flex-1 min-h-0 auto-rows-max grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 overflow-y-auto pr-1 content-start">
            {pages.map((page, i) => (
              <PageCard
                key={page}
                page={page}
                file={file.file}
                controller={controller()}
                isSelected={selectedPages.has(page)}
                onToggle={togglePage}
                index={i}
              />
            ))}
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5">
            <Button variant="ghost" onClick={reset} className="w-full justify-center text-xs sm:w-auto">
              {t.cancel}
            </Button>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => runSplit('extract')}
                disabled={selectedPages.size === 0}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 px-4 py-2 rounded-sm font-medium transition-colors bg-canvas text-ink border border-hairline hover:bg-buff/40 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:min-h-11 sm:w-auto"
              >
                <Scissors className="w-4 h-4 shrink-0" />
                <span className="text-sm">{t.splitExtract}</span>
              </button>
              <button
                type="button"
                onClick={() => runSplit('burst')}
                disabled={selectedPages.size === 0}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 px-4 py-2 rounded-sm font-medium transition-colors bg-seal text-on-seal hover:bg-seal-hover disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:min-h-11 sm:w-auto"
              >
                <FileArchive className="w-4 h-4 shrink-0" />
                <span className="text-sm">{t.splitBurst}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel
          label={
            splitProgress && file?.pageCount
              ? t.lang === 'tr'
                ? `${splitProgress.extractedPages} / ${splitProgress.totalSelected} sayfa işleniyor...`
                : `Processing page ${splitProgress.extractedPages} of ${splitProgress.totalSelected}...`
              : t.converting || (t.lang === 'tr' ? 'İşleniyor...' : 'Processing...')
          }
          progressPercent={
            splitProgress
              ? (splitProgress.extractedPages / splitProgress.totalSelected) * 100
              : 0
          }
          onCancel={cancel}
          cancelling={cancelling}
          cancelLabel={t.cancel || 'Cancel'}
          cancellingLabel={t.cancelling || 'Cancelling...'}
        />
      )}

      {phase === 'done' && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={{
            totalPages: splitResult?.totalPages ?? 1,
            succeeded: splitResult?.extractedPages ?? 1,
            failed: [],
            durationMs: 0,
            output: splitResult?.output,
            outputName: splitResult?.outputName,
            cancelled: false
          }}
          skipped={[]}
          crossLink={null}
          onDownload={() => { if (splitResult?.output) triggerDownload(splitResult.output, splitResult.outputName || 'split.pdf'); }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
