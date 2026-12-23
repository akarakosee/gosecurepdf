import { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { JobController } from '../app/JobController';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import { toArrayBuffer } from '../core/bytes';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Crop, Check, Download, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function CropShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);

  const [totalPages, setTotalPages] = useState(1);
  const [previewPageNum, setPreviewPageNum] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState<boolean>(false);

  // Crop box state (fractions 0 to 1)
  const [cropBox, setCropBox] = useState({ xFrac: 0.1, yFrac: 0.1, widthFrac: 0.8, heightFrac: 0.8 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<string | null>(null); // 'tl', 'tr', 'bl', 'br', or null

  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{
    mode: 'move' | 'tl' | 'tr' | 'bl' | 'br';
    pointerId: number;
    x: number;
    y: number;
    box: typeof cropBox;
  } | null>(null);

  const controllerRef = useRef<JobController | null>(null);
  const getController = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onInspect: (fileId, pageCount) => {
          setTotalPages(pageCount);
          setPreviewPageNum(1); // Default to first page
        },
        onFatal: () => {
          setToast({ kind: 'error', message: t.toolUnavailable });
        },
        onUnavailable: () => {
          setToast({ kind: 'error', message: t.toolUnavailable });
        },
      });
    }
    return controllerRef.current;
  }, []);

  useEffect(() => {
    return () => controllerRef.current?.dispose();
  }, []);

  const addFile = useCallback(async (incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    const rejection = await validatePdfFile(f);
    if (rejection) {
      setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    setFile(f);
    void getController().inspect('crop1', f);
    setPhase('options');
  }, [t, getController]);

  // Load preview image
  useEffect(() => {
    if (!file || phase !== 'options') return;
    let active = true;
    setIsLoadingPreview(true);
    getController()
      .previewPage(file, previewPageNum, 400)
      .then((blob) => {
        if (active) {
          const url = URL.createObjectURL(blob);
          setPreviewUrl(url);
          setIsLoadingPreview(false);
        }
      })
      .catch(() => {
        if (active) setIsLoadingPreview(false);
      });
    return () => { active = false; };
  }, [file, previewPageNum, phase, getController]);

  // --- Drag and Resize Logic (Pointer Events) ---
  const getPointerFrac = (clientX: number, clientY: number) => {
    if (!previewContainerRef.current) return { xFrac: 0, yFrac: 0 };
    const rect = previewContainerRef.current.getBoundingClientRect();
    const xFrac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const yFrac = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    return { xFrac, yFrac };
  };

  const handleBoxPointerDown = (
    mode: 'move' | 'tl' | 'tr' | 'bl' | 'br',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const { xFrac, yFrac } = getPointerFrac(e.clientX, e.clientY);
    dragStartRef.current = { mode, pointerId: e.pointerId, x: xFrac, y: yFrac, box: { ...cropBox } };
    if (mode === 'move') setIsDragging(true);
    else setIsResizing(mode);
  };

  const handleBoxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();

    const { xFrac, yFrac } = getPointerFrac(e.clientX, e.clientY);
    const dx = xFrac - drag.x;
    const dy = yFrac - drag.y;
    const startBox = drag.box;

    if (drag.mode === 'move') {
      const newX = Math.max(0, Math.min(1 - startBox.widthFrac, startBox.xFrac + dx));
      const newY = Math.max(0, Math.min(1 - startBox.heightFrac, startBox.yFrac + dy));
      setCropBox((prev) => ({ ...prev, xFrac: newX, yFrac: newY }));
    } else {
      let newX = startBox.xFrac;
      let newY = startBox.yFrac;
      let newW = startBox.widthFrac;
      let newH = startBox.heightFrac;

      if (drag.mode.includes('l')) {
        const delta = Math.max(-startBox.xFrac, Math.min(startBox.widthFrac - 0.05, dx));
        newX += delta;
        newW -= delta;
      }
      if (drag.mode.includes('r')) {
        newW = Math.max(0.05, Math.min(1 - startBox.xFrac, startBox.widthFrac + dx));
      }
      if (drag.mode.includes('t')) {
        const delta = Math.max(-startBox.yFrac, Math.min(startBox.heightFrac - 0.05, dy));
        newY += delta;
        newH -= delta;
      }
      if (drag.mode.includes('b')) {
        newH = Math.max(0.05, Math.min(1 - startBox.yFrac, startBox.heightFrac + dy));
      }

      setCropBox({ xFrac: newX, yFrac: newY, widthFrac: newW, heightFrac: newH });
    }
  };

  const handleBoxPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
    setIsDragging(false);
    setIsResizing(null);
  };

  const processPdf = async () => {
    if (!file) return;
    setIsProcessing(true);
    setPhase('processing');

    try {
      await new Promise((r) => setTimeout(r, 50));
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPages();

      pages.forEach((page) => {
        const { width, height } = page.getSize();
        
        // pdf-lib's origin is bottom-left
        const x = cropBox.xFrac * width;
        const y = (1 - cropBox.yFrac - cropBox.heightFrac) * height;
        const w = cropBox.widthFrac * width;
        const h = cropBox.heightFrac * height;

        page.setCropBox(x, y, w, h);
        page.setMediaBox(x, y, w, h);
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([toArrayBuffer(pdfBytes)], { type: 'application/pdf' });
      const newName = file.name.replace(/\.pdf$/i, '') + '-cropped.pdf';
      setOutput({ blob, name: newName });
      setPhase('done');
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('encrypted') || err?.message?.includes('password')) {
        setToast({ kind: 'error', message: t.lang === 'tr' ? 'Bu belge şifreli. Önce kilidini açmalısınız.' : 'This document is encrypted. Please unlock it first.' });
      } else {
        setToast({ kind: 'error', message: t.corruptFile });
      }
      setPhase('options');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (output) triggerDownload(output.blob, output.name);
  };

  const reset = () => {
    setFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
    setCropBox({ xFrac: 0.1, yFrac: 0.1, widthFrac: 0.8, heightFrac: 0.8 });
    setPreviewPageNum(1);
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone hasFiles={false} onFiles={addFile} multiple={false} accept=".pdf" t={t} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'options' && (
        <div className="flex flex-1 min-h-0 flex-col gap-2.5">
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
            <span className="min-w-0 flex-1 text-xs font-medium text-ink-muted">
              {t.lang === 'tr'
                ? 'Köşeleri sürükleyerek kırpma alanını boyutlandırın veya içinden sürükleyerek taşıyın.'
                : 'Drag corners to resize the crop area, or drag inside to move it.'}
            </span>
            <div className="shrink-0 flex items-center gap-1.5">
              <Button
                variant="ghost"
                disabled={previewPageNum <= 1}
                aria-label={t.pageNavPrevious}
                onClick={() => setPreviewPageNum((p) => Math.max(1, p - 1))}
              >
                &larr;
              </Button>
              <span className="text-xs font-medium text-ink tabular-nums">
                {previewPageNum} / {totalPages}
              </span>
              <Button
                variant="ghost"
                disabled={previewPageNum >= totalPages}
                aria-label={t.pageNavNext}
                onClick={() => setPreviewPageNum((p) => Math.min(totalPages, p + 1))}
              >
                &rarr;
              </Button>
            </div>
          </div>

          <div className="relative flex flex-1 min-h-0 items-center justify-center overflow-hidden rounded-sm border border-hairline bg-canvas p-2">
            {isLoadingPreview && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-canvas/80 text-xs font-medium text-ink">
                {t.pageLoading}
              </div>
            )}
            {previewUrl ? (
              <div
                ref={previewContainerRef}
                className="relative flex h-fit max-h-full max-w-full touch-none select-none border border-hairline bg-[#FFFFFF]"
              >
                <img src={previewUrl} alt={t.lang === 'tr' ? 'PDF sayfa önizlemesi' : 'PDF Page Preview'} className="pointer-events-none block max-h-[296px] w-auto max-w-full object-contain" draggable={false} />

                <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                  <div className="pointer-events-none absolute inset-0" style={{
                    boxShadow: '0 0 0 9999px rgba(23,23,24,0.45)',
                    clipPath: `polygon(
                      0% 0%, 0% 100%, ${cropBox.xFrac * 100}% 100%, ${cropBox.xFrac * 100}% ${cropBox.yFrac * 100}%, 
                      ${(cropBox.xFrac + cropBox.widthFrac) * 100}% ${cropBox.yFrac * 100}%, ${(cropBox.xFrac + cropBox.widthFrac) * 100}% ${(cropBox.yFrac + cropBox.heightFrac) * 100}%, 
                      ${cropBox.xFrac * 100}% ${(cropBox.yFrac + cropBox.heightFrac) * 100}%, ${cropBox.xFrac * 100}% 100%, 100% 100%, 100% 0%
                    )`
                  }} />
                </div>

                <div
                  className="absolute z-20 cursor-move touch-none"
                  style={{
                    left: `${cropBox.xFrac * 100}%`,
                    top: `${cropBox.yFrac * 100}%`,
                    width: `${cropBox.widthFrac * 100}%`,
                    height: `${cropBox.heightFrac * 100}%`,
                    border: '2px dashed #C24514',
                  }}
                  onPointerDown={(e) => handleBoxPointerDown('move', e)}
                  onPointerMove={handleBoxPointerMove}
                  onPointerUp={handleBoxPointerUp}
                  onPointerCancel={handleBoxPointerUp}
                >
                  <div
                    className="absolute -left-5 -top-5 flex h-11 w-11 cursor-nwse-resize items-center justify-center touch-none"
                    onPointerDown={(e) => handleBoxPointerDown('tl', e)}
                    onPointerMove={handleBoxPointerMove}
                    onPointerUp={handleBoxPointerUp}
                    onPointerCancel={handleBoxPointerUp}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-surface bg-seal" />
                  </div>
                  <div
                    className="absolute -right-5 -top-5 flex h-11 w-11 cursor-nesw-resize items-center justify-center touch-none"
                    onPointerDown={(e) => handleBoxPointerDown('tr', e)}
                    onPointerMove={handleBoxPointerMove}
                    onPointerUp={handleBoxPointerUp}
                    onPointerCancel={handleBoxPointerUp}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-surface bg-seal" />
                  </div>
                  <div
                    className="absolute -bottom-5 -left-5 flex h-11 w-11 cursor-nesw-resize items-center justify-center touch-none"
                    onPointerDown={(e) => handleBoxPointerDown('bl', e)}
                    onPointerMove={handleBoxPointerMove}
                    onPointerUp={handleBoxPointerUp}
                    onPointerCancel={handleBoxPointerUp}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-surface bg-seal" />
                  </div>
                  <div
                    className="absolute -bottom-5 -right-5 flex h-11 w-11 cursor-nwse-resize items-center justify-center touch-none"
                    onPointerDown={(e) => handleBoxPointerDown('br', e)}
                    onPointerMove={handleBoxPointerMove}
                    onPointerUp={handleBoxPointerUp}
                    onPointerCancel={handleBoxPointerUp}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-surface bg-seal" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center text-xs text-ink-muted">
                {t.lang === 'tr' ? 'Önizleme hazırlanamadı' : 'Preview not available'}
              </div>
            )}
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-ink-muted sm:truncate">
              {t.lang === 'tr'
                ? 'Seçtiğiniz alan belgedeki tüm sayfalara uygulanır.'
                : 'Selected crop area applies to all pages.'}
            </span>
            <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <Button variant="ghost" onClick={reset} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
                {t.cancel}
              </Button>
              <Button onClick={processPdf} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
                <Crop aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                {t.lang === 'tr' ? 'PDF Kırp' : 'Crop PDF'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.lang === 'tr' ? 'PDF kırpılıyor...' : 'Cropping PDF...'} />
      )}

      {phase === 'done' && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={{
            totalPages: 1,
            succeeded: 1,
            failed: [],
            durationMs: 0,
            output: output?.blob,
            outputName: output?.name,
            cancelled: false
          }}
          skipped={[]}
          crossLink={null}
          onDownload={handleDownload}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
