import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';
import { Palette, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

interface ColorPreset {
  id: string;
  nameTr: string;
  nameEn: string;
  hex: string;
  textColor: string;
}

const PRESETS: ColorPreset[] = [
  {
    id: 'sepia',
    nameTr: 'Sıcak Sepya',
    nameEn: 'Warm Sepia',
    hex: '#F4ECD8',
    textColor: '#2E2211',
  },
  {
    id: 'mint',
    nameTr: 'Göz Koruma Yeşili',
    nameEn: 'Eye-Care Mint',
    hex: '#E8F5E9',
    textColor: '#15361B',
  },
  {
    id: 'blue',
    nameTr: 'Pastel Mavi',
    nameEn: 'Soft Blue',
    hex: '#E3F2FD',
    textColor: '#0D274D',
  },
  {
    id: 'cream',
    nameTr: 'Krem & Fildişi',
    nameEn: 'Cream & Ivory',
    hex: '#FFF9E6',
    textColor: '#332914',
  },
  {
    id: 'rose',
    nameTr: 'Gül Kurusu',
    nameEn: 'Soft Rose',
    hex: '#FCE4EC',
    textColor: '#3E1825',
  },
  {
    id: 'dark',
    nameTr: 'Gece Modu',
    nameEn: 'Dark Mode',
    hex: '#1E1E1E',
    textColor: '#FFFFFF',
  },
];

export function ChangeBackgroundShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const controller = useRef<JobController | null>(null);

  const [hexColor, setHexColor] = useState<string>('#F4ECD8');
  const [customInput, setCustomInput] = useState<string>('#F4ECD8');
  const [activePreset, setActivePreset] = useState<string>('sepia');

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewPageNum, setPreviewPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const cacheRef = useRef<Map<number, string>>(new Map());

  const isTr = t.lang === 'tr';
  const colorPickerId = useId();
  const hexInputId = useId();

  useEffect(() => {
    controller.current = new JobController({
      onFileError: (_, msg) => {
        setToast({ kind: 'error', message: msg === 'encrypted' ? t.encryptedFile : t.corruptFile });
        setErrorMsg(null);
        setPhase('upload');
      },
      onChangeBgDone: (result) => {
        if (result.succeeded > 0 && result.output) {
          setOutput({ blob: result.output, name: result.outputName! });
          setPhase('done');
        } else {
          setErrorMsg(null);
          const errMsg = isTr ? 'Arka plan rengi uygulanamadı. Lütfen dosyayı kontrol ediniz.' : 'Failed to apply background color.';
          setErrorMsg(errMsg);
          setToast({ kind: 'error', message: errMsg });
          setPhase('done');
        }
      }
    });
    return () => {
      controller.current?.dispose();
    };
  }, [t, isTr]);

  const addFile = useCallback(async (incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    const rejection = await validatePdfFile(f);
    if (rejection) {
      setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    try {
      const buf = await f.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
      setTotalPages(Math.max(1, pdfDoc.getPageCount()));
    } catch {
      setTotalPages(1);
    }
    setFile(f);
    setPreviewPageNum(1);
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setPhase('options');
  }, [t]);

  // Page preview with prefetching
  useEffect(() => {
    if (!file || phase !== 'options') return;
    let active = true;

    const cached = cacheRef.current.get(previewPageNum);
    if (cached) {
      setPreviewUrl(cached);
      setIsPreviewLoading(false);
    } else {
      setIsPreviewLoading(true);
      controller.current?.previewPage(file, previewPageNum, 140)
        .then((blob) => {
          if (!active) return;
          const u = URL.createObjectURL(blob);
          cacheRef.current.set(previewPageNum, u);
          setPreviewUrl(u);
        })
        .catch((err) => {
          console.error('Preview error:', err);
          if (previewPageNum > 1 && active) setPreviewPageNum(p => Math.max(1, p - 1));
        })
        .finally(() => {
          if (active) setIsPreviewLoading(false);
        });
    }

    for (const neighbour of [previewPageNum - 1, previewPageNum + 1]) {
      if (neighbour < 1 || neighbour > totalPages || cacheRef.current.has(neighbour)) continue;
      controller.current?.previewPage(file, neighbour, 140)
        .then((blob) => {
          if (!cacheRef.current.has(neighbour)) {
            cacheRef.current.set(neighbour, URL.createObjectURL(blob));
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [file, previewPageNum, totalPages, phase]);

  const handleSelectPreset = (preset: ColorPreset) => {
    setActivePreset(preset.id);
    setHexColor(preset.hex);
    setCustomInput(preset.hex);
  };

  const handlePickerChange = (val: string) => {
    const upper = val.toUpperCase();
    setHexColor(upper);
    setCustomInput(upper);
    const found = PRESETS.find(p => p.hex.toLowerCase() === upper.toLowerCase());
    setActivePreset(found ? found.id : 'custom');
  };

  const handleTextInputChange = (raw: string) => {
    setCustomInput(raw);
    let clean = raw.trim();
    if (!clean.startsWith('#')) clean = '#' + clean;
    if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(clean)) {
      let fullHex = clean;
      if (clean.length === 4) {
        fullHex = '#' + clean[1] + clean[1] + clean[2] + clean[2] + clean[3] + clean[3];
      }
      const upper = fullHex.toUpperCase();
      setHexColor(upper);
      const found = PRESETS.find(p => p.hex.toLowerCase() === upper.toLowerCase());
      setActivePreset(found ? found.id : 'custom');
    }
  };

  const reset = useCallback(() => {
    cacheRef.current.forEach(u => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
    setPreviewPageNum(1);
    setTotalPages(1);
    setHexColor('#F4ECD8');
    setCustomInput('#F4ECD8');
    setActivePreset('sepia');
  }, []);

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && !file && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <div className="shrink-0">
            <PrivacyLine t={t} />
          </div>
        </>
      )}

      {phase === 'options' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex min-h-0 flex-col gap-2.5 overflow-y-auto pr-1">
              <div className="flex min-w-0 items-center justify-between gap-2 border-b border-hairline pb-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                    <Palette aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 truncate text-sm font-medium text-ink" title={file.name}>
                    {file.name}
                  </div>
                </div>
                <span className="shrink-0 rounded-xs border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-xs font-medium text-ink">
                  {hexColor.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((preset) => {
                  const isSelected = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectPreset(preset)}
                      className={`flex min-h-11 sm:min-h-0 sm:h-10 select-none items-center justify-between overflow-hidden rounded-sm border px-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                        isSelected
                          ? 'border-seal bg-buff/50 ring-1 ring-seal'
                          : 'border-hairline bg-canvas hover:bg-buff/30'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <div
                          className="h-4 w-4 shrink-0 rounded-full border border-hairline"
                          style={{ backgroundColor: preset.hex }}
                        />
                        <span className="truncate text-xs font-medium text-ink">
                          {isTr ? preset.nameTr : preset.nameEn}
                        </span>
                      </div>
                      {isSelected && (
                        <Check aria-hidden="true" className="ml-1 h-3.5 w-3.5 shrink-0 text-seal" strokeWidth={2} />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1.5 border-t border-hairline pt-2.5">
                <label htmlFor={hexInputId} className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Özel renk (HEX)' : 'Custom color (HEX)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id={colorPickerId}
                    type="color"
                    aria-label={isTr ? 'Arka plan rengi seçici' : 'Background color picker'}
                    value={hexColor.startsWith('#') && hexColor.length === 7 ? hexColor : '#F4ECD8'}
                    onChange={(e) => handlePickerChange(e.target.value)}
                    className="h-9 w-10 shrink-0 cursor-pointer rounded-sm border border-hairline bg-surface p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                  />
                  <input
                    id={hexInputId}
                    type="text"
                    value={customInput}
                    onChange={(e) => handleTextInputChange(e.target.value)}
                    maxLength={7}
                    placeholder="#F4ECD8"
                    className="min-h-11 sm:min-h-0 sm:h-9 w-28 rounded-sm border border-hairline bg-canvas px-2.5 font-mono text-base sm:text-xs font-medium uppercase text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                  />
                  <div
                    className="h-9 flex-1 rounded-sm border border-hairline"
                    style={{ backgroundColor: hexColor }}
                  />
                </div>
              </div>

              <p className="mt-auto rounded-sm bg-buff/30 p-2 text-xs text-ink-muted">
                <strong className="font-medium text-ink">{isTr ? 'Not:' : 'Note:'}</strong>{' '}
                {isTr
                  ? 'Sepya ve fildişi tonları parlak beyaz zemine göre daha yumuşak okuma kontrastı sunar.'
                  : 'Sepia and warm ivory tints provide softer contrast than bright white paper for long reading.'}
              </p>
            </div>

            <div className="relative flex min-h-0 select-none flex-col items-center justify-center gap-2 overflow-hidden rounded-sm border border-hairline bg-canvas p-2.5">
              {isPreviewLoading && !previewUrl && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-canvas/80">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                </div>
              )}

              <div className="flex w-full flex-1 min-h-0 items-center justify-center overflow-hidden">
                {previewUrl && (
                  <div
                    className="relative flex h-full max-h-full items-center justify-center overflow-hidden rounded-sm border border-hairline"
                    style={{ backgroundColor: hexColor }}
                  >
                    <img
                      key={previewPageNum}
                      src={previewUrl}
                      alt={isTr ? 'PDF sayfa rengi önizlemesi' : 'PDF Page Tint Preview'}
                      className="h-full max-h-full w-auto max-w-full object-contain"
                      style={
                        hexColor.toLowerCase() === '#1e1e1e' || hexColor.toLowerCase() === '#121212' || hexColor.toLowerCase() === '#000000'
                          ? { filter: 'invert(0.92) hue-rotate(180deg)' }
                          : { mixBlendMode: 'multiply' }
                      }
                    />
                  </div>
                )}
              </div>

              <div className="shrink-0 flex items-center gap-2 rounded-sm border border-hairline bg-surface px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewPageNum(p => Math.max(1, p - 1))}
                  disabled={previewPageNum <= 1}
                  aria-label={isTr ? 'Önceki sayfa' : 'Previous page'}
                  className="flex h-11 w-11 sm:h-7 sm:w-7 items-center justify-center rounded-xs text-ink transition-colors duration-150 hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </button>
                <span className="min-w-16 text-center text-xs font-medium text-ink tabular-nums">
                  {previewPageNum} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPageNum(p => Math.min(totalPages, p + 1))}
                  disabled={previewPageNum >= totalPages}
                  aria-label={isTr ? 'Sonraki sayfa' : 'Next page'}
                  className="flex h-11 w-11 sm:h-7 sm:w-7 items-center justify-center rounded-xs text-ink transition-colors duration-150 hover:bg-buff/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={reset}
              className="w-full justify-center min-h-11 sm:w-auto sm:min-h-10 rounded-sm border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-buff/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                setPhase('processing');
                controller.current?.runChangeBackground(file, hexColor);
              }}
              className="inline-flex w-full justify-center min-h-12 sm:w-auto sm:min-h-11 items-center gap-2 rounded-sm bg-seal px-5 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-50"
            >
              <Palette aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              <span>
                {isTr ? 'Arka Plan Rengini Uygula' : 'Apply Background Color'}
              </span>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={isTr ? 'Arka plan rengi PDF sayfalarına işleniyor...' : 'Applying background color tint to PDF pages...'} />
      )}

      {phase === 'done' && (output || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          t={t}
          result={output ? { totalPages: 1, succeeded: 1, failed: [], durationMs: 0, output: output.blob, outputName: output.name, cancelled: false } : null}
          skipped={[]}
          crossLink={null}
          onDownload={() => output && triggerDownload(output.blob, output.name)}
          onConvertMore={reset}
        />
      )}
    </ToolStage>
  );
}

