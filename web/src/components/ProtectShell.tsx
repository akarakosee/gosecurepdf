import { useCallback, useEffect, useRef, useState } from 'react';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt-lite';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { ToolStage } from './ToolStage';
import { type ToastData } from './Toast';
import { toArrayBuffer } from '../core/bytes';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Lock, Eye, EyeOff, Check, Download, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function ProtectShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);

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

  const protectPdf = async () => {
    if (!file || !password || password !== confirmPassword) return;
    setIsProcessing(true);
    setPhase('processing');

    try {
      // Yield to React to paint the processing state
      await new Promise((r) => setTimeout(r, 50));

      const arrayBuffer = await file.arrayBuffer();
      const encryptedPdfBytes = await encryptPDF(new Uint8Array(arrayBuffer), password, password);

      const blob = new Blob([toArrayBuffer(encryptedPdfBytes)], { type: 'application/pdf' });
      
      const newName = file.name.replace(/\.pdf$/i, '') + '-protected.pdf';
      setOutput({ blob, name: newName });
      setPhase('done');
    } catch (err: any) {
      console.error(err);
      setToast({ kind: 'error', message: t.corruptFile || 'Failed to protect PDF.' });
      setPhase('options');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = useCallback(() => {
    setFile(null);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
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
        <>
          <div className="phase-enter flex flex-1 min-h-0 flex-col gap-3 overflow-y-auto px-0.5">
            <div className="flex shrink-0 items-center gap-3 rounded-sm border border-hairline bg-canvas/40 p-3 min-w-0">
              <Lock className="h-5 w-5 shrink-0 text-seal" aria-hidden="true" />
              <div className="flex flex-col overflow-hidden min-w-0 flex-1">
                <div className="overflow-x-auto whitespace-nowrap scrollbar-thin text-sm font-medium pr-2" title={file.name}>{file.name}</div>
                <span className="text-xs text-ink-muted">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pdf-lock-key" className="text-sm font-medium">
                  {t.lang === 'tr' ? 'Parola Belirle' : 'Set Password'}
                </label>
                <div className="relative">
                  <input
                    id="pdf-lock-key"
                    name="lock-key"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.lang === 'tr' ? 'Parolanızı yazın...' : 'Enter password...'}
                    className="h-11 min-h-11 w-full rounded-sm border border-hairline bg-canvas pl-3 pr-12 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    autoComplete="off"
                    spellCheck="false"
                    data-lpignore="true"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      t.lang === 'tr'
                        ? showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'
                        : showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute right-0 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xs text-seal hover:text-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pdf-lock-key-confirm" className="text-sm font-medium">
                  {t.lang === 'tr' ? 'Parolayı Doğrula' : 'Confirm Password'}
                </label>
                <div className="relative">
                  <input
                    id="pdf-lock-key-confirm"
                    name="lock-key-confirm"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.lang === 'tr' ? 'Parolayı tekrar yazın...' : 'Enter password again...'}
                    className="h-11 min-h-11 w-full rounded-sm border border-hairline bg-canvas pl-3 pr-12 text-base sm:text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                    autoComplete="off"
                    spellCheck="false"
                    data-lpignore="true"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      t.lang === 'tr'
                        ? showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'
                        : showPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute right-0 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xs text-seal hover:text-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {password && confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-danger">
                  {t.lang === 'tr' ? 'Parolalar eşleşmiyor.' : 'Passwords do not match.'}
                </p>
              )}

              <p className="text-xs text-ink-muted">
                {t.lang === 'tr'
                  ? 'Belgeyi açmak isteyen herkes bu parolayı girmek zorunda kalacak.'
                  : 'Anyone who wants to open this document will need to enter this password.'}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end border-t border-hairline pt-2.5">
            <Button onClick={protectPdf} disabled={!password.trim() || password !== confirmPassword || isProcessing} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {t.lang === 'tr' ? 'Şifrele ve Kaydet' : 'Protect PDF'}
            </Button>
          </div>
        </>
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
