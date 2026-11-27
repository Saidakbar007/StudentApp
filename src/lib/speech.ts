import { useCallback, useEffect, useRef, useState } from 'react';
import { GeminiError, parseQuickAddAudio } from './gemini';
import type { ParsedQuickAddResult } from '../types';

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

function isMediaRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined'
  );
}

// Fires when recognition.stop() is called deliberately — not a real failure, so it should never
// surface as a scary error message to the student.
const SILENT_ERROR_CODES = new Set(['aborted']);

const NATIVE_ERROR_MESSAGES: Record<string, string> = {
  'not-allowed':
    'Доступ к микрофону запрещён браузером. Разреши доступ (значок 🎤 или замка рядом с адресной строкой) и попробуй снова.',
  'audio-capture': 'Микрофон не найден. Проверь, что он подключён и выбран как устройство записи по умолчанию.',
  'no-speech': 'Речь не распознана. Говори чуть ближе к микрофону и громче, затем попробуй ещё раз.',
  network: 'Проблема с сетью при распознавании речи. Проверь интернет-соединение.',
  'service-not-allowed':
    'Браузер заблокировал распознавание речи — обычно это бывает, если сайт открыт не по HTTPS. Проверь адресную строку.',
};

function nativeErrorMessage(code: string): string {
  return (
    NATIVE_ERROR_MESSAGES[code] ??
    `Ошибка распознавания речи (${code}). Проверь доступ к микрофону, интернет и что сайт открыт по HTTPS.`
  );
}

export type VoiceStatus = 'idle' | 'listening' | 'processing' | 'error' | 'unsupported';

export interface UseVoiceCaptureOptions {
  lang?: string;
  geminiApiKey: string;
  geminiModel: string;
  subjectNames: string[];
  /** Native browser speech recognition produced plain text — caller runs it through the local/AI text parser. */
  onFinalResult?: (text: string) => void;
  /** Gemini audio fallback already returns structured grades/homework — nothing left to parse. */
  onAudioParsed?: (result: ParsedQuickAddResult) => void;
}

/**
 * One mic button, two capture paths: native Web Speech API when the browser supports it, and a
 * MediaRecorder + Gemini audio-understanding fallback otherwise (or after a native 'network' error,
 * if a Gemini key is configured). Exposes a single state machine so the UI never has to juggle two
 * independent sets of booleans.
 */
export function useVoiceCapture(options: UseVoiceCaptureOptions) {
  const { lang = 'ru-RU', geminiApiKey, geminiModel, subjectNames, onFinalResult, onAudioParsed } = options;

  const nativeSupported = isSpeechRecognitionSupported();
  const mediaRecordingSupported = isMediaRecordingSupported();

  const [status, setStatus] = useState<VoiceStatus>(nativeSupported || mediaRecordingSupported ? 'idle' : 'unsupported');
  const [interim, setInterim] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mode, setMode] = useState<'native' | 'gemini-audio'>(nativeSupported ? 'native' : 'gemini-audio');
  const [canRetryWithGemini, setCanRetryWithGemini] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const latest = useRef({ onFinalResult, onAudioParsed, geminiApiKey, geminiModel, subjectNames });
  useEffect(() => {
    latest.current = { onFinalResult, onAudioParsed, geminiApiKey, geminiModel, subjectNames };
  }, [onFinalResult, onAudioParsed, geminiApiKey, geminiModel, subjectNames]);

  // Only meant to be called when not actively listening/processing (e.g. dismissing an old error
  // banner before a fresh attempt) — nativeSupported/mediaRecordingSupported never change after
  // mount, so this stays a stable callback with no stale-state reads.
  const reset = useCallback(() => {
    setErrorMessage(null);
    setCanRetryWithGemini(false);
    setInterim('');
    setStatus(nativeSupported || mediaRecordingSupported ? 'idle' : 'unsupported');
  }, [nativeSupported, mediaRecordingSupported]);

  const startNative = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    setErrorMessage(null);
    setCanRetryWithGemini(false);
    setInterim('');
    setMode('native');

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interimText += res[0].transcript;
      }
      if (interimText) setInterim(interimText);
      if (finalText) {
        setInterim('');
        latest.current.onFinalResult?.(finalText.trim());
      }
    };
    recognition.onerror = (event) => {
      if (SILENT_ERROR_CODES.has(event.error)) {
        setStatus('idle');
        return;
      }
      setErrorMessage(nativeErrorMessage(event.error));
      setCanRetryWithGemini(event.error === 'network' && !!latest.current.geminiApiKey && mediaRecordingSupported);
      setStatus('error');
    };
    recognition.onend = () => {
      setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setStatus('listening');
    } catch {
      setErrorMessage('Не удалось запустить распознавание речи. Обнови страницу и попробуй снова.');
      setStatus('error');
    }
  }, [lang, mediaRecordingSupported]);

  const startGeminiAudio = useCallback(async () => {
    setErrorMessage(null);
    setCanRetryWithGemini(false);
    setInterim('');
    setMode('gemini-audio');

    if (!mediaRecordingSupported) {
      setErrorMessage('Запись голоса не поддерживается этим браузером.');
      setStatus('error');
      return;
    }
    if (!latest.current.geminiApiKey) {
      setErrorMessage('Голосовой ввод в этом браузере недоступен. Добавь бесплатный ключ Gemini в Настройках, чтобы надиктовывать голосом.');
      setStatus('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 500) {
          setStatus('idle');
          return;
        }
        setStatus('processing');
        try {
          const { geminiApiKey: key, geminiModel: model, subjectNames: names, onAudioParsed: cb } = latest.current;
          const result = await parseQuickAddAudio(blob, recorder.mimeType || 'audio/webm', names, key, model);
          cb?.(result);
          setStatus('idle');
        } catch (err) {
          setErrorMessage(err instanceof GeminiError ? err.message : 'Не удалось распознать голос через Gemini.');
          setStatus('error');
        }
      };

      recorder.start();
      recorderRef.current = recorder;
      setStatus('listening');
    } catch {
      setErrorMessage('Не удалось получить доступ к микрофону. Проверь разрешения браузера и что микрофон подключён.');
      setStatus('error');
    }
  }, [mediaRecordingSupported]);

  const start = useCallback(() => {
    if (nativeSupported) startNative();
    else void startGeminiAudio();
  }, [nativeSupported, startNative, startGeminiAudio]);

  const retryWithGemini = useCallback(() => {
    void startGeminiAudio();
  }, [startGeminiAudio]);

  const stop = useCallback(() => {
    if (mode === 'native') {
      recognitionRef.current?.stop();
      setStatus('idle');
    } else {
      recorderRef.current?.stop();
      // onstop handles the processing/idle transition once the blob is ready.
    }
  }, [mode]);

  useEffect(
    () => () => {
      recognitionRef.current?.stop();
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  return {
    status,
    interim,
    errorMessage,
    mode,
    canRetryWithGemini,
    nativeSupported,
    mediaRecordingSupported,
    start,
    stop,
    retryWithGemini,
    reset,
  };
}
