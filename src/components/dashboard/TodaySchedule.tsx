import { useStore } from '../../store/useStore';
import { Icon } from '../ui/Icon';

const TODAY_IDX = (new Date().getDay() + 6) % 7;
const DAY_NAMES = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export function TodaySchedule() {
  const schedule = useStore((s) => s.schedule);
  const todayEntries = schedule.filter((e) => e.day === TODAY_IDX).sort((a, b) => a.timeStart.localeCompare(b.timeStart));

  return (
    <div className="nb-card flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <span className="icon-tile icon-tile-sm" style={{ background: 'var(--tint-sky)', color: 'var(--color-accent)' }}>
          <Icon name="schedule" size={14} />
        </span>
        <h3 className="nb-heading text-sm text-[var(--color-ink)]">Пары сегодня · {DAY_NAMES[TODAY_IDX]}</h3>
      </div>

      {todayEntries.length === 0 ? (
        <p className="text-sm font-semibold text-[var(--color-ink-soft)]">Сегодня пар нет — можно заняться ДЗ.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {todayEntries.map((e) => (
            <li key={e.id} className="flex items-center gap-3 rounded-[16px] p-2.5" style={{ background: 'var(--color-card-inset)' }}>
              <span className="w-[4.5rem] shrink-0 text-xs font-extrabold tabular-nums text-[var(--color-accent)]">{e.timeStart}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[var(--color-ink)]">{e.subjectName}</p>
                {(e.type || e.room) && (
                  <p className="truncate text-xs font-semibold text-[var(--color-ink-soft)]">{[e.type, e.room && `ауд. ${e.room}`].filter(Boolean).join(' · ')}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
