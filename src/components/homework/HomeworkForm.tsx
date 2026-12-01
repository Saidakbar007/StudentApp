import { useState } from 'react';
import { useStore } from '../../store/useStore';
import type { Homework } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface Props {
  onClose: () => void;
  homework: Homework | null;
}

export function HomeworkForm({ onClose, homework }: Props) {
  const subjects = useStore((s) => s.subjects);
  const addHomework = useStore((s) => s.addHomework);
  const updateHomework = useStore((s) => s.updateHomework);

  const [subjectId, setSubjectId] = useState<string>(homework?.subjectId ?? subjects[0]?.id ?? '');
  const [title, setTitle] = useState(homework?.title ?? '');
  const [deadline, setDeadline] = useState(homework?.deadline ?? '');
  const [note, setNote] = useState(homework?.note ?? '');

  const handleSave = () => {
    if (!title.trim()) return;
    const subjectName = subjects.find((s) => s.id === subjectId)?.name;
    const patch = { subjectId: subjectId || null, subjectName, title: title.trim(), deadline: deadline || undefined, note: note || undefined };
    if (homework) {
      updateHomework(homework.id, patch);
    } else {
      addHomework(patch);
    }
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={homework ? 'Изменить ДЗ' : 'Новое ДЗ'}>
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Предмет</span>
          <select className="nb-input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">— без предмета —</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Что нужно сделать</span>
          <input className="nb-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Конспект, решить задачи…" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Дедлайн</span>
          <input type="date" className="nb-input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Заметка (необязательно)</span>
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
