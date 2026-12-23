import { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { triggerDownload } from '../app/download';
import { toArrayBuffer } from '../core/bytes';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import {
  Hash,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';
import { JobController } from '../app/JobController';

type Phase = 'upload' | 'options' | 'processing' | 'done';

type Position =
  | 'bottom-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'top-center'
  | 'top-left'
  | 'top-right';

type NumberStyle = 'simple' | 'prefix' | 'slash' | 'full' | 'roman' | 'dash';

function toRoman(num: number): string {
  if (num <= 0 || isNaN(num)) return num.toString();
  const lookup: [string, number][] = [
    ['M', 1000],
    ['CM', 900],
    ['D', 500],
    ['CD', 400],
    ['C', 100],
    ['XC', 90],
    ['L', 50],
    ['XL', 40],
    ['X', 10],
    ['IX', 9],
    ['V', 5],
    ['IV', 4],
    ['I', 1],
  ];
  let roman = '';
  for (const i in lookup) {
    while (num >= lookup[i][1]) {
      roman += lookup[i][0];
      num -= lookup[i][1];
    }
  }
  return roman;
}

function getPageNumberText(
  style: NumberStyle,
  current: number,
  total: number,
  isTr: boolean
): string {
  switch (style) {
    case 'prefix':
      return isTr ? `Sayfa ${current}` : `Page ${current}`;
    case 'slash':
      return `${current} / ${total}`;
    case 'full':
      return isTr ? `Sayfa ${current} / ${total}` : `Page ${current} of ${total}`;
    case 'roman':
      return toRoman(current);
    case 'dash':
      return `- ${current} -`;
    case 'simple':
    default:
      return current.toString();
  }
}

interface Props {
  t?: Strings;
}

export function NumberShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [styleMode, setStyleMode] = useState<NumberStyle>('slash');
  const [position, setPosition] = useState<Position>('bottom-center');
  const [startNumber, setStartNumber] = useState(1);
  const [skipFirstPage, setSkipFirstPage] = useState(false);
  const [fontSizePt, setFontSizePt] = useState<10 | 12 | 14>(12);

  // Live Preview State
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewPageNum, setPreviewPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const cacheRef = useRef<Map<number, string>>(new Map());
  const controller = useRef<JobController | null>(null);

  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);

  const isTr = (t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal';

  useEffect(() => {
    controller.current = new JobController({});
    return () => {
      controller.current?.dispose();
    };
  }, []);

  const addFile = useCallback(
    async (incoming: File[]) => {
      if (incoming.length === 0) return;
      const f = incoming[0];
      const rejection = await validatePdfFile(f);
      if (rejection) {
        setToast({
          kind: 'error',
          message: rejection === 'empty-file' ? t.emptyFile : t.notPdf,
        });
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
      cacheRef.current.forEach((u) => URL.revokeObjectURL(u));
      cacheRef.current = new Map();
      setPhase('options');
    },
    [t]
  );

  // Page preview with caching & prefetching
  useEffect(() => {
    if (!file || phase !== 'options') return;
    let active = true;

    const cached = cacheRef.current.get(previewPageNum);
    if (cached) {
      setPreviewUrl(cached);
      setIsPreviewLoading(false);
    } else {
      setIsPreviewLoading(true);
      controller.current
        ?.previewPage(file, previewPageNum, 140)
        .then((blob) => {
          if (!active) return;
          const u = URL.createObjectURL(blob);
          cacheRef.current.set(previewPageNum, u);
          setPreviewUrl(u);
        })
        .catch((err) => {
          console.error('Preview error:', err);
          if (previewPageNum > 1 && active) setPreviewPageNum((p) => Math.max(1, p - 1));
        })
        .finally(() => {
          if (active) setIsPreviewLoading(false);
        });
    }

    for (const neighbour of [previewPageNum - 1, previewPageNum + 1]) {
      if (neighbour < 1 || neighbour > totalPages || cacheRef.current.has(neighbour)) continue;
      controller.current
        ?.previewPage(file, neighbour, 140)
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

  const addNumbers = async () => {
    if (!file) return;
    setPhase('processing');

    try {
      await new Promise((r) => setTimeout(r, 60));

      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const pages = pdfDoc.getPages();
      const total = pages.length;

      const totalNumberedPages = skipFirstPage ? total - 1 : total;

      for (let i = 0; i < total; i++) {
        if (skipFirstPage && i === 0) continue;

        const page = pages[i];
        const { width, height } = page.getSize();

        const currentSeq = skipFirstPage ? i : i + 1;
        const currentNumber = startNumber + currentSeq - 1;
        const text = getPageNumberText(
          styleMode,
          currentNumber,
          totalNumberedPages,
          isTr
        );

        const fontSize = fontSizePt;
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        const textHeight = font.heightAtSize(fontSize);

        const marginX = 36;
        const marginY = 32;

        let x = 0;
        let y = 0;

        if (position.includes('left')) {
          x = marginX;
        } else if (position.includes('right')) {
          x = width - marginX - textWidth;
        } else {
          x = (width - textWidth) / 2;
        }

        if (position.includes('bottom')) {
          y = marginY;
        } else {
          y = height - marginY - textHeight;
        }

        page.drawText(text, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.2, 0.2, 0.2),
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([toArrayBuffer(pdfBytes)], { type: 'application/pdf' });
      const newName = file.name.replace(/\.pdf$/i, '') + '-numbered.pdf';

      setOutput({ blob, name: newName });
      setPhase('done');
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('encrypted') || err?.message?.includes('password')) {
        setToast({
          kind: 'error',
          message: isTr
            ? 'Bu belge şifreli. Önce kilidini açmalısınız.'
            : 'This document is encrypted. Please unlock it first.',
        });
      } else {
        setToast({
          kind: 'error',
          message: err?.message || (isTr ? 'Sayfa numaralandırma başarısız oldu.' : 'Failed to add page numbers.'),
        });
      }
      setPhase('options');
    }
  };

  const reset = useCallback(() => {
    cacheRef.current.forEach((u) => URL.revokeObjectURL(u));
    cacheRef.current = new Map();
    setFile(null);
    setOutput(null);
    setStyleMode('slash');
    setPosition('bottom-center');
    setStartNumber(1);
    setSkipFirstPage(false);
    setFontSizePt(12);
    setErrorMsg(null);
    setPhase('upload');
  }, []);

  const styleOptions: { id: NumberStyle; labelTr: string; labelEn: string; sample: string }[] = [
    { id: 'slash', labelTr: 'Toplam Sayfayla', labelEn: 'With Total', sample: '1 / 4' },
    { id: 'full', labelTr: 'Tam Metin Formatı', labelEn: 'Full Format', sample: isTr ? 'Sayfa 1 / 4' : 'Page 1 of 4' },
    { id: 'simple', labelTr: 'Sadece Sayı', labelEn: 'Number Only', sample: '1, 2, 3...' },
    { id: 'prefix', labelTr: '"Sayfa" Yazısıyla', labelEn: 'With "Page"', sample: isTr ? 'Sayfa 1' : 'Page 1' },
    { id: 'roman', labelTr: 'Romen Rakamı', labelEn: 'Roman Numerals', sample: 'I, II, III...' },
    { id: 'dash', labelTr: 'Tireli Format', labelEn: 'Hyphen Style', sample: '- 1 -, - 2 -' },
  ];

  const positions: { id: Position; labelTr: string; labelEn: string; row: number; col: number }[] = [
    { id: 'top-left', labelTr: 'Üst Sol', labelEn: 'Top Left', row: 0, col: 0 },
    { id: 'top-center', labelTr: 'Üst Orta', labelEn: 'Top Center', row: 0, col: 1 },
    { id: 'top-right', labelTr: 'Üst Sağ', labelEn: 'Top Right', row: 0, col: 2 },
    { id: 'bottom-left', labelTr: 'Alt Sol', labelEn: 'Bottom Left', row: 1, col: 0 },
    { id: 'bottom-center', labelTr: 'Alt Orta', labelEn: 'Bottom Center', row: 1, col: 1 },
    { id: 'bottom-right', labelTr: 'Alt Sağ', labelEn: 'Bottom Right', row: 1, col: 2 },
  ];

  const currentPreviewSampleText =
    skipFirstPage && previewPageNum === 1
      ? isTr
        ? '(Kapak - Numara Yok)'
        : '(Cover - No Number)'
      : getPageNumberText(
          styleMode,
          startNumber + (skipFirstPage ? previewPageNum - 2 : previewPageNum - 1),
          skipFirstPage ? totalPages - 1 : totalPages,
          isTr
        );

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && !file && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'options' && file && (
        <>
          {/* File Header Bar */}
          <div className="shrink-0 flex items-center gap-2.5 border-b border-hairline pb-2 min-w-0">
            <Hash className="h-4 w-4 shrink-0 text-seal" aria-hidden="true" />
            <div className="flex items-baseline gap-2 overflow-hidden min-w-0 flex-1">
              <span className="truncate text-xs font-medium text-ink" title={file.name}>
                {file.name}
              </span>
              <span className="shrink-0 text-[11px] text-ink-muted">
                {isTr ? `${totalPages} Sayfa · ${(file.size / 1024 / 1024).toFixed(2)} MB` : `${totalPages} Pages · ${(file.size / 1024 / 1024).toFixed(2)} MB`}
              </span>
            </div>
          </div>

          {/* Settings and Live Preview Grid */}
          <div className="phase-enter flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3 overflow-visible md:overflow-hidden">
            {/* Left Column: Options */}
            <div className="flex flex-col gap-2.5 overflow-y-auto pr-1 min-h-0">
              {/* 1. Interactive Position Grid */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Numara konumu' : 'Position on page'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {positions.map((p) => {
                    const isSelected = position === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPosition(p.id)}
                        className={`btn-motion flex min-h-11 flex-col items-center justify-center rounded-sm border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          isSelected
                            ? 'border-seal bg-buff/60 text-ink font-semibold'
                            : 'border-hairline bg-canvas hover:border-seal text-ink-muted'
                        }`}
                      >
                        <span>{isTr ? p.labelTr : p.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Format / Style Selector */}
              <div className="pt-2 border-t border-hairline flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  {isTr ? 'Numaralandırma stili' : 'Number style'}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {styleOptions.map((s) => {
                    const isSelected = styleMode === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStyleMode(s.id)}
                        className={`btn-motion flex items-center justify-between p-2 rounded-sm border text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          isSelected
                            ? 'border-seal bg-buff/60 text-ink'
                            : 'border-hairline bg-canvas hover:border-seal'
                        }`}
                      >
                        <div className="flex flex-col min-w-0 pr-1">
                          <span className="text-[11px] font-semibold text-ink truncate">
                            {isTr ? s.labelTr : s.labelEn}
                          </span>
                          <span className="text-[10px] text-ink-muted truncate">
                            {s.sample}
                          </span>
                        </div>
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-seal shrink-0 ml-1" />
                        ) : (
                          <div className="w-3 h-3 rounded-full border border-hairline shrink-0 ml-1" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Start Number & Font Size Grid */}
              <div className="pt-2 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="start-num-input" className="text-[11px] font-medium text-ink-muted">
                    {isTr ? 'Başlangıç no' : 'Start number'}
                  </label>
                  <input
                    id="start-num-input"
                    type="number"
                    min="1"
                    value={startNumber}
                    onChange={(e) => setStartNumber(Math.max(1, parseInt(e.target.value) || 1))}
                    className="min-h-11 sm:min-h-10 h-11 sm:h-10 px-2.5 rounded-sm border border-hairline bg-canvas text-base sm:text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal font-mono font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-ink-muted">
                    {isTr ? 'Yazı boyutu' : 'Font size'}
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {([10, 12, 14] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setFontSizePt(sz)}
                        className={`btn-motion flex min-h-11 items-center justify-center rounded-sm border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                          fontSizePt === sz
                            ? 'border-seal bg-buff/60 text-ink'
                            : 'border-hairline bg-canvas text-ink-muted hover:border-seal'
                        }`}
                      >
                        {sz}pt
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. Skip First Page (Cover) Toggle */}
              <div className="pt-2 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => setSkipFirstPage(!skipFirstPage)}
                  className={`btn-motion flex min-h-11 items-center justify-between px-3 py-2 rounded-sm border text-left transition-colors cursor-pointer w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                    skipFirstPage
                      ? 'border-seal bg-buff/60'
                      : 'border-hairline bg-canvas hover:border-seal'
                  }`}
                >
                  <span className="text-xs font-medium text-ink">
                    {isTr ? 'İlk Sayfayı Numaralandırma (Kapak Sayfası)' : 'Skip First Page (Cover Page)'}
                  </span>
                  <div
                    className={`w-4 h-4 rounded-xs flex items-center justify-center border transition-colors shrink-0 ml-2 ${
                      skipFirstPage
                        ? 'bg-seal border-seal text-on-seal'
                        : 'border-hairline'
                    }`}
                  >
                    {skipFirstPage && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              </div>
            </div>

            {/* Right Column: Live Document Preview */}
            <div className="flex flex-col gap-2 rounded-sm border border-hairline bg-canvas p-2 items-center justify-center relative overflow-hidden min-h-0 select-none">
              {isPreviewLoading && !previewUrl && (
                <div className="absolute inset-0 flex items-center justify-center bg-canvas/80 z-20">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-seal border-t-transparent" />
                </div>
              )}

              <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                {previewUrl && (
                  <div className="relative h-full max-w-full flex items-center justify-center rounded-sm border border-hairline overflow-hidden bg-[#fff]">
                    <img
                      key={previewPageNum}
                      src={previewUrl}
                      alt={isTr ? 'PDF sayfa önizlemesi' : 'PDF Page Preview'}
                      className="max-h-full max-w-full w-auto object-contain"
                    />

                    {/* Live Virtual Stamp Overlay Marker on Preview */}
                    <div
                      className={`absolute pointer-events-none z-10 rounded-xs font-bold ${
                        fontSizePt === 10
                          ? 'px-1.5 py-0.5'
                          : fontSizePt === 14
                          ? 'px-2.5 py-0.5'
                          : 'px-2 py-0.5'
                      } ${
                        skipFirstPage && previewPageNum === 1
                          ? 'opacity-40 line-through bg-buff text-ink-muted'
                          : 'bg-seal text-on-seal'
                      } ${
                        position === 'top-left'
                          ? 'top-2 left-2'
                          : position === 'top-center'
                          ? 'top-2 left-1/2 -translate-x-1/2'
                          : position === 'top-right'
                          ? 'top-2 right-2'
                          : position === 'bottom-left'
                          ? 'bottom-2 left-2'
                          : position === 'bottom-right'
                          ? 'bottom-2 right-2'
                          : 'bottom-2 left-1/2 -translate-x-1/2'
                      }`}
                      style={{
                        fontSize: fontSizePt === 10 ? '10px' : fontSizePt === 14 ? '14px' : '12px',
                        lineHeight: 1.2,
                      }}
                    >
                      {currentPreviewSampleText}
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Chevrons */}
              <div className="shrink-0 flex items-center gap-2 bg-surface px-2.5 py-1 rounded-sm border border-hairline">
                <button
                  type="button"
                  onClick={() => setPreviewPageNum((p) => Math.max(1, p - 1))}
                  disabled={previewPageNum <= 1}
                  aria-label={isTr ? 'Önceki Sayfa' : 'Previous Page'}
                  className="h-11 w-11 sm:h-6 sm:w-6 flex items-center justify-center rounded-sm hover:bg-buff/50 text-ink transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] min-w-[4rem] text-center font-medium select-none text-ink">
                  {isTr
                    ? `Sayfa ${previewPageNum} / ${totalPages}`
                    : `Page ${previewPageNum} of ${totalPages}`}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPageNum((p) => Math.min(totalPages, p + 1))}
                  disabled={previewPageNum >= totalPages}
                  aria-label={isTr ? 'Sonraki Sayfa' : 'Next Page'}
                  className="h-11 w-11 sm:h-6 sm:w-6 flex items-center justify-center rounded-sm hover:bg-buff/50 text-ink transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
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
              onClick={addNumbers}
              className="btn-motion inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal hover:bg-seal-hover px-5 py-2 text-center text-sm font-medium text-on-seal cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <span>
                {isTr ? 'Sayfa Numaralarını Ekle ve İndir' : 'Add Page Numbers & Download'}
              </span>
            </button>
          </div>
        </>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || (isTr ? 'Sayfa numaraları damgalanıyor...' : 'Adding page numbers...')} />
      )}

      {phase === 'done' && (output || errorMsg) && (
        <ResultPanel
          errorMsg={errorMsg}
          customHeadline={
            output
              ? isTr
                ? 'Sayfa numaraları başarıyla eklendi!'
                : 'Page numbers successfully added!'
              : null
          }
          t={t}
          result={
            output
              ? {
                  totalPages,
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
