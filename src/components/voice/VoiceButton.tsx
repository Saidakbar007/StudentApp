import { useEffect } from 'react';
import { useSpeechRecognition } from '../../lib/speech';

interface Props {
  lang: string;
  onResult: (text: string) => void;
  onInterim?: (text: string) => void;
}

export function VoiceButton({ lang, onResult, onInterim }: Props) {
  const { supported, listening, interim, error, start, stop } = useSpeechRecognition({
    lang,
    onFinalResult: onResult,
  });

  useEffect(() => {
    onInterim?.(interim);
  }, [interim, onInterim]);

  if (!supported) {
    return (
      <button
        type="button"
        disabled
        title="Голосовой ввод не поддерживается этим браузером"
        className="nb-btn !h-11 !w-11 !rounded-full !p-0 opacity-40"
      >
        🎙️
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={listening ? stop : start}
        className={`nb-btn !h-11 !w-11 !rounded-full !p-0 text-base ${listening ? 'nb-btn-red nb-pulse' : 'nb-btn-yellow'}`}
        aria-pressed={listening}
        title={listening ? 'Остановить запись' : 'Голосовой ввод (ru-RU)'}
      >
        {listening ? '⏹️' : '🎙️'}
      </button>
      {error && <span className="text-xs font-semibold text-[var(--color-red)]">{error}</span>}
    </div>
  );
}
