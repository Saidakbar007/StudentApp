import { useEffect } from 'react';
import { useVoiceCapture } from '../../lib/speech';
import { useMascotSignals } from '../../store/useMascotSignals';
import type { ParsedQuickAddResult } from '../../types';
import { Icon } from '../ui/Icon';

interface Props {
  lang: string;
  geminiApiKey: string;
  geminiModel: string;
  subjectNames: string[];
  onResult: (text: string) => void;
  onInterim?: (text: string) => void;
  onAudioParsed?: (result: ParsedQuickAddResult) => void;
}

export function VoiceButton({ lang, geminiApiKey, geminiModel, subjectNames, onResult, onInterim, onAudioParsed }: Props) {
  const { status, interim, errorMessage, mode, canRetryWithGemini, start, stop, retryWithGemini, reset } = useVoiceCapture({
    lang,
    geminiApiKey,
    geminiModel,
    subjectNames,
    onFinalResult: onResult,
    onAudioParsed,
  });

  useEffect(() => {
    onInterim?.(interim);
  }, [interim, onInterim]);

  const flagError = useMascotSignals((s) => s.flagError);
  useEffect(() => {
    if (status === 'error') flagError();
  }, [status, flagError]);

  if (status === 'unsupported') {
    return (
      <button
        type="button"
        disabled
        title="Голосовой ввод недоступен: браузер не поддерживает распознавание речи, и запись аудио тоже недоступна."
        className="nb-btn !h-11 !w-11 !rounded-full !p-0 opacity-40"
      >
        <Icon name="mic" size={18} />
      </button>
    );
  }

  const isListening = status === 'listening';
  const isProcessing = status === 'processing';
  const label =
    status === 'listening'
      ? mode === 'native'
        ? 'Слушаю… нажми, чтобы остановить'
        : 'Идёт запись… нажми, чтобы остановить'
      : status === 'processing'
        ? 'Gemini распознаёт голос…'
        : 'Голосовой ввод (ru-RU)';

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={isListening || isProcessing ? stop : start}
          disabled={isProcessing}
          className={`nb-btn !h-11 !w-11 !rounded-full !p-0 ${isListening ? 'nb-btn-red nb-listening' : 'nb-btn-yellow'}`}
          aria-pressed={isListening}
          title={label}
        >
          {isProcessing ? (
            <span className="nb-processing-icon flex">
              <Icon name="hourglass" size={18} />
            </span>
          ) : (
            <Icon name={isListening ? 'stop' : 'mic'} size={18} />
          )}
        </button>
        {isListening && interim && (
          <span className="max-w-[12rem] truncate text-xs font-semibold italic text-[var(--color-ink-soft)]" title={interim}>
            «{interim}»
          </span>
        )}
      </div>
      {errorMessage && (
        <div className="flex max-w-xs flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-[var(--color-danger)]">{errorMessage}</span>
          {canRetryWithGemini && (
            <button type="button" onClick={retryWithGemini} className="font-extrabold text-[var(--color-accent)] underline">
              Попробовать через Gemini
            </button>
          )}
          <button type="button" onClick={reset} className="font-semibold text-[var(--color-ink-faint)] underline">
            Скрыть
          </button>
        </div>
      )}
    </div>
  );
}
