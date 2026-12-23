import { useCallback, useId, useRef, useState, useEffect } from 'react';
import { JobController } from '../app/JobController';
import { PDFDocument } from 'pdf-lib';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import { signPdf, type SignaturePlacement } from '../engine/signPdf';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { PenTool, Upload, Eraser, Check, Download, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';

type Phase = 'upload' | 'options' | 'processing' | 'done';
type SignMode = 'draw' | 'type' | 'upload';
type PageTarget = 'last' | 'first' | 'all' | 'custom';
type PositionPreset =
  | 'top-left' | 'top-center' | 'top-right'
  | 'center-left' | 'center' | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right'
  | 'custom';

interface Props {
  t?: Strings;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1];
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function SignShell({ t = en }: Props) {
  const typedNameId = useId();
  const isTr = t.lang === 'tr';
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string; pagesSigned: number } | null>(null);

  // Sign mode & options
  const [mode, setMode] = useState<SignMode>('draw');
  const [typedName, setTypedName] = useState('');
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [pageTarget, setPageTarget] = useState<PageTarget>('last');
  const [customPageNum, setCustomPageNum] = useState<number>(1);
  const [position, setPosition] = useState<PositionPreset>('bottom-right');
  const [customBox, setCustomBox] = useState<{
    xFrac: number;
    yFrac: number;
    widthFrac: number;
    heightFrac: number;
  }>({
    xFrac: 0.65,
    yFrac: 0.82,
    widthFrac: 0.28,
    heightFrac: 0.12,
  });
  const [totalPages, setTotalPages] = useState<number>(1);
  const [previewPageNum, setPreviewPageNum] = useState<number>(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState<boolean>(false);
  const [drawnDataUrl, setDrawnDataUrl] = useState<string | null>(null);
  const [isPlacingBox, setIsPlacingBox] = useState(false);

  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const boxDragRef = useRef<{
    kind: 'move' | 'resize';
    pointerId: number;
    startX: number;
    startY: number;
    startXFrac: number;
    startYFrac: number;
    startWFrac: number;
    startHFrac: number;
    rect: DOMRect;
  } | null>(null);
  // A drag/resize release always fires a native click on pointerup right after;
  // without this guard handlePreviewClick immediately re-centers the box on
  // the release point, making it look like the box "jumps" after every drop.
  const suppressNextClickRef = useRef(false);

  const controllerRef = useRef<JobController | null>(null);
  const getController = useCallback((): JobController => {
    if (!controllerRef.current) {
      controllerRef.current = new JobController({
        onInspect: (fileId, pageCount) => {
          setTotalPages(pageCount);
          setPreviewPageNum(pageCount);
        },
        onFatal: () => {
          setToast({
            kind: 'error',
            message: isTr
              ? 'İşleyici başarısız oldu: sayfayı yeniden yüklemeyi deneyin.'
              : 'Worker failed: try reloading the page.',
          });
        },
        onUnavailable: () => {
          setToast({
            kind: 'error',
            message: isTr
              ? 'Önizleme kullanılamıyor: işleyici devre dışı.'
              : 'Preview unavailable: worker disabled.',
          });
        },
      });
    }
    return controllerRef.current;
  }, [isTr]);

  useEffect(() => {
    return () => controllerRef.current?.dispose();
  }, []);

  // Load PDF metadata (page count) when file is selected
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    void getController().inspect('sign1', file);
  }, [file, getController]);

  // Load preview image for selected page
  useEffect(() => {
    if (!file) return;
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
  }, [file, previewPageNum, getController]);

  const startBoxPointer = (kind: 'move' | 'resize', e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const container = previewContainerRef.current;
    if (!container) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    boxDragRef.current = {
      kind,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startXFrac: customBox.xFrac,
      startYFrac: customBox.yFrac,
      startWFrac: customBox.widthFrac,
      startHFrac: customBox.heightFrac,
      rect: container.getBoundingClientRect(),
    };
    setIsPlacingBox(true);
  };

  const handleBoxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = boxDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();
    const deltaX = e.clientX - drag.startX;
    const deltaY = e.clientY - drag.startY;
    if (drag.kind === 'move') {
      const newXFrac = Math.max(0, Math.min(1 - drag.startWFrac, drag.startXFrac + deltaX / drag.rect.width));
      const newYFrac = Math.max(0, Math.min(1 - drag.startHFrac, drag.startYFrac + deltaY / drag.rect.height));
      setCustomBox((prev) => ({ ...prev, xFrac: newXFrac, yFrac: newYFrac }));
    } else {
      const newWFrac = Math.max(0.10, Math.min(0.85 - drag.startXFrac, drag.startWFrac + deltaX / drag.rect.width));
      const newHFrac = Math.max(0.05, Math.min(0.85 - drag.startYFrac, drag.startHFrac + deltaY / drag.rect.height));
      setCustomBox((prev) => ({ ...prev, widthFrac: newWFrac, heightFrac: newHFrac }));
    }
    setPosition('custom');
  };

  const endBoxPointer = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = boxDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    boxDragRef.current = null;
    setIsPlacingBox(false);
    if (!cancelled) {
      suppressNextClickRef.current = true;
    }
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const clickXFrac = (e.clientX - rect.left) / rect.width;
    const clickYFrac = (e.clientY - rect.top) / rect.height;
    const xFrac = Math.max(0, Math.min(1 - customBox.widthFrac, clickXFrac - customBox.widthFrac / 2));
    const yFrac = Math.max(0, Math.min(1 - customBox.heightFrac, clickYFrac - customBox.heightFrac / 2));
    setCustomBox((prev) => ({ ...prev, xFrac, yFrac }));
    setPosition('custom');
  };

  // CSS background crop trick: shows the horizontal band of the page at the
  // amber box's vertical position, as a tracing reference. Scale is uniform
  // (driven by heightFrac only, same factor on both axes) so the crop never
  // stretches/distorts — unlike cropping independently to widthFrac x heightFrac.
  const guideBackgroundStyle: React.CSSProperties | undefined = previewUrl
    ? (() => {
        const bgWidth = (1 / Math.max(0.01, customBox.widthFrac)) * 100;
        const bgHeight = (1 / Math.max(0.01, customBox.heightFrac)) * 100;
        const posX = Math.max(0, Math.min(100, (customBox.xFrac / Math.max(0.0001, 1 - customBox.widthFrac)) * 100));
        const posY = Math.max(0, Math.min(100, (customBox.yFrac / Math.max(0.0001, 1 - customBox.heightFrac)) * 100));
        return {
          backgroundImage: `url(${previewUrl})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: `${bgWidth}% ${bgHeight}%`,
          backgroundPosition: `${posX}% ${posY}%`,
        };
      })()
    : undefined;

  const handleSelectPreset = (id: PositionPreset) => {
    setPosition(id);
    let xFrac = 0.65;
    let yFrac = 0.82;
    if (id.includes('left')) xFrac = 0.07;
    else if (id.includes('center') && id !== 'center-left' && id !== 'center-right') xFrac = 0.36;
    else xFrac = 0.65;

    if (id.startsWith('top')) yFrac = 0.05;
    else if (id.startsWith('center')) yFrac = 0.44;
    else yFrac = 0.82;
    setCustomBox((prev) => ({ ...prev, xFrac, yFrac }));
  };

  // Drawing canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const addFile = useCallback((incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setToast({ kind: 'error', message: t.notPdf });
      return;
    }
    setFile(f);
    setPhase('options');
  }, [t]);

  // Handle uploaded image preview
  useEffect(() => {
    if (!uploadedImage) {
      setUploadedPreview(null);
      return;
    }
    const url = URL.createObjectURL(uploadedImage);
    setUploadedPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadedImage]);

  // Canvas Drawing Handlers
  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#171718'; // Wada ink dark
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      setDrawnDataUrl(canvas.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setDrawnDataUrl(null);
  };

  const generateSignatureBytes = async (): Promise<Uint8Array | null> => {
    if (mode === 'draw') {
      if (!hasDrawn || !canvasRef.current) return null;
      const dataUrl = canvasRef.current.toDataURL('image/png');
      return dataUrlToUint8Array(dataUrl);
    }

    if (mode === 'type') {
      if (!typedName.trim()) return null;
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = 'italic 72px Georgia, serif';
      ctx.fillStyle = '#171718';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(typedName.trim(), canvas.width / 2, canvas.height / 2);

      const dataUrl = canvas.toDataURL('image/png');
      return dataUrlToUint8Array(dataUrl);
    }

    if (mode === 'upload') {
      if (!uploadedImage) return null;
      const buffer = await uploadedImage.arrayBuffer();
      return new Uint8Array(buffer);
    }

    return null;
  };

  const handleSign = async () => {
    if (!file) return;

    const signatureBytes = await generateSignatureBytes();
    if (!signatureBytes || signatureBytes.length === 0) {
      setToast({
        kind: 'error',
        message: t.lang === 'tr'
          ? 'Lütfen önce bir imza oluşturun veya yükleyin.'
          : 'Please draw, type, or upload a signature first.',
      });
      return;
    }

    setIsProcessing(true);
    setPhase('processing');

    try {
      await new Promise((r) => setTimeout(r, 50));

      const pageIndex =
        pageTarget === 'first'
          ? 0
          : pageTarget === 'all'
          ? -2
          : pageTarget === 'custom'
          ? Math.max(0, (customPageNum || 1) - 1)
          : -1;
      const placement: SignaturePlacement = {
        pageIndex,
        xFrac: customBox.xFrac,
        yFrac: customBox.yFrac,
        widthFrac: customBox.widthFrac,
        heightFrac: customBox.heightFrac,
      };

      const res = await signPdf(file, {
        signatureBytes,
        placements: [placement],
      });

      setOutput({
        blob: res.output,
        name: res.outputName,
        pagesSigned: res.pagesSigned,
      });
      setPhase('done');
    } catch (err: any) {
      console.error('Sign PDF failed:', err);
      setToast({
        kind: 'error',
        message: err?.message === 'ENCRYPTED_PDF_UNSUPPORTED'
          ? (t.lang === 'tr' ? 'Şifreli PDF dosyaları desteklenmiyor.' : 'Encrypted PDF files are not supported.')
          : (t.lang === 'tr' ? 'PDF imzalanamadı, dosya bozuk olabilir.' : 'Failed to sign PDF, file may be corrupted.'),
      });
      setPhase('options');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = useCallback(() => {
    setFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
  }, []);

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'options' && file && (
        <div className="phase-enter flex flex-1 min-h-0 flex-col gap-2.5">
          {/* Compact File + Mode Header */}
          <div className="shrink-0 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <PenTool className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
              <div className="truncate text-sm font-medium text-ink" title={file.name}>{file.name}</div>
              <span className="shrink-0 text-xs font-mono text-ink-muted">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
            <div className="shrink-0 grid w-full grid-cols-2 gap-1 rounded-sm border border-hairline bg-buff/35 p-0.5 sm:w-auto">
              <button
                type="button"
                onClick={() => setMode('draw')}
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xs px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                  mode === 'draw'
                    ? 'bg-surface text-seal border border-hairline'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>{isTr ? 'Çiz' : 'Draw'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('upload')}
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xs px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                  mode === 'upload'
                    ? 'bg-surface text-seal border border-hairline'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{t.lang === 'tr' ? 'Yükle' : 'Upload'}</span>
              </button>
            </div>
          </div>

          {/* Scrollable Workspace */}
          <div className="flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto pr-1">
            {/* Signature Input Container */}
            <div className="flex flex-col gap-2 rounded-sm border border-hairline bg-canvas p-3">
              {mode === 'draw' && (
                <div className="flex flex-col gap-1.5">
                  <div
                    className="relative flex justify-center rounded-sm border border-dashed border-hairline bg-[#fff] overflow-hidden mx-auto w-full"
                    style={{
                      aspectRatio: `${Math.max(0.01, customBox.widthFrac)} / ${Math.max(0.01, customBox.heightFrac * 1.414)}`,
                      maxHeight: '160px',
                      minHeight: '110px',
                    }}
                  >
                    {guideBackgroundStyle && (
                      <div
                        className="absolute inset-0 opacity-30 pointer-events-none"
                        style={guideBackgroundStyle}
                      />
                    )}
                    <canvas
                      ref={canvasRef}
                      width={800}
                      height={200}
                      onPointerDown={startDrawing}
                      onPointerMove={draw}
                      onPointerUp={stopDrawing}
                      onPointerLeave={stopDrawing}
                      className="relative w-full h-full cursor-crosshair touch-none block"
                    />
                  </div>
                  <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-ink-muted">
                    <span>{t.lang === 'tr' ? 'İmzanızı yukarıdaki alana çizin (soluk yazı, imza atılacak konumdur)' : 'Draw your signature here: the faint text shows where it will land'}</span>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="flex min-h-11 shrink-0 items-center gap-1 px-2 text-seal hover:underline"
                    >
                      <Eraser className="h-3 w-3" />
                      <span>{t.lang === 'tr' ? 'Temizle' : 'Clear'}</span>
                    </button>
                  </div>
                </div>
              )}

              {mode === 'type' && (
                <div className="flex flex-col gap-2">
                  <label htmlFor={typedNameId} className="text-xs font-medium text-ink-muted">
                    {isTr ? 'İmza metni' : 'Signature text'}
                  </label>
                  <input
                    id={typedNameId}
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder={isTr ? 'Adınızı veya ünvanınızı yazın...' : 'Type your name or title...'}
                    className="w-full rounded-sm border border-hairline bg-surface p-2 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                  />
                  {typedName.trim() ? (
                    <div className="relative flex h-20 items-center justify-center rounded-sm border border-dashed border-seal/50 bg-[#fff] p-3 overflow-hidden">
                      {guideBackgroundStyle && (
                        <div
                          className="absolute inset-0 opacity-30 pointer-events-none"
                          style={guideBackgroundStyle}
                        />
                      )}
                      <span className="relative font-serif italic text-3xl text-[#171718] select-none">
                        {typedName.trim()}
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-20 items-center justify-center rounded-xs border border-dashed border-hairline text-xs text-ink-muted">
                      {t.lang === 'tr' ? 'İmza önizlemesi burada görünecek' : 'Signature preview will appear here'}
                    </div>
                  )}
                </div>
              )}

              {mode === 'upload' && (
                <div className="flex flex-col gap-2">
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border border-dashed border-hairline p-4 text-center hover:border-seal">
                    <Upload className="h-5 w-5 text-ink-muted" />
                    <span className="text-sm font-medium">
                      {t.lang === 'tr' ? 'İmza görseli seçin (PNG / JPG)' : 'Select signature image (PNG / JPG)'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setUploadedImage(e.target.files[0]);
                        }
                      }}
                      className="sr-only"
                    />
                  </label>
                  {uploadedPreview && (
                    <div className="flex flex-col items-center gap-2">
                      <img
                        src={uploadedPreview}
                        alt={isTr ? 'İmza önizlemesi' : 'Signature Preview'}
                        className="max-h-20 rounded-sm border border-hairline bg-[#fff] p-2"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Live Page Preview & Signature Placement */}
            <div className="flex flex-col gap-2 rounded-sm border border-hairline bg-canvas p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  {t.lang === 'tr' ? 'Canlı Sayfa Önizleme & Konum Belirleme' : 'Live Page Preview & Signature Placement'}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    disabled={previewPageNum <= 1}
                    onClick={() => {
                      setPreviewPageNum((p) => Math.max(1, p - 1));
                      setPageTarget('custom');
                      setCustomPageNum((p) => Math.max(1, p - 1));
                    }}
                  >
                    &larr;
                  </Button>
                  <span className="text-xs font-medium">
                    {t.lang === 'tr' ? `Sayfa ${previewPageNum} / ${totalPages}` : `Page ${previewPageNum} / ${totalPages}`}
                  </span>
                  <Button
                    variant="ghost"
                    disabled={previewPageNum >= totalPages}
                    onClick={() => {
                      setPreviewPageNum((p) => Math.min(totalPages, p + 1));
                      setPageTarget('custom');
                      setCustomPageNum((p) => Math.min(totalPages, p + 1));
                    }}
                  >
                    &rarr;
                  </Button>
                </div>
              </div>

              <div className="relative flex justify-center bg-surface rounded-sm border border-hairline p-2 overflow-auto min-h-[200px]">
                {isLoadingPreview && previewUrl && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/40 text-xs text-canvas font-medium">
                    {isTr ? 'Sayfa önizlemesi yükleniyor...' : 'Loading page preview...'}
                  </div>
                )}
                {previewUrl ? (
                  <div
                    ref={previewContainerRef}
                    role="button"
                    tabIndex={0}
                    aria-label={isTr ? 'İmza konumu seçmek için tıklayın' : 'Click to place signature on page preview'}
                    className="relative cursor-crosshair border border-hairline bg-[#fff] select-none inline-block max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    onClick={handlePreviewClick}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectPreset('bottom-right');
                      }
                    }}
                  >
                    <img src={previewUrl} alt={isTr ? 'PDF sayfa önizlemesi' : 'PDF Page Preview'} className="max-h-[300px] w-auto block pointer-events-none" />
                    {/* Floating Signature Stamp Overlay (Draggable & Resizable, NO TEXT) */}
                    <div
                      className={`absolute rounded-md flex items-center justify-center cursor-move select-none touch-none transition-colors ${
                        isPlacingBox
                          ? 'border-2 border-seal bg-seal/10 z-10'
                          : 'border border-seal/60 bg-transparent hover:border-seal'
                      }`}
                      style={{
                        left: `${customBox.xFrac * 100}%`,
                        top: `${customBox.yFrac * 100}%`,
                        width: `${customBox.widthFrac * 100}%`,
                        height: `${customBox.heightFrac * 100}%`,
                      }}
                      onPointerDown={(e) => startBoxPointer('move', e)}
                      onPointerMove={handleBoxPointerMove}
                      onPointerUp={(e) => endBoxPointer(e, false)}
                      onPointerCancel={(e) => endBoxPointer(e, true)}
                    >
                      {/* Dynamic Signature Display (drawn or uploaded) */}
                      <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-md p-0 pointer-events-none">
                        {mode === 'draw' && (
                          drawnDataUrl ? (
                            <img src={drawnDataUrl} alt={isTr ? 'İmza önizlemesi' : 'Signature Preview'} className="w-full h-full object-fill" />
                          ) : (
                            <PenTool className="w-6 h-6 text-seal" />
                          )
                        )}
                        {mode === 'upload' && (
                          uploadedPreview ? (
                            <img src={uploadedPreview} alt={isTr ? 'İmza önizlemesi' : 'Signature Preview'} className="max-w-full max-h-full object-contain" />
                          ) : (
                            <Upload className="w-6 h-6 text-seal" />
                          )
                        )}
                      </div>

                      {/* Resize Handle at Bottom-Right corner (44x44px touch target) */}
                      <div
                        className="absolute -right-4 -bottom-4 h-11 w-11 cursor-se-resize flex items-center justify-center touch-none z-10"
                        onPointerDown={(e) => startBoxPointer('resize', e)}
                        onPointerMove={handleBoxPointerMove}
                        onPointerUp={(e) => endBoxPointer(e, false)}
                        onPointerCancel={(e) => endBoxPointer(e, true)}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-seal border-2 border-surface" />
                      </div>
                    </div>
                  </div>
                ) : isLoadingPreview ? (
                  <div className="flex items-center justify-center text-xs text-ink-muted min-h-[160px]" aria-live="polite">
                    {isTr ? 'Sayfa önizlemesi yükleniyor...' : 'Loading page preview...'}
                  </div>
                ) : (
                  <div className="flex items-center justify-center text-xs text-ink-muted min-h-[160px]">
                    {isTr ? 'Önizleme hazırlanamadı' : 'Preview not available'}
                  </div>
                )}
              </div>
              <span className="text-xs text-center text-ink-muted">
                {isTr
                  ? 'İpucu: İmza kutucuğunu sürükleyip taşıyabilir, sağ alt köşesinden boyutunu değiştirebilir veya sayfada herhangi bir yere dokunabilirsiniz.'
                  : 'Tip: Drag to move the signature box, resize it from the bottom-right corner, or tap anywhere on the page preview.'}
              </span>
            </div>

            {/* Placement & Page Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex flex-col gap-2 rounded-sm border border-hairline bg-canvas p-3">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Sayfa seçimi' : 'Target pages'}
                </span>
                <div className="flex flex-col gap-1">
                  <label className="flex min-h-11 items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="pageTarget"
                      checked={pageTarget === 'last'}
                      onChange={() => setPageTarget('last')}
                      className="accent-seal"
                    />
                    <span>{t.lang === 'tr' ? 'Son Sayfa (Varsayılan)' : 'Last Page (Default)'}</span>
                  </label>
                  <label className="flex min-h-11 items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="pageTarget"
                      checked={pageTarget === 'first'}
                      onChange={() => setPageTarget('first')}
                      className="accent-seal"
                    />
                    <span>{t.lang === 'tr' ? 'İlk Sayfa' : 'First Page'}</span>
                  </label>
                  <label className="flex min-h-11 items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="pageTarget"
                      checked={pageTarget === 'all'}
                      onChange={() => setPageTarget('all')}
                      className="accent-seal"
                    />
                    <span>{t.lang === 'tr' ? 'Tüm Sayfalar' : 'All Pages'}</span>
                  </label>
                  <label className="flex min-h-11 items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="pageTarget"
                      checked={pageTarget === 'custom'}
                      onChange={() => setPageTarget('custom')}
                      className="accent-seal"
                    />
                    <span>{t.lang === 'tr' ? 'Belirli Bir Sayfa...' : 'Custom Page...'}</span>
                  </label>

                  {pageTarget === 'custom' && (
                    <div className="flex items-center gap-2 pl-5">
                      <span className="text-xs text-ink-muted">
                        {t.lang === 'tr' ? 'Sayfa Numarası:' : 'Page No:'}
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={customPageNum}
                        onChange={(e) => setCustomPageNum(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 min-h-11 sm:min-h-8 rounded-sm border border-hairline bg-surface px-2 py-1 text-base sm:text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded-sm border border-hairline bg-canvas p-3">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'İmza konumu' : 'Signature position'}
                </span>
                <div className="grid grid-cols-3 gap-1.5 flex-1">
                  {(
                    [
                      { id: 'top-left', tr: 'Sol Üst', en: 'Top Left' },
                      { id: 'top-center', tr: 'Orta Üst', en: 'Top Center' },
                      { id: 'top-right', tr: 'Sağ Üst', en: 'Top Right' },
                      { id: 'center-left', tr: 'Sol Orta', en: 'Center Left' },
                      { id: 'center', tr: 'Tam Orta', en: 'Center' },
                      { id: 'center-right', tr: 'Sağ Orta', en: 'Center Right' },
                      { id: 'bottom-left', tr: 'Sol Alt', en: 'Bottom Left' },
                      { id: 'bottom-center', tr: 'Orta Alt', en: 'Bottom Center' },
                      { id: 'bottom-right', tr: 'Sağ Alt', en: 'Bottom Right' },
                    ] as const
                  ).map((item) => {
                    const active = position === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectPreset(item.id)}
                        className={`flex min-h-11 flex-col items-center justify-center rounded-sm border px-2 py-2 text-center text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          active
                            ? 'border-seal bg-buff/60 text-ink font-semibold'
                            : 'border-hairline bg-surface text-ink-muted hover:border-seal hover:text-ink'
                        }`}
                      >
                        <span>{isTr ? item.tr : item.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="ghost" onClick={reset} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11 text-xs">
              {t.cancel}
            </Button>
            <Button onClick={handleSign} disabled={isProcessing} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {t.lang === 'tr' ? 'PDF İmzala' : 'Sign PDF'}
            </Button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || 'Processing...'} />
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
          onDownload={() => { if (output) triggerDownload(output.blob, output.name); }}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
