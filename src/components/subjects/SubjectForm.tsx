import { useState } from 'react';
import { newId } from '../../lib/id';
import { useStore } from '../../store/useStore';
import type { ChecklistItem, GoalType, Subject } from '../../types';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';

interface Props {
  onClose: () => void;
  subject: Subject | null; // null = creating new
}

const GOAL_LABELS: Record<GoalType, string> = {
  count: 'По количеству оценок',
  average: 'По среднему баллу',
  checklist: 'Чек-лист условий',
  unclear: 'Уточнить у преподавателя',
};

export function SubjectForm({ onClose, subject }: Props) {
  const addSubject = useStore((s) => s.addSubject);
  const updateSubject = useStore((s) => s.updateSubject);

  const [name, setName] = useState(subject?.name ?? '');
  const [goalType, setGoalType] = useState<GoalType>(subject?.goalType ?? 'count');
  const [required, setRequired] = useState(subject?.countGoal?.required ?? 6);
  const [minAverage, setMinAverage] = useState(subject?.averageGoal?.minAverage ?? 4);
  const [minCount, setMinCount] = useState(subject?.averageGoal?.minCount ?? 6);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(subject?.checklist ?? []);
  const [newItemLabel, setNewItemLabel] = useState('');

  const handleSave = () => {
    if (!name.trim()) return;
    const patch: Partial<Subject> = {
      name: name.trim(),
      goalType,
      countGoal: goalType === 'count' ? { required } : undefined,
      averageGoal: goalType === 'average' ? { minAverage, minCount } : undefined,
      checklist: goalType === 'checklist' ? checklist : undefined,
    };
    if (subject) {
      updateSubject(subject.id, patch);
    } else {
      addSubject(patch as Omit<Subject, 'id' | 'grades' | 'absences' | 'createdAt'>);
    }
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={subject ? 'Изменить предмет' : 'Новый предмет'}>
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Название предмета</span>
          <input className="nb-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Социология" />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Условие автомата</span>
          <select className="nb-input" value={goalType} onChange={(e) => setGoalType(e.target.value as GoalType)}>
            {Object.entries(GOAL_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {goalType === 'count' && (
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-bold text-[var(--color-ink-soft)]">Сколько оценок нужно для автомата</span>
            <input
              type="number"
              min={1}
              className="nb-input"
              value={required}
              onChange={(e) => setRequired(Math.max(1, Number(e.target.value) || 1))}
            />
          </label>
        )}

        {goalType === 'average' && (
          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1 text-sm">
              <span className="font-bold text-[var(--color-ink-soft)]">Мин. средний балл</span>
              <input
                type="number"
                step={0.1}
                min={2}
                max={5}
                className="nb-input"
                value={minAverage}
                onChange={(e) => setMinAverage(Number(e.target.value) || 4)}
              />
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm">
              <span className="font-bold text-[var(--color-ink-soft)]">Мин. кол-во оценок</span>
              <input
                type="number"
                min={1}
                className="nb-input"
                value={minCount}
                onChange={(e) => setMinCount(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
          </div>
        )}

        {goalType === 'checklist' && (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold text-[var(--color-ink-soft)]">Особые условия</span>
            {checklist.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="flex-1 text-sm font-semibold text-[var(--color-ink)]">{item.label}</span>
                <button
                  className="nb-btn !h-8 !w-8 !rounded-full !p-0"
                  onClick={() => setChecklist((prev) => prev.filter((i) => i.id !== item.id))}
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                className="nb-input"
                value={newItemLabel}
                onChange={(e) => setNewItemLabel(e.target.value)}
                placeholder="Например, показать тетрадь"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newItemLabel.trim()) {
                    setChecklist((prev) => [...prev, { id: newId(), label: newItemLabel.trim(), done: false }]);
                    setNewItemLabel('');
                  }
                }}
              />
              <Button
                onClick={() => {
                  if (!newItemLabel.trim()) return;
                  setChecklist((prev) => [...prev, { id: newId(), label: newItemLabel.trim(), done: false }]);
                  setNewItemLabel('');
                }}
              >
                <Icon name="plus" size={16} />
              </Button>
            </div>
          </div>
        )}

        {goalType === 'unclear' && (
          <p className="text-sm font-semibold text-[var(--color-ink-soft)]">
            Статус будет отмечен как «уточнить у преподавателя», пока ты не укажешь точные условия.
          </p>
        )}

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
