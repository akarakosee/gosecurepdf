import { useEffect, useState } from 'react';
import type { ExportResult } from '../core/types';
import type { Strings } from '../i18n/en';
import { fmt } from '../i18n/en';
import { Button } from './ui/Button';
import { ProgressPanel } from './ProgressPanel';
import { useMinProgressReveal } from './ui/progressTiming';
import { Check, Download, RefreshCw, AlertCircle, Share2, ArrowRight } from 'lucide-react';

interface SkippedRow {
  fileName: string;
  detail: string;
}

interface Props {
  t: Strings;
  result: ExportResult | null;
  skipped?: SkippedRow[];
  crossLink?: { href: string; label: string } | null;
  onDownload: () => void;
  onConvertMore: () => void;
  errorMsg?: string | null;
  customHeadline?: string | null;
}

export function ResultPanel({ t, result, skipped = [], crossLink = null, onDownload, onConvertMore, errorMsg, customHeadline }: Props) {
  const isError = !!errorMsg || (result && result.succeeded === 0);
  const isTr = t.lang === 'tr';
  const shouldReveal = !isError && !result?.cancelled;
  const reveal = useMinProgressReveal(shouldReveal);
  const [canShareFile, setCanShareFile] = useState(false);

  useEffect(() => {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      result?.output &&
      result?.outputName
    ) {
      try {
        const file = new File([result.output], result.outputName, {
          type: result.output.type || 'application/pdf',
        });
        setCanShareFile(navigator.canShare({ files: [file] }));
      } catch {
        setCanShareFile(false);
      }
    } else {
      setCanShareFile(false);
    }
  }, [result?.output, result?.outputName]);

  const handleShare = () => {
    if (!result?.output || !result?.outputName || typeof navigator === 'undefined' || !navigator.share) {
      return;
    }
    try {
      const file = new File([result.output], result.outputName, {
        type: result.output.type || 'application/pdf',
      });
      navigator.share({ files: [file], title: result.outputName }).catch(() => {});
    } catch {
      // Ignore unsupported file sharing errors
    }
  };

  if (shouldReveal && reveal.pending) {
    return (
      <ProgressPanel
        trackMount={false}
        instantTransform
        label={
          reveal.percent >= 100
            ? isTr
              ? 'Tamamlandı'
              : 'Done'
            : isTr
              ? 'Belge hazırlanıyor...'
              : 'Preparing document...'
        }
        progressPercent={reveal.percent}
      />
    );
  }
  
  let headline = errorMsg || customHeadline || '';
  if (!errorMsg && !customHeadline && result) {
    const failedPages = result.failed?.length ?? 0;
    if (result.cancelled) {
      headline = fmt(t.afterCancel, { n: result.succeeded });
    } else if (failedPages > 0 || skipped.length > 0) {
      headline = fmt(t.partialSuccess, {
        ok: result.succeeded,
        total: result.totalPages,
        failed: result.totalPages - result.succeeded,
      });
    } else {
      headline = fmt(t.allConverted, { n: result.succeeded });
    }
  }

  const isZip = result?.outputName?.endsWith('.zip') ?? false;
  const fileCount = result?.pages?.length ?? 0;

  return (
    <div
      role="status"
      className="flex flex-1 min-h-0 w-full flex-col items-center justify-center gap-4 overflow-y-auto p-4 sm:p-6"
    >
      <div className="flex flex-col items-center justify-center gap-4 py-2 text-center">
        {isError ? (
          <AlertCircle aria-hidden="true" className="h-7 w-7 text-danger" strokeWidth={1.75} />
        ) : (
          <Check aria-hidden="true" className="h-7 w-7 text-success" strokeWidth={1.75} />
        )}
        <div className="flex flex-col gap-1">
          <h3 className="font-display text-lg font-medium text-ink">
            {isError ? (isTr ? 'İşlem tamamlanamadı' : 'Processing failed') : t.doneTitle}
          </h3>
          {headline && <p className="text-sm text-ink-muted">{headline}</p>}
        </div>

        {!isError && skipped.length > 0 && (
          <div className="my-2 max-h-36 w-full overflow-auto rounded-sm border border-hairline text-left">
            <table className="w-full text-xs">
              <caption className="sr-only">{t.skippedDetails}</caption>
              <tbody>
                {skipped.map((row, i) => (
                  <tr key={i} className="border-b border-hairline last:border-b-0">
                    <td className="px-3 py-2 text-ink">{row.fileName}</td>
                    <td className="px-3 py-2 text-ink-muted">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {isError ? (
          <div className="flex w-full flex-wrap items-center justify-center gap-3 pt-2 sm:w-auto">
            <Button variant="primary" onClick={onConvertMore} className="w-full sm:w-auto">
              <RefreshCw aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {t.convertMore}
            </Button>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-3 pt-2 sm:w-auto">
            <div className="flex w-full flex-col-reverse gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
              <Button variant="secondary" onClick={onConvertMore} className="w-full sm:w-auto">
                <RefreshCw aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                {t.convertMore}
              </Button>
              {canShareFile && (
                <Button variant="secondary" onClick={handleShare} className="w-full sm:w-auto">
                  <Share2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                  {isTr ? 'Paylaş' : 'Share'}
                </Button>
              )}
              <Button variant="primary" onClick={onDownload} className="w-full min-h-12 text-[15px] sm:w-auto sm:min-h-11 sm:text-sm">
                <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                {fileCount > 0 ? fmt(t.downloadAllCount, { n: fileCount }) : isZip ? t.downloadZip : t.download}
              </Button>
            </div>
            {crossLink && (
              <a
                href={crossLink.href}
                className="min-h-11 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-seal hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                <span>{isTr ? `Sıradaki adım: ${crossLink.label}` : `Next step: ${crossLink.label}`}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
