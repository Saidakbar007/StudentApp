import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { DAY_LABELS } from '../../lib/days';
import { useMinuteTick } from '../../lib/useMinuteTick';
import { useStore } from '../../store/useStore';
import type { ScheduleEntry } from '../../types';
import type { MascotEmotion } from '../mascot/emotions';
import { Sticker } from '../mascot/Sticker';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { ScheduleEntryForm } from './ScheduleEntryForm';
import { SchedulePhotoModal } from './SchedulePhotoModal';

// Computed once at module load (not during render), so it stays out of component purity rules.
const TODAY_IDX = (new Date().getDay() + 6) % 7;

function toMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** One sticker for today's column: an imminent class beats an early start beats a long/empty day. */
function todaySticker(todayEntries: ScheduleEntry[], now: Date): MascotEmotion | null {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const sorted = [...todayEntries].sort((a, b) => a.timeStart.localeCompare(b.timeStart));

  const next = sorted.find((e) => toMinutes(e.timeStart) > nowMin);
  if (next && toMinutes(next.timeStart) - nowMin <= 60) return 'hey';
  if (sorted.length > 0 && toMinutes(sorted[0].timeStart) < toMinutes('08:30')) return 'sleepy';
  if (sorted.length === 0) return 'yummy';
  for (let i = 1; i < sorted.length; i++) {
    if (toMinutes(sorted[i].timeStart) - toMinutes(sorted[i - 1].timeEnd) >= 120) return 'yummy';
  }
  return null;
}

export function ScheduleView() {
  const schedule = useStore((s) => s.schedule);
  const deleteScheduleEntry = useStore((s) => s.deleteScheduleEntry);
  const [editing, setEditing] = useState<ScheduleEntry | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [defaultDay, setDefaultDay] = useState(0);
  useMinuteTick();
  const sticker = todaySticker(schedule.filter((e) => e.day === TODAY_IDX), new Date());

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
              <div className="flex items-center justify-between gap-1">
                <h3 className="nb-heading text-xs uppercase tracking-wide text-[var(--color-ink-soft)]">{label}</h3>
                {isToday && (
                  <AnimatePresence mode="wait">{sticker && <Sticker key={sticker} pose={sticker} size={40} captionPosition="none" />}</AnimatePresence>
                )}
              </div>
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
