import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Volume2, Play, Pause, Square, Mic, Copy, Download, RotateCcw } from 'lucide-react';
import { ProgressPanel } from './ProgressPanel';
import { validatePdfFile } from '../app/validators';
import { DropZone } from './DropZone';
import { PrivacyLine } from './PrivacyLine';
import { type ToastData } from './Toast';
import { ToolStage } from './ToolStage';
import { triggerDownload } from '../app/download';
import type { Strings } from '../i18n/en';
import { en } from '../i18n/en';
import { JobController } from '../app/JobController';

type Phase = 'upload' | 'processing' | 'player';

interface Props {
  t?: Strings;
}

export function AudioReaderShell({ t = en }: Props) {
  const isTr = t.lang === 'tr';
  const voiceSelectId = useId();
  const [phase, setPhase] = useState<Phase>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [rate, setRate] = useState<number>(1);
  const [pitch, setPitch] = useState<number>(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [charIndex, setCharIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const controller = useRef<JobController | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize SpeechSynthesis Voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const avail = window.speechSynthesis.getVoices();
      if (avail.length > 0) {
        setVoices(avail);
        // Default to Turkish voice if on tr locale or default system voice
        const trVoice = avail.find(v => v.lang.startsWith('tr'));
        const enVoice = avail.find(v => v.lang.startsWith('en'));
        if (t.lang === 'tr' && trVoice) {
          setSelectedVoice(trVoice.name);
        } else if (enVoice) {
          setSelectedVoice(enVoice.name);
        } else {
          setSelectedVoice(avail[0].name);
        }
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [t.lang]);

  useEffect(() => {
    controller.current = new JobController({
      onFileError: (_, msg) => {
        setToast({ kind: 'error', message: msg === 'encrypted' ? t.encryptedFile : t.corruptFile });
        setErrorMsg(null);
    setPhase('upload');
      },
      onAudioReaderDone: async (result) => {
        if (result.output) {
          try {
            const txt = await result.output.text();
            if (txt.trim()) {
              setExtractedText(txt);
              setPhase('player');
            } else {
              setToast({ kind: 'error', message: isTr ? 'Bu PDF dosyasında okunabilir metin bulunamadı.' : 'No readable text found in this PDF.' });
              setErrorMsg(null);
    setPhase('upload');
            }
          } catch (e) {
            setToast({ kind: 'error', message: isTr ? 'Çıkarılan metin okunamadı.' : 'Failed to read extracted text.' });
            setErrorMsg(null);
    setPhase('upload');
          }
        } else {
          setErrorMsg(null);
    const errMsg = isTr ? 'Seslendirme metni çıkarılamadı.' : 'Failed to extract audio text.';
          setErrorMsg(errMsg);
          setToast({ kind: 'error', message: errMsg });
          setPhase('upload');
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
    setFile(f);
    setPhase('processing');
    controller.current?.runAudioReader(f);
  }, [t]);

  // Audio Playback Controls
  const handlePlay = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setToast({ kind: 'error', message: isTr ? 'Bu tarayıcı sesli okumayı desteklemiyor.' : 'Speech synthesis is not supported on this browser.' });
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel();

    // Start speaking from current position or start
    const textToSpeak = charIndex > 0 ? extractedText.slice(charIndex) : extractedText;
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.rate = rate;
    utter.pitch = pitch;

    if (selectedVoice) {
      const v = voices.find(vox => vox.name === selectedVoice);
      if (v) utter.voice = v;
    }

    utter.onboundary = (event) => {
      if (event.name === 'word' || event.name === 'sentence') {
        setCharIndex((charIndex || 0) + event.charIndex);
      }
    };

    utter.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCharIndex(0);
    };

    utter.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utter;
    window.speechSynthesis.speak(utter);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const handleStop = () => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setCharIndex(0);
  };

  const changeSpeed = (newRate: number) => {
    setRate(newRate);
    if (isPlaying) {
      handleStop();
      setTimeout(() => {
        handlePlay();
      }, 50);
    }
  };

  const copyText = () => {
    navigator.clipboard.writeText(extractedText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const downloadTxt = () => {
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, (file?.name.replace(/\.pdf$/i, '') || 'document') + '-text.txt');
  };

  const reset = useCallback(() => {
    if (typeof window !== 'undefined') window.speechSynthesis.cancel();
    setFile(null);
    setExtractedText('');
    setIsPlaying(false);
    setIsPaused(false);
    setCharIndex(0);
    setErrorMsg(null);
    setPhase('upload');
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

      {phase === 'processing' && (
        <ProgressPanel label={t.converting || (isTr ? 'Seslendirme metni çıkarılıyor...' : 'Extracting audio narration text...')} />
      )}

      {phase === 'player' && extractedText && (
        <div className="flex flex-1 min-h-0 flex-col gap-2.5">
          <div className="shrink-0 flex flex-col gap-2 border-b border-hairline pb-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-hairline bg-buff/50 text-seal">
                  <Volume2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-medium text-ink">
                    {file?.name || 'PDF Document'}
                  </h3>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {extractedText.split(/\s+/).filter(Boolean).length} {isTr ? 'kelime' : 'words'}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 inline-flex items-center rounded-xs border px-2 py-0.5 text-xs font-medium ${
                  isPlaying
                    ? 'border-success/40 bg-success/10 text-success'
                    : isPaused
                      ? 'border-seal/40 bg-buff/50 text-seal'
                      : 'border-hairline bg-canvas text-ink-muted'
                }`}
              >
                {isPlaying
                  ? isTr
                    ? 'Seslendiriliyor'
                    : 'Playing'
                  : isPaused
                    ? isTr
                      ? 'Duraklatıldı'
                      : 'Paused'
                    : isTr
                      ? 'Hazır'
                      : 'Ready'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {!isPlaying ? (
                  <button
                    type="button"
                    onClick={handlePlay}
                    className="inline-flex min-h-11 sm:min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-seal px-3.5 text-xs font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <Play aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{isPaused ? (isTr ? 'Devam Et' : 'Resume') : isTr ? 'Sesli Dinle' : 'Play Audio'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePause}
                    className="inline-flex min-h-11 sm:min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-seal bg-buff/50 px-3.5 text-xs font-medium text-seal transition-colors duration-150 hover:bg-buff focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <Pause aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{isTr ? 'Duraklat' : 'Pause'}</span>
                  </button>
                )}

                {(isPlaying || isPaused) && (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex min-h-11 sm:min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-hairline bg-surface px-3 text-xs font-medium text-ink-muted transition-colors duration-150 hover:bg-buff/30 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <Square aria-hidden="true" className="h-3 w-3" strokeWidth={1.75} />
                    <span>{isTr ? 'Durdur' : 'Stop'}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-sm border border-hairline bg-canvas p-0.5">
                <span className="px-1.5 text-xs font-medium text-ink-muted">
                  {isTr ? 'Hız' : 'Speed'}
                </span>
                {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={rate === s}
                    onClick={() => changeSpeed(s)}
                    className={`min-h-11 min-w-11 sm:min-h-0 sm:min-w-0 cursor-pointer rounded-md px-2 py-1 text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
                      rate === s
                        ? 'bg-seal text-on-seal'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {voices.length > 0 && (
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={voiceSelectId} className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Mic aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {isTr ? 'Okuyucu sesi' : 'Speech voice'}
                </label>
                <select
                  id={voiceSelectId}
                  value={selectedVoice}
                  onChange={(e) => {
                    setSelectedVoice(e.target.value);
                    if (isPlaying) {
                      handleStop();
                      setTimeout(handlePlay, 50);
                    }
                  }}
                  className="min-h-11 sm:min-h-8 min-w-0 flex-1 max-w-80 cursor-pointer rounded-sm border border-hairline bg-canvas px-2 text-base sm:text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
                >
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto whitespace-pre-wrap rounded-sm border border-hairline bg-canvas p-3 font-sans text-sm leading-relaxed text-ink">
            {extractedText}
          </div>

          <div className="shrink-0 flex flex-col-reverse gap-2 border-t border-hairline pt-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={reset}
              className="inline-flex w-full min-h-11 sm:w-auto sm:min-h-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors duration-150 hover:bg-buff/30 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
              {isTr ? 'Başka bir PDF yükle' : 'Upload another PDF'}
            </button>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={copyText}
                className="inline-flex w-full min-h-11 sm:w-auto sm:min-h-0 cursor-pointer items-center justify-center gap-1 rounded-sm border border-hairline bg-surface px-3 text-xs font-medium text-ink-muted transition-colors duration-150 hover:text-seal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:rounded-xs sm:border-0 sm:bg-transparent sm:px-0"
              >
                <Copy aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                {copied ? t.copied : isTr ? 'Metni kopyala' : 'Copy text'}
              </button>
              <button
                type="button"
                onClick={downloadTxt}
                className="inline-flex w-full min-h-12 sm:w-auto sm:min-h-0 cursor-pointer items-center justify-center gap-1 rounded-sm bg-seal px-4 text-sm font-medium text-on-seal transition-colors duration-150 hover:bg-seal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal sm:rounded-xs sm:bg-transparent sm:px-0 sm:text-xs sm:text-seal sm:hover:bg-transparent sm:hover:text-seal-hover"
              >
                <Download aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                {isTr ? 'TXT indir' : 'Download TXT'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToolStage>
  );
}
