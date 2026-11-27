import { useEffect } from 'react';
import { useVoiceCapture } from '../../lib/speech';
import type { ParsedQuickAddResult } from '../../types';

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

  if (status === 'unsupported') {
    return (
      <button
        type="button"
        disabled
        title="Голосовой ввод недоступен: браузер не поддерживает распознавание речи, и запись аудио тоже недоступна."
        className="nb-btn !h-11 !w-11 !rounded-full !p-0 opacity-40"
      >
        🎙️
      </button>
    );
  }

  const isBusy = status === 'listening' || status === 'processing';
  const icon = status === 'processing' ? '⏳' : status === 'listening' ? '⏹️' : '🎙️';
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
          onClick={isBusy ? stop : start}
          disabled={status === 'processing'}
          className={`nb-btn !h-11 !w-11 !rounded-full !p-0 text-base ${status === 'listening' ? 'nb-btn-red nb-pulse' : 'nb-btn-yellow'}`}
          aria-pressed={status === 'listening'}
          title={label}
        >
          {icon}
        </button>
        {status === 'listening' && interim && (
          <span className="max-w-[12rem] truncate text-xs italic text-gray-400" title={interim}>
            «{interim}»
          </span>
        )}
      </div>
      {errorMessage && (
        <div className="flex max-w-xs flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--color-red)]">{errorMessage}</span>
          {canRetryWithGemini && (
            <button type="button" onClick={retryWithGemini} className="font-bold text-[var(--color-accent)] underline">
              Попробовать через Gemini
            </button>
          )}
          <button type="button" onClick={reset} className="text-gray-500 underline">
            Скрыть
          </button>
        </div>
      )}
    </div>
  );
}
