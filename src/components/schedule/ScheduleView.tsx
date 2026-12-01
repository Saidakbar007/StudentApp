import { useState } from 'react';
import { DAY_LABELS } from '../../lib/days';
import { useStore } from '../../store/useStore';
import type { ScheduleEntry } from '../../types';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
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
        <h2 className="nb-heading text-xl text-[var(--color-ink)]">Расписание</h2>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setPhotoOpen(true)}>
            <Icon name="camera" size={16} />
            Фото расписания
          </Button>
          <Button
            variant="yellow"
            onClick={() => {
              setEditing(null);
              setDefaultDay(TODAY_IDX);
              setFormOpen(true);
            }}
          >
            <Icon name="plus" size={16} />
            Добавить пару
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {DAY_LABELS.map((label, day) => {
          const entries = schedule.filter((e) => e.day === day).sort((a, b) => a.timeStart.localeCompare(b.timeStart));
          const isToday = day === TODAY_IDX;
          return (
            <div
              key={label}
              className="nb-card flex flex-col gap-2 p-3"
              style={isToday ? { boxShadow: '0 0 0 2px var(--color-accent), var(--elev-raised)' } : undefined}
            >
              <h3 className="nb-heading text-xs uppercase tracking-wide text-[var(--color-ink-soft)]">{label}</h3>
              {entries.length === 0 ? (
                <p className="text-xs font-semibold text-[var(--color-ink-faint)]">Пар нет</p>
              ) : (
                entries.map((e) => (
                  <div key={e.id} className="group relative flex flex-col items-start gap-0.5 rounded-[14px] p-2 text-left text-xs" style={{ background: 'var(--color-card-inset)' }}>
                    <button
                      onClick={() => {
                        setEditing(e);
                        setFormOpen(true);
                      }}
                      className="flex w-full flex-col items-start gap-0.5 pr-5"
                    >
                      <span className="font-extrabold tabular-nums text-[var(--color-accent)]">
                        {e.timeStart}–{e.timeEnd}
                      </span>
                      <span className="w-full truncate font-bold text-[var(--color-ink)]" title={e.subjectName}>
                        {e.subjectName}
                      </span>
                      {(e.type || e.room) && (
                        <span className="w-full truncate font-semibold text-[var(--color-ink-soft)]">
                          {[e.type, e.room && `ауд. ${e.room}`].filter(Boolean).join(' · ')}
                        </span>
                      )}
                      {e.note && (
                        <span className="w-full truncate italic text-[var(--color-ink-faint)]" title={e.note}>
                          {e.note}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => deleteScheduleEntry(e.id)}
                      aria-label="Удалить пару"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full text-[var(--color-ink-faint)] hover:text-[var(--color-danger)]"
                    >
                      <Icon name="close" size={13} />
                    </button>
                  </div>
                ))
              )}
              <button
                onClick={() => {
                  setEditing(null);
                  setDefaultDay(day);
                  setFormOpen(true);
                }}
                className="flex items-center gap-1 self-start text-xs font-bold text-[var(--color-ink-soft)] hover:text-[var(--color-accent)]"
              >
                <Icon name="plus" size={13} />
                пара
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
