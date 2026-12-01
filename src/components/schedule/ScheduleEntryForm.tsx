import { useState } from 'react';
import { DAY_LABELS } from '../../lib/days';
import { useStore } from '../../store/useStore';
import type { ScheduleEntry } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface Props {
  onClose: () => void;
  entry: ScheduleEntry | null;
  defaultDay?: number;
}

export function ScheduleEntryForm({ onClose, entry, defaultDay = 0 }: Props) {
  const subjects = useStore((s) => s.subjects);
  const addScheduleEntry = useStore((s) => s.addScheduleEntry);
  const updateScheduleEntry = useStore((s) => s.updateScheduleEntry);

  const [day, setDay] = useState(entry?.day ?? defaultDay);
  const [timeStart, setTimeStart] = useState(entry?.timeStart ?? '09:00');
  const [timeEnd, setTimeEnd] = useState(entry?.timeEnd ?? '10:20');
  const [subjectName, setSubjectName] = useState(entry?.subjectName ?? '');
  const [type, setType] = useState(entry?.type ?? '');
  const [room, setRoom] = useState(entry?.room ?? '');
  const [note, setNote] = useState(entry?.note ?? '');

  const handleSave = () => {
    if (!subjectName.trim()) return;
    const matched = subjects.find((s) => s.name.toLowerCase() === subjectName.trim().toLowerCase());
    const patch = {
      day,
      timeStart,
      timeEnd,
      subjectName: subjectName.trim(),
      subjectId: matched?.id ?? null,
      type: type || undefined,
      room: room || undefined,
      note: note || undefined,
    };
    if (entry) {
      updateScheduleEntry(entry.id, patch);
    } else {
      addScheduleEntry(patch);
    }
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={entry ? 'Изменить пару' : 'Новая пара'}>
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">День недели</span>
          <select className="nb-input" value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {DAY_LABELS.map((label, idx) => (
              <option key={label} value={idx}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-3">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="font-bold text-[var(--color-ink-soft)]">Начало</span>
            <input type="time" className="nb-input" value={timeStart} onChange={(e) => setTimeStart(e.target.value)} />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="font-bold text-[var(--color-ink-soft)]">Конец</span>
            <input type="time" className="nb-input" value={timeEnd} onChange={(e) => setTimeEnd(e.target.value)} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Предмет</span>
          <input
            className="nb-input"
            list="subject-names"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="Название предмета"
          />
          <datalist id="subject-names">
            {subjects.map((s) => (
              <option key={s.id} value={s.name} />
            ))}
          </datalist>
        </label>
        <div className="flex gap-3">
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="font-bold text-[var(--color-ink-soft)]">Тип</span>
            <input className="nb-input" value={type} onChange={(e) => setType(e.target.value)} placeholder="Лекция / практика" />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span className="font-bold text-[var(--color-ink-soft)]">Аудитория</span>
            <input className="nb-input" value={room} onChange={(e) => setRoom(e.target.value)} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Заметка</span>
          <input className="nb-input" value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="mt-2 flex justify-end gap-2">
          <Button onClick={onClose}>Отмена</Button>
          <Button variant="yellow" onClick={handleSave}>
            Сохранить
          </Button>
        </div>
      </div>
    </Modal>
  );
}
