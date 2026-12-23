import { useCallback, useState } from 'react';
import { decryptPDF } from '@pdfsmaller/pdf-decrypt';
import { PDFDocument } from 'pdf-lib';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { Button } from './ui/Button';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { toArrayBuffer } from '../core/bytes';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { Unlock, Eye, EyeOff, Check, Download, RefreshCw } from 'lucide-react';
import { ResultPanel } from './ResultPanel';
import { ProgressPanel } from './ProgressPanel';

type Phase = 'upload' | 'options' | 'processing' | 'done';

interface Props {
  t?: Strings;
}

export function UnlockShell({ t = en }: Props) {
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);

  const addFile = useCallback(
    async (incoming: File[]) => {
      if (incoming.length === 0) return;
      const f = incoming[0];
      if (!f) return;

      const rej = await validatePdfFile(f);
      if (rej) {
        setToast({ kind: 'error', message: rej === 'empty-file' ? t.emptyFile : t.notPdf });
        return;
      }

      try {
        const arrayBuffer = await f.arrayBuffer();
        let isEncrypted = false;
        try {
          const doc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
          isEncrypted = doc.isEncrypted;
        } catch (err: any) {
          const msg = (err?.message || '').toLowerCase();
          if (msg.includes('encrypted') || msg.includes('password')) {
            isEncrypted = true;
          }
        }

        if (!isEncrypted) {
          setToast({
            kind: 'error',
            message:
              t.pdfNotEncrypted ||
              (t.lang === 'tr'
                ? "Bu PDF belgesi şifreli veya parolalı değil. Kilit açma işlemi yalnızca parolalı PDF'ler içindir."
                : 'This PDF document is not password-protected. Unlock is only for encrypted PDF files.'),
          });
          return;
        }

        setFile(f);
        setPassword('');
        setShowPassword(false);
        setPhase('options');
      } catch (err) {
        console.error(err);
        setToast({ kind: 'error', message: t.corruptFile || 'Failed to read PDF file.' });
      }
    },
    [t],
  );

  const unlockPdf = async () => {
    if (!file || !password) return;
    setIsProcessing(true);
    setPhase('processing');

    try {
      // Yield to React to paint the processing state
      await new Promise((r) => setTimeout(r, 50));

      const arrayBuffer = await file.arrayBuffer();
      const decryptedPdfBytes = await decryptPDF(new Uint8Array(arrayBuffer), password);

      const blob = new Blob([toArrayBuffer(decryptedPdfBytes)], { type: 'application/pdf' });
      
      const newName = file.name.replace(/\.pdf$/i, '') + '-unlocked.pdf';
      setOutput({ blob, name: newName });
      setPhase('done');
    } catch (err: any) {
      console.error(err);
      const errorMsg = err.message || '';
      
      if (errorMsg.includes('password') || errorMsg.includes('Password') || errorMsg.includes('Invalid')) {
        setToast({ kind: 'error', message: t.lang === 'tr' ? 'Hatalı parola girdiniz.' : 'Incorrect password.' });
      } else {
        setToast({ kind: 'error', message: t.corruptFile || 'Failed to unlock PDF.' });
      }
      setPhase('options');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = useCallback(() => {
    setFile(null);
    setPassword('');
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
        <div className="phase-enter flex flex-1 min-h-0 flex-col gap-3">
          <div className="flex flex-1 min-h-0 flex-col gap-4 overflow-y-auto pr-1">
            <div className="flex shrink-0 items-center gap-3 rounded-sm border border-hairline bg-canvas px-3 py-2.5 min-w-0">
              <Unlock className="h-5 w-5 shrink-0 text-seal" aria-hidden="true" />
              <div className="flex flex-col overflow-hidden min-w-0 flex-1">
                <div className="overflow-x-auto whitespace-nowrap scrollbar-thin text-sm font-medium pr-2" title={file.name}>{file.name}</div>
                <span className="text-xs text-ink-muted">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="pdf-unlock-key" className="text-sm font-medium">
                {t.lang === 'tr' ? 'Parolayı Girin' : 'Enter Password'}
              </label>
              <div className="relative">
                <input
                  id="pdf-unlock-key"
                  name="unlock-key"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.lang === 'tr' ? 'Belgenin parolasını yazın...' : 'Enter document password...'}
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
              <p className="text-xs text-ink-muted">
                {t.lang === 'tr'
                  ? 'Bu işlem parolanızı bilmenizi gerektirir. Parolasız bir kopya oluşturulacaktır.'
                  : 'This action requires you to know the password. An unprotected copy will be created.'}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end border-t border-hairline pt-2.5">
            <Button onClick={unlockPdf} disabled={!password.trim() || isProcessing} className="w-full justify-center min-h-12 sm:w-auto sm:min-h-11">
              {t.lang === 'tr' ? 'Şifreyi Kaldır' : 'Unlock PDF'}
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
