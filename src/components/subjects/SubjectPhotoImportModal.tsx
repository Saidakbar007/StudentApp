import { useState } from 'react';
import { GeminiError, parseSubjectsImage } from '../../lib/gemini';
import { useStore } from '../../store/useStore';
import type { GradeValue, ParsedSubjectImport } from '../../types';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/toastContext';

export function SubjectPhotoImportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useStore((s) => s.settings);
  const subjects = useStore((s) => s.subjects);
  const addSubject = useStore((s) => s.addSubject);
  const addGrade = useStore((s) => s.addGrade);
  const toast = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedSubjectImport[]>([]);

  const reset = () => {
    setFile(null);
    setParsed([]);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    if (!settings.geminiApiKey) {
      setError('Нет API-ключа Gemini. Добавь его в Настройках, либо введи предметы и оценки вручную.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await parseSubjectsImage(file, settings.geminiApiKey, settings.geminiModel);
      setParsed(result);
      if (result.length === 0) setError('Не удалось распознать ни одного предмета на фото. Попробуй другое фото или добавь вручную.');
    } catch (err) {
      setError(err instanceof GeminiError ? err.message : 'Непредвиденная ошибка распознавания.');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = () => {
    for (const item of parsed) {
      const existing = subjects.find((s) => s.name.toLowerCase() === item.name.toLowerCase());
      const targetId = existing ? existing.id : addSubject({ name: item.name, goalType: 'unclear' });
      for (const g of item.grades ?? []) {
        addGrade(targetId, g as GradeValue);
      }
    }
    toast.show(`Импортировано предметов: ${parsed.length}`, 'success');
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Импорт по фото заметки"
      wide
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-[var(--color-ink-soft)]">
          Загрузи фото тетради/таблицы с предметами и оценками — ИИ попробует распознать список.
        </p>
        <input type="file" accept="image/*" capture="environment" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="nb-input" />
        {error && (
          <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-danger)]">
            <Icon name="warning" size={16} />
            {error}
          </p>
        )}

        {parsed.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold text-[var(--color-ink-soft)]">Распознано (можно проверить перед сохранением):</span>
            <ul className="flex flex-col gap-1 text-sm">
              {parsed.map((p, i) => (
                <li key={i} className="flex items-center justify-between rounded-[14px] px-3 py-2 font-semibold" style={{ background: 'var(--color-card-inset)' }}>
                  <span className="text-[var(--color-ink)]">{p.name}</span>
                  <span className="text-[var(--color-ink-soft)]">{(p.grades ?? []).join(', ') || '—'}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <Button
            onClick={() => {
              reset();
              onClose();
            }}
          >
            Отмена
          </Button>
          {parsed.length === 0 ? (
            <Button variant="yellow" disabled={!file || loading} onClick={handleAnalyze}>
              {loading ? 'Распознаю…' : 'Распознать'}
            </Button>
          ) : (
            <Button variant="green" onClick={handleImport}>
              Сохранить
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
