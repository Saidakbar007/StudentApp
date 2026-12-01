import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { GeminiError, parseQuickAddText } from '../../lib/gemini';
import { parseQuickAddLocal } from '../../lib/localParser';
import { useStore } from '../../store/useStore';
import type { ParsedQuickAddResult } from '../../types';
import { REACTION_DURATION_MS } from '../mascot/emotions';
import { Sticker } from '../mascot/Sticker';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { GRADE_META } from '../ui/statusMeta';
import { useToast } from '../ui/toastContext';
import { VoiceButton } from '../voice/VoiceButton';

export function QuickAddBar() {
  const subjects = useStore((s) => s.subjects);
  const settings = useStore((s) => s.settings);
  const addGrade = useStore((s) => s.addGrade);
  const addHomework = useStore((s) => s.addHomework);
  const removeGrade = useStore((s) => s.removeGrade);
  const deleteHomework = useStore((s) => s.deleteHomework);
  const findSubjectByName = useStore((s) => s.findSubjectByName);
  const toast = useToast();

  const [text, setText] = useState('');
  const [interim, setInterim] = useState('');
  const [aiResult, setAiResult] = useState<ParsedQuickAddResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [confused, setConfused] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  const localResult = useMemo(() => parseQuickAddLocal(text, subjects), [text, subjects]);
  const activeResult = aiResult ?? localResult;

  const resetParsed = () => {
    setAiResult(null);
    setAiError(null);
  };

  const clearAll = () => {
    setText('');
    setInterim('');
    resetParsed();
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
      if (result.grades.length === 0 && result.homework.length === 0) {
        setConfused(true);
        setTimeout(() => setConfused(false), REACTION_DURATION_MS);
      }
    } catch (err) {
      setAiError(err instanceof GeminiError ? err.message : 'Не удалось обратиться к Gemini.');
    } finally {
      setAiLoading(false);
    }
  };

  const applyResult = (result: ParsedQuickAddResult) => {
    const addedGrades: { subjectId: string; gradeId: string }[] = [];
    const addedHomeworkIds: string[] = [];

    for (const g of result.grades) {
      const subject = findSubjectByName(g.subjectName);
      if (subject) {
        const gradeId = addGrade(subject.id, g.value, g.note);
        addedGrades.push({ subjectId: subject.id, gradeId });
      } else {
        toast.show(`Предмет «${g.subjectName}» не найден — оценка не добавлена.`, 'error');
      }
    }
    for (const h of result.homework) {
      const subject = findSubjectByName(h.subjectName);
      const id = addHomework({ subjectId: subject?.id ?? null, subjectName: subject?.name ?? h.subjectName, title: h.title, deadline: h.deadline });
      addedHomeworkIds.push(id);
    }

    const applied = addedGrades.length + addedHomeworkIds.length;
    if (applied > 0) {
      toast.show(`Добавлено записей: ${applied}`, 'success', {
        label: 'Отменить',
        onClick: () => {
          for (const g of addedGrades) removeGrade(g.subjectId, g.gradeId);
          for (const id of addedHomeworkIds) deleteHomework(id);
          toast.show('Отменено.', 'info');
        },
      });
    }
    clearAll();
  };

  const handleApply = () => applyResult(activeResult);

  const hasPreview = activeResult.grades.length > 0 || activeResult.homework.length > 0;

  return (
    <div id="quick-add" className="nb-card flex flex-col gap-3 p-4 scroll-mt-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="icon-tile icon-tile-sm" style={{ background: 'var(--tint-violet)', color: 'var(--color-accent)' }}>
            <Icon name="sparkle" size={14} />
          </span>
          <h3 className="nb-heading text-sm text-[var(--color-ink)]">Быстрая запись голосом или текстом</h3>
        </div>
        <AnimatePresence mode="wait">
          {confused ? (
            <Sticker key="confused" pose="confused" size={56} captionPosition="none" />
          ) : (
            inputFocused && !text && !interim && <Sticker key="question" pose="question" size={56} captionPosition="none" />
          )}
        </AnimatePresence>
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            id="quick-add-input"
            className="nb-input pr-9"
            value={text || interim}
            onChange={(e) => {
              setText(e.target.value);
              resetParsed();
            }}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            placeholder='Например: «По психологии 5 и задали конспект к пятнице»'
            onKeyDown={(e) => {
              if (e.key === 'Enter' && hasPreview) handleApply();
            }}
          />
          {(text || interim) && (
            <button
              type="button"
              onClick={clearAll}
              title="Очистить"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-faint)] hover:text-[var(--color-danger)]"
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
        <VoiceButton
          lang={settings.voiceLang}
          geminiApiKey={settings.geminiApiKey}
          geminiModel={settings.geminiModel}
          subjectNames={subjects.map((s) => s.name)}
          onInterim={setInterim}
          onResult={(result) => {
            setText((prev) => (prev ? `${prev} ${result}` : result));
            setInterim('');
            resetParsed();
          }}
          onAudioParsed={(result) => {
            setInterim('');
            setText(result.raw ?? '');
            setAiResult(result);
          }}
        />
      </div>

      {text && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Button onClick={handleAiParse} disabled={aiLoading} className="!px-3 !py-1.5 text-xs">
            <Icon name="sparkle" size={14} />
            {aiLoading ? 'Уточняю через ИИ…' : 'Уточнить через ИИ'}
          </Button>
          {aiResult && <span className="font-semibold text-[var(--color-ink-soft)]">(результат от Gemini)</span>}
        </div>
      )}
      {aiError && (
        <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-danger)]">
          <Icon name="warning" size={14} />
          {aiError}
        </p>
      )}

      <AnimatePresence>
        {hasPreview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2 overflow-hidden border-t pt-2"
            style={{ borderColor: 'var(--color-border)' }}
          >
            {activeResult.grades.map((g, i) => (
              <div key={`g-${i}`} className="nb-badge w-fit" style={{ color: GRADE_META[g.value].color }}>
                Оценка {g.value} · {g.subjectName}
              </div>
            ))}
            {activeResult.homework.map((h, i) => (
              <div key={`h-${i}`} className="nb-badge w-fit" style={{ color: 'var(--color-amber)' }}>
                <Icon name="homework" size={14} strokeWidth={2.2} />
                {h.title} · {h.subjectName}
                {h.deadline ? ` · до ${h.deadline}` : ''}
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <Button className="!px-3 !py-1.5 text-xs" onClick={clearAll}>
                Отмена
              </Button>
              <Button variant="yellow" className="!px-3 !py-1.5 text-xs" onClick={handleApply}>
                Добавить
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
