import { useMemo, useState } from 'react';
import { GeminiError, parseQuickAddText } from '../../lib/gemini';
import { parseQuickAddLocal } from '../../lib/localParser';
import { useStore } from '../../store/useStore';
import type { ParsedQuickAddResult } from '../../types';
import { Button } from '../ui/Button';
import { useToast } from '../ui/toastContext';
import { VoiceButton } from '../voice/VoiceButton';

export function QuickAddBar() {
  const subjects = useStore((s) => s.subjects);
  const settings = useStore((s) => s.settings);
  const addGrade = useStore((s) => s.addGrade);
  const addHomework = useStore((s) => s.addHomework);
  const findSubjectByName = useStore((s) => s.findSubjectByName);
  const toast = useToast();

  const [text, setText] = useState('');
  const [interim, setInterim] = useState('');
  const [aiResult, setAiResult] = useState<ParsedQuickAddResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const localResult = useMemo(() => parseQuickAddLocal(text, subjects), [text, subjects]);
  const activeResult = aiResult ?? localResult;

  const resetParsed = () => {
    setAiResult(null);
    setAiError(null);
  };

  const handleAiParse = async () => {
    if (!text.trim()) return;
    if (!settings.geminiApiKey) {
      setAiError('Нет API-ключа Gemini — используется только быстрый локальный разбор.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const result = await parseQuickAddText(text, subjects.map((s) => s.name), settings.geminiApiKey, settings.geminiModel);
      setAiResult(result);
    } catch (err) {
      setAiError(err instanceof GeminiError ? err.message : 'Не удалось обратиться к Gemini.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApply = () => {
    let applied = 0;
    for (const g of activeResult.grades) {
      const subject = findSubjectByName(g.subjectName);
      if (subject) {
        addGrade(subject.id, g.value, g.note);
        applied++;
      } else {
        toast.show(`Предмет «${g.subjectName}» не найден — оценка не добавлена.`, 'error');
      }
    }
    for (const h of activeResult.homework) {
      const subject = findSubjectByName(h.subjectName);
      addHomework({ subjectId: subject?.id ?? null, subjectName: subject?.name ?? h.subjectName, title: h.title, deadline: h.deadline });
      applied++;
    }
    if (applied > 0) toast.show(`Добавлено записей: ${applied}`, 'success');
    setText('');
    resetParsed();
  };

  const hasPreview = activeResult.grades.length > 0 || activeResult.homework.length > 0;

  return (
    <div className="nb-card flex flex-col gap-3 p-4">
      <h3 className="nb-heading text-sm text-gray-400">Быстрая запись голосом или текстом</h3>
      <div className="flex gap-2">
        <input
          className="nb-input"
          value={text || interim}
          onChange={(e) => {
            setText(e.target.value);
            resetParsed();
          }}
          placeholder='Например: "По психологии 5 и задали конспект к пятнице"'
          onKeyDown={(e) => {
            if (e.key === 'Enter' && hasPreview) handleApply();
          }}
        />
        <VoiceButton
          lang={settings.voiceLang}
          onInterim={setInterim}
          onResult={(result) => {
            setText((prev) => (prev ? `${prev} ${result}` : result));
            setInterim('');
            resetParsed();
          }}
        />
      </div>

      {text && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Button onClick={handleAiParse} disabled={aiLoading} className="!px-2 !py-1">
            {aiLoading ? 'Уточняю через ИИ…' : '✨ Уточнить через ИИ'}
          </Button>
          {aiResult && <span className="text-gray-500">(результат от Gemini)</span>}
        </div>
      )}
      {aiError && <p className="text-xs font-semibold text-[var(--color-red)]">{aiError}</p>}

      {hasPreview && (
        <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-2">
          {activeResult.grades.map((g, i) => (
            <div key={`g-${i}`} className="nb-badge border-[var(--color-green)] text-[var(--color-green)] w-fit">
              Оценка {g.value} · {g.subjectName}
            </div>
          ))}
          {activeResult.homework.map((h, i) => (
            <div key={`h-${i}`} className="nb-badge border-[var(--color-yellow)] text-[var(--color-yellow)] w-fit">
              ДЗ: {h.title} · {h.subjectName}
              {h.deadline ? ` · до ${h.deadline}` : ''}
            </div>
          ))}
          <div className="flex justify-end gap-2">
            <Button
              className="!px-2 !py-1 text-xs"
              onClick={() => {
                setText('');
                resetParsed();
              }}
            >
              Отмена
            </Button>
            <Button variant="yellow" className="!px-2 !py-1 text-xs" onClick={handleApply}>
              Добавить
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
