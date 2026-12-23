import { useCallback, useEffect, useState, useRef } from 'react';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';
import type { ExportResult } from '../core/types';
import { Aperture, X } from 'lucide-react';

type Phase = 'camera' | 'processing' | 'done';

export function ScanToPdfShell({ t = en }: { t?: Strings }) {
  const [phase, setPhase] = useState<Phase>('camera');
  const [toast, setToast] = useState<ToastData | null>(null);
  const [output, setOutput] = useState<ExportResult | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const controller = useRef<JobController | null>(null);

  const fail = useCallback(() => {
    setPhase('camera');
    setToast({ kind: 'error', message: t.lang === 'tr' ? 'PDF oluşturulamadı.' : 'Failed to create PDF.' });
  }, [t]);

  useEffect(() => {
    controller.current = new JobController({
      onFatal: fail,
      onScanToPdfDone: result => {
        if (!result.output || result.cancelled) return fail();
        setOutput(result);
        setPhase('done');
      },
    });
    return () => controller.current?.dispose();
  }, [fail]);

  const startCamera = async (signal: AbortSignal) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (signal.aborted) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      if (signal.aborted) return;
      setToast({ kind: 'error', message: t.lang === 'tr' ? 'Kamera izni reddedildi veya kamera kullanılamıyor.' : 'Camera access denied or not available.' });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (phase !== 'camera') return;
    const camera = new AbortController();
    void startCamera(camera.signal);
    return () => {
      camera.abort();
      stopCamera();
    };
  }, [phase]);

  const captureFrame = () => {
    if (!videoRef.current?.videoWidth || !videoRef.current.videoHeight || capturing) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0);
    
    setCapturing(true);
    canvas.toBlob(blob => {
      setCapturing(false);
      if (blob) {
        const file = new File([blob], `scanned_page_${images.length + 1}.jpg`, { type: 'image/jpeg' });
        setImages(prev => [...prev, file]);
      } else {
        fail();
      }
    }, 'image/jpeg', 0.9);
  };

  const generatePDF = () => {
    if (images.length === 0) return;
    setPhase('processing');
    void controller.current?.runScanToPdf(images, 'Scanned_Document.pdf').catch(fail);
  };

  const reset = () => {
    setImages([]);
    setOutput(null);
    setPhase('camera');
  };

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'camera' && (
        <>
          <div className="relative flex flex-1 min-h-[260px] w-full items-center justify-center overflow-hidden rounded-sm bg-[#000]">
            <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-contain" />
            <button
              onClick={captureFrame} disabled={capturing}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 flex h-12 w-12 items-center justify-center rounded-sm bg-[#fff] text-[#000] border border-hairline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
              aria-label={t.lang === 'tr' ? 'Yakala' : 'Capture'}
            >
              <Aperture className="h-6 w-6" />
            </button>
          </div>

          <div className="shrink-0 flex w-full flex-col gap-2">
            {images.length > 0 && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-hairline pt-2.5 text-sm">
                <span className="font-medium text-ink">
                  {t.lang === 'tr' ? `${images.length} sayfa yakalandı` : `${images.length} pages captured`}
                </span>
                <button
                  onClick={generatePDF} disabled={capturing}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-seal px-4 py-2 font-medium text-on-seal hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:min-h-11 sm:w-auto"
                >
                  {t.lang === 'tr' ? 'PDF Oluştur' : 'Create PDF'}
                </button>
              </div>
            )}
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || 'Generating PDF...'} />
      )}

      {phase === 'done' && output && (
        <ResultPanel
          t={t}
          result={output}
          onDownload={() => triggerDownload(output.output!, output.outputName!)}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}
