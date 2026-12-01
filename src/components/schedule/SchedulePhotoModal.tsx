import { useState } from 'react';
import { DAY_LABELS } from '../../lib/days';
import { GeminiError, parseScheduleImage } from '../../lib/gemini';
import { useStore } from '../../store/useStore';
import type { ParsedScheduleEntry } from '../../types';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/toastContext';

export function SchedulePhotoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useStore((s) => s.settings);
  const subjects = useStore((s) => s.subjects);
  const addScheduleEntry = useStore((s) => s.addScheduleEntry);
  const toast = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedScheduleEntry[]>([]);

  const reset = () => {
    setFile(null);
    setRows([]);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    if (!settings.geminiApiKey) {
      setError('Нет API-ключа Gemini. Добавь его в Настройках (бесплатно в Google AI Studio) или введи пары вручную во вкладке «Расписание».');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await parseScheduleImage(file, settings.geminiApiKey, settings.geminiModel);
      setRows(
        result.map((r) => ({
          day: Math.min(6, Math.max(0, Number(r.day) || 0)),
          timeStart: r.timeStart || '09:00',
          timeEnd: r.timeEnd || '10:20',
          subject: r.subject || '',
          type: r.type,
          room: r.room,
          note: r.note,
        })),
      );
      if (result.length === 0) setError('Пары не распознаны. Попробуй более чёткое фото или добавь расписание вручную.');
    } catch (err) {
      setError(err instanceof GeminiError ? err.message : 'Непредвиденная ошибка распознавания фото.');
    } finally {
      setLoading(false);
    }
  };

  const updateRow = (idx: number, patch: Partial<ParsedScheduleEntry>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const removeRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    for (const row of rows) {
      if (!row.subject.trim()) continue;
      const matched = subjects.find((s) => s.name.toLowerCase() === row.subject.trim().toLowerCase());
      addScheduleEntry({
        day: row.day,
        timeStart: row.timeStart,
        timeEnd: row.timeEnd,
        subjectName: row.subject.trim(),
        subjectId: matched?.id ?? null,
        type: row.type || undefined,
        room: row.room || undefined,
        note: row.note || undefined,
      });
    }
    toast.show(`Добавлено пар в расписание: ${rows.length}`, 'success');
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
      title="Расписание по фото"
      wide
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-[var(--color-ink-soft)]">
          Загрузи фото или скриншот таблицы расписания — ИИ распознает пары. Перед сохранением можно проверить и исправить каждую строку.
        </p>
        <input type="file" accept="image/*" capture="environment" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="nb-input" />
        {error && (
          <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-danger)]">
            <Icon name="warning" size={16} />
            {error}
          </p>
        )}

        {rows.length > 0 && (
          <div className="flex flex-col gap-2 overflow-x-auto">
            {rows.map((row, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-2 rounded-[14px] p-2 text-xs" style={{ background: 'var(--color-card-inset)' }}>
                <select className="nb-input !w-auto !py-1.5" value={row.day} onChange={(e) => updateRow(idx, { day: Number(e.target.value) })}>
                  {DAY_LABELS.map((label, i) => (
                    <option key={label} value={i}>
                      {label.slice(0, 3)}
                    </option>
                  ))}
                </select>
                <input className="nb-input !w-20 !py-1.5" value={row.timeStart} onChange={(e) => updateRow(idx, { timeStart: e.target.value })} />
                <span className="font-bold text-[var(--color-ink-soft)]">–</span>
                <input className="nb-input !w-20 !py-1.5" value={row.timeEnd} onChange={(e) => updateRow(idx, { timeEnd: e.target.value })} />
                <input
                  className="nb-input !w-40 !py-1.5"
                  value={row.subject}
                  onChange={(e) => updateRow(idx, { subject: e.target.value })}
                  placeholder="Предмет"
                />
                <input className="nb-input !w-24 !py-1.5" value={row.room ?? ''} onChange={(e) => updateRow(idx, { room: e.target.value })} placeholder="Ауд." />
                <button className="nb-btn !h-8 !w-8 !rounded-full !p-0" onClick={() => removeRow(idx)} aria-label="Удалить строку">
                  <Icon name="close" size={13} />
                </button>
              </div>
            ))}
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
          {rows.length === 0 ? (
            <Button variant="yellow" disabled={!file || loading} onClick={handleAnalyze}>
              {loading ? 'Распознаю…' : 'Распознать'}
            </Button>
          ) : (
            <Button variant="green" onClick={handleSave}>
              Сохранить в расписание
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
