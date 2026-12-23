import { useCallback, useEffect, useState, useRef } from 'react';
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

type Phase = 'upload' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

function FileTextIcon() {
  return (
    <svg className="h-5 w-5 shrink-0 text-seal" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

export function ViewerPrefsShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  
  // Options
  const [pageMode, setPageMode] = useState<string>('FullScreen');
  const [pageLayout, setPageLayout] = useState<string>('SinglePage');
  const [hideToolbar, setHideToolbar] = useState(true);
  const [hideMenubar, setHideMenubar] = useState(true);
  const [fitWindow, setFitWindow] = useState(true);
  const [centerWindow, setCenterWindow] = useState(true);
  const [displayDocTitle, setDisplayDocTitle] = useState(true);

  const controller = useRef<JobController | null>(null);

  useEffect(() => {
    controller.current = new JobController({
      onFileError: (_, msg) => {
        setToast({ kind: 'error', message: msg === 'encrypted' ? t.encryptedFile : t.corruptFile });
        setErrorMsg(null);
    setPhase('upload');
      },
      onViewerPrefsDone: (result) => {
        if (result.output) {
          setOutput({ blob: result.output, name: result.outputName! });
          setPhase('done');
        } else {
          setErrorMsg(null);
    const errMsg = t.lang === 'tr' ? 'Ayarlar uygulanamadı.' : 'Failed to apply preferences.';
          setErrorMsg(errMsg);
          setToast({ kind: 'error', message: errMsg });
          setPhase('done');
        }
      }
    });
    return () => {
      controller.current?.dispose();
    };
  }, [t]);

  const addFile = useCallback(async (incoming: File[]) => {
    if (incoming.length === 0) return;
    const f = incoming[0];
    const rejection = await validatePdfFile(f);
    if (rejection) {
      setToast({ kind: 'error', message: rejection === 'empty-file' ? t.emptyFile : t.notPdf });
      return;
    }
    setFile(f);
  }, [t]);

  const startJob = useCallback(() => {
    if (!file) return;
    setPhase('processing');
    controller.current?.runViewerPrefs(file, {
      fullScreen: pageMode === 'FullScreen',
      pageMode,
      pageLayout,
      hideToolbar,
      hideMenubar,
      fitWindow,
      centerWindow,
      displayDocTitle,
    } as Parameters<JobController['runViewerPrefs']>[1]);
  }, [file, pageMode, pageLayout, hideToolbar, hideMenubar, fitWindow, centerWindow, displayDocTitle]);

  const reset = useCallback(() => {
    setFile(null);
    setOutput(null);
    setErrorMsg(null);
    setPhase('upload');
  }, []);

  const isTr = (t as { lang?: string }).lang === 'tr' || t.cancel === 'İptal';
  const selectModeId = 'viewer-prefs-page-mode';
  const selectLayoutId = 'viewer-prefs-page-layout';

  return (
    <ToolStage toast={toast} onClearToast={() => setToast(null)}>
      {phase === 'upload' && !file && (
        <>
          <DropZone t={t} hasFiles={false} onFiles={addFile} multiple={false} />
          <PrivacyLine t={t} />
        </>
      )}

      {phase === 'upload' && file && (
        <div className="flex flex-1 min-h-0 flex-col gap-3">
          {/* File Card */}
          <div className="shrink-0 flex items-center justify-between rounded-sm border border-hairline bg-canvas px-3 py-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <FileTextIcon />
              <div className="min-w-0">
                <p className="truncate font-medium text-sm text-ink">{file.name}</p>
                <p className="text-xs font-mono text-ink-muted">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink-muted hover:text-ink hover:bg-buff/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              aria-label={isTr ? 'Kaldır' : 'Remove'}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Preferences Options */}
          <div className="flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto pr-1">
            <div>
              <h3 className="font-semibold text-sm text-ink">
                {isTr ? 'Görüntüleyici Açılış ve Sunum Tercihleri' : 'Viewer & Presentation Preferences'}
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                {isTr
                  ? 'Belge Adobe Acrobat, Foxit veya PDF okuyucularda açıldığında otomatik uygulanacak açılış kuralları:'
                  : 'Display rules automatically applied when opened in Adobe Acrobat or PDF desktop readers:'}
              </p>
            </div>

            {/* Dropdowns Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor={selectModeId} className="text-xs font-medium text-ink">
                  {isTr ? 'Açılış Modu (Initial Page Mode)' : 'Initial View Mode'}
                </label>
                <select
                  id={selectModeId}
                  value={pageMode}
                  onChange={e => setPageMode(e.target.value)}
                  className="min-h-11 sm:min-h-10 w-full text-base sm:text-xs bg-canvas border border-hairline rounded-sm px-3 py-2 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas cursor-pointer"
                >
                  <option value="FullScreen">{isTr ? 'Tam Ekran Sunum Modu (FullScreen)' : 'Full Screen Presentation (FullScreen)'}</option>
                  <option value="UseNone">{isTr ? 'Normal Açılış (UseNone)' : 'Standard Window (UseNone)'}</option>
                  <option value="UseOutlines">{isTr ? 'İçindekiler / Yer İmleri Açık (UseOutlines)' : 'Bookmarks Panel Open (UseOutlines)'}</option>
                  <option value="UseThumbs">{isTr ? 'Sayfa Küçük Resimleri Açık (UseThumbs)' : 'Thumbnails Panel Open (UseThumbs)'}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor={selectLayoutId} className="text-xs font-medium text-ink">
                  {isTr ? 'Sayfa Düzeni (Page Layout)' : 'Page Layout'}
                </label>
                <select
                  id={selectLayoutId}
                  value={pageLayout}
                  onChange={e => setPageLayout(e.target.value)}
                  className="min-h-11 sm:min-h-10 w-full text-base sm:text-xs bg-canvas border border-hairline rounded-sm px-3 py-2 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas cursor-pointer"
                >
                  <option value="SinglePage">{isTr ? 'Tek Sayfa Görünümü' : 'Single Page'}</option>
                  <option value="OneColumn">{isTr ? 'Sürekli Dikey Kaydırma' : 'Continuous Vertical Scroll'}</option>
                  <option value="TwoPageLeft">{isTr ? 'İki Sayfalı Kitap Görünümü (Karşılıklı)' : 'Two-Page Facing Book Spread'}</option>
                  <option value="TwoColumnLeft">{isTr ? 'İki Sayfalı Sürekli Kaydırma' : 'Two-Column Continuous'}</option>
                </select>
              </div>
            </div>

            {/* Checkboxes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <label className="flex items-start gap-2.5 p-2.5 rounded-sm border border-hairline hover:border-seal bg-canvas cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={hideToolbar}
                  onChange={e => setHideToolbar(e.target.checked)}
                  className="mt-0.5 rounded-xs border-hairline accent-seal cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                />
                <div>
                  <span className="font-medium text-ink block">
                    {isTr ? 'Araç Çubuğunu Gizle' : 'Hide Toolbars'}
                  </span>
                  <span className="text-xs text-ink-muted block mt-0.5">
                    {isTr ? 'Acrobat üst butonlarını kapatır.' : 'Hides top toolbars in Adobe/Foxit.'}
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-sm border border-hairline hover:border-seal bg-canvas cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={hideMenubar}
                  onChange={e => setHideMenubar(e.target.checked)}
                  className="mt-0.5 rounded-xs border-hairline accent-seal cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                />
                <div>
                  <span className="font-medium text-ink block">
                    {isTr ? 'Menü Çubuğunu Gizle' : 'Hide Menu Bar'}
                  </span>
                  <span className="text-xs text-ink-muted block mt-0.5">
                    {isTr ? 'Dosya, Düzenle menülerini kaldırır.' : 'Hides File, Edit menus for clean viewing.'}
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-sm border border-hairline hover:border-seal bg-canvas cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={fitWindow}
                  onChange={e => setFitWindow(e.target.checked)}
                  className="mt-0.5 rounded-xs border-hairline accent-seal cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                />
                <div>
                  <span className="font-medium text-ink block">
                    {isTr ? 'Pencereyi Sayfaya Sığdır' : 'Fit Window to Page'}
                  </span>
                  <span className="text-xs text-ink-muted block mt-0.5">
                    {isTr ? 'Pencereyi belgenin tam boyutuna eşitler.' : 'Resizes window to exact document size.'}
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-sm border border-hairline hover:border-seal bg-canvas cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={centerWindow}
                  onChange={e => setCenterWindow(e.target.checked)}
                  className="mt-0.5 rounded-xs border-hairline accent-seal cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                />
                <div>
                  <span className="font-medium text-ink block">
                    {isTr ? 'Pencereyi Ekranda Ortala' : 'Center Window on Screen'}
                  </span>
                  <span className="text-xs text-ink-muted block mt-0.5">
                    {isTr ? 'Belgeyi ekranın tam ortasında başlatır.' : 'Positions window right at screen center.'}
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-2.5 rounded-sm border border-hairline hover:border-seal bg-canvas cursor-pointer transition-colors sm:col-span-2">
                <input
                  type="checkbox"
                  checked={displayDocTitle}
                  onChange={e => setDisplayDocTitle(e.target.checked)}
                  className="mt-0.5 rounded-xs border-hairline accent-seal cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                />
                <div>
                  <span className="font-medium text-ink block">
                    {isTr ? 'Pencere Başlığında Belge Başlığını Göster' : 'Display Document Title in Window'}
                  </span>
                  <span className="text-xs text-ink-muted block mt-0.5">
                    {isTr ? 'Dosya adı yerine PDF içindeki resmi başlığı pencere başlığında gösterir.' : 'Displays official PDF title instead of file name in window bar.'}
                  </span>
                </div>
              </label>
            </div>

            {/* Compatibility Notice */}
            <div className="border-t border-hairline pt-2 text-xs text-ink-muted">
              <p className="font-medium text-ink mb-0.5">
                {isTr ? 'Uyumluluk notu:' : 'Compatibility notice:'}
              </p>
              <p>
                {isTr
                  ? 'ViewerPreferences ve FullScreen modları Adobe Acrobat Reader, Foxit ve masaüstü PDF görüntüleyicilerinde dosya açıldığında otomatik uygulanır. Web tarayıcıları güvenlik nedeniyle pencere gizleme yetkilerini kısıtlayabilir.'
                  : 'ViewerPreferences and FullScreen settings apply automatically in Adobe Acrobat Reader, Foxit, and standard desktop viewers. Web browsers may restrict window controls for security.'}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end border-t border-hairline pt-2.5">
            <button
              type="button"
              onClick={startJob}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-seal hover:bg-seal-hover font-medium text-on-seal px-5 py-2 text-center text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:min-h-11 sm:w-auto"
            >
              <span>{isTr ? 'Tercihleri PDF\'e Uygula ve Kaydet' : 'Apply Preferences & Save PDF'}</span>
              <svg className="shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || 'Applying viewer preferences...'} />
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
