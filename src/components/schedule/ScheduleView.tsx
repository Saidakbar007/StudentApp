import { useState } from 'react';
import { DAY_LABELS } from '../../lib/days';
import { useStore } from '../../store/useStore';
import type { ScheduleEntry } from '../../types';
import { Button } from '../ui/Button';
import { ScheduleEntryForm } from './ScheduleEntryForm';
import { SchedulePhotoModal } from './SchedulePhotoModal';

// Computed once at module load (not during render), so it stays out of component purity rules.
const TODAY_IDX = (new Date().getDay() + 6) % 7;

export function ScheduleView() {
  const schedule = useStore((s) => s.schedule);
  const deleteScheduleEntry = useStore((s) => s.deleteScheduleEntry);
  const [editing, setEditing] = useState<ScheduleEntry | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [defaultDay, setDefaultDay] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="nb-heading text-xl">Расписание</h2>
        <div className="flex gap-2">
          <Button onClick={() => setPhotoOpen(true)}>📷 Фото расписания</Button>
          <Button
            variant="yellow"
            onClick={() => {
              setEditing(null);
              setDefaultDay(TODAY_IDX);
              setFormOpen(true);
            }}
          >
            + Добавить пару
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {DAY_LABELS.map((label, day) => {
          const entries = schedule.filter((e) => e.day === day).sort((a, b) => a.timeStart.localeCompare(b.timeStart));
          return (
            <div key={label} className={`nb-card flex flex-col gap-2 p-3 ${day === TODAY_IDX ? 'border-[var(--color-accent)]' : ''}`}>
              <h3 className="nb-heading text-xs text-gray-400">{label}</h3>
              {entries.length === 0 ? (
                <p className="text-xs text-gray-500">Пар нет</p>
              ) : (
                entries.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => {
                      setEditing(e);
                      setFormOpen(true);
                    }}
                    className="nb-card-flat flex flex-col items-start gap-0.5 p-2 text-left text-xs"
                  >
                    <span className="font-semibold text-[var(--color-accent)]">
                      {e.timeStart}–{e.timeEnd}
                    </span>
                    <span className="font-semibold">{e.subjectName}</span>
                    {(e.type || e.room) && (
                      <span className="text-gray-400">
                        {[e.type, e.room && `ауд. ${e.room}`].filter(Boolean).join(' · ')}
                      </span>
                    )}
                    {e.note && <span className="text-gray-500 italic">{e.note}</span>}
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(evt) => {
                        evt.stopPropagation();
                        deleteScheduleEntry(e.id);
                      }}
                      className="self-end text-[10px] text-[var(--color-red)]"
                    >
                      удалить
                    </span>
                  </button>
                ))
              )}
              <button
                onClick={() => {
                  setEditing(null);
                  setDefaultDay(day);
                  setFormOpen(true);
                }}
                className="text-xs text-gray-500 hover:text-[var(--color-accent)]"
              >
                + пара
              </button>
            </div>
          );
        })}
      </div>

      {formOpen && (
        <ScheduleEntryForm key={editing?.id ?? `new-${defaultDay}`} onClose={() => setFormOpen(false)} entry={editing} defaultDay={defaultDay} />
      )}
      <SchedulePhotoModal open={photoOpen} onClose={() => setPhotoOpen(false)} />
    </div>
  );
}
