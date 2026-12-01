import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../store/useStore';
import type { Homework } from '../../types';
import { REACTION_DURATION_MS } from '../mascot/emotions';
import { Sticker } from '../mascot/Sticker';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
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
  const [noteSaved, setNoteSaved] = useState(false);
  const initializedNotes = useRef(false);
  const prevNotesCount = useRef(0);

  useEffect(() => {
    const notesCount = homework.filter((h) => h.note).length;
    if (initializedNotes.current && notesCount > prevNotesCount.current) {
      setNoteSaved(true);
      const t = setTimeout(() => setNoteSaved(false), REACTION_DURATION_MS);
      prevNotesCount.current = notesCount;
      return () => clearTimeout(t);
    }
    initializedNotes.current = true;
    prevNotesCount.current = notesCount;
  }, [homework]);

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
        <div className="flex items-center gap-2">
          <h2 className="nb-heading text-xl text-[var(--color-ink)]">Домашние задания</h2>
          <AnimatePresence>{noteSaved && <Sticker key="love" pose="love" size={56} captionPosition="none" />}</AnimatePresence>
        </div>
        <Button
          variant="yellow"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Icon name="plus" size={16} />
          Добавить ДЗ
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="nb-card flex flex-col items-center gap-3 p-10 text-center">
          <Sticker pose="kiss" size={110} />
          <p className="max-w-xs font-semibold text-[var(--color-ink-soft)]">Пока нет домашних заданий — добавь вручную или через голос/текст на главной.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {sorted.map((hw) => {
              const overdue = isOverdue(hw);
              return (
                <motion.div
                  key={hw.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="nb-card-flat flex items-center gap-3 p-3"
                  style={{
                    boxShadow: overdue ? '0 0 0 2px var(--color-danger), var(--elev-flat)' : undefined,
                    opacity: hw.done ? 0.55 : 1,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={hw.done}
                    onChange={() => toggleHomeworkDone(hw.id)}
                    className="h-5 w-5 flex-shrink-0 accent-[var(--color-success)]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-bold text-[var(--color-ink)] ${hw.done ? 'line-through' : ''}`}>{hw.title}</p>
                    <p className="truncate text-xs font-semibold text-[var(--color-ink-soft)]">
                      {hw.subjectName ?? 'Без предмета'}
                      {hw.deadline && (
                        <span className={overdue ? 'ml-2 font-extrabold text-[var(--color-danger)]' : 'ml-2'}>
                          до {formatDate(hw.deadline)}
                          {overdue ? ' (просрочено)' : ''}
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    className="nb-btn !h-8 !w-8 !rounded-full !p-0 shrink-0"
                    onClick={() => {
                      setEditing(hw);
                      setFormOpen(true);
                    }}
                    aria-label="Изменить"
                  >
                    <Icon name="edit" size={14} />
                  </button>
                  <button className="nb-btn nb-btn-red !h-8 !w-8 !rounded-full !p-0 shrink-0" onClick={() => deleteHomework(hw.id)} aria-label="Удалить">
                    <Icon name="close" size={14} />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {formOpen && <HomeworkForm key={editing?.id ?? 'new'} onClose={() => setFormOpen(false)} homework={editing} />}
    </div>
  );
}
