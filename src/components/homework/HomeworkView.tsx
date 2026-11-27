import { useState } from 'react';
import { useStore } from '../../store/useStore';
import type { Homework } from '../../types';
import { Button } from '../ui/Button';
import { HomeworkForm } from './HomeworkForm';

function isOverdue(hw: Homework): boolean {
  if (!hw.deadline || hw.done) return false;
  return new Date(hw.deadline) < new Date(new Date().toDateString());
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
}

export function HomeworkView() {
  const homework = useStore((s) => s.homework);
  const toggleHomeworkDone = useStore((s) => s.toggleHomeworkDone);
  const deleteHomework = useStore((s) => s.deleteHomework);
  const [editing, setEditing] = useState<Homework | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const sorted = [...homework].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (!a.deadline && !b.deadline) return b.createdAt - a.createdAt;
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return a.deadline.localeCompare(b.deadline);
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="nb-heading text-xl">Домашние задания</h2>
        <Button
          variant="yellow"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          + Добавить ДЗ
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="nb-card p-8 text-center text-gray-400">Пока нет домашних заданий — добавь вручную или через голос/текст на главной.</div>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((hw) => {
            const overdue = isOverdue(hw);
            return (
              <div
                key={hw.id}
                className={`nb-card-flat flex items-center gap-3 p-3 ${overdue ? 'border-[var(--color-red)]' : ''} ${hw.done ? 'opacity-50' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={hw.done}
                  onChange={() => toggleHomeworkDone(hw.id)}
                  className="h-5 w-5 flex-shrink-0 accent-[var(--color-green)]"
                />
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${hw.done ? 'line-through' : ''}`}>{hw.title}</p>
                  <p className="text-xs text-gray-400">
                    {hw.subjectName ?? 'Без предмета'}
                    {hw.deadline && (
                      <span className={overdue ? 'ml-2 font-bold text-[var(--color-red)]' : 'ml-2'}>
                        до {formatDate(hw.deadline)}
                        {overdue ? ' (просрочено)' : ''}
                      </span>
                    )}
                  </p>
                </div>
                <Button
                  className="!px-2 !py-1 text-xs"
                  onClick={() => {
                    setEditing(hw);
                    setFormOpen(true);
                  }}
                >
                  ✎
                </Button>
                <Button variant="red" className="!px-2 !py-1 text-xs" onClick={() => deleteHomework(hw.id)}>
                  ✕
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {formOpen && <HomeworkForm key={editing?.id ?? 'new'} onClose={() => setFormOpen(false)} homework={editing} />}
    </div>
  );
}
