import { AnimatePresence } from 'motion/react';
import { aggregateAutomatStatus } from '../../lib/automat';
import { timeOfDayGreeting } from '../../lib/greeting';
import { useMinuteTick } from '../../lib/useMinuteTick';
import { useStore } from '../../store/useStore';
import type { MascotEmotion } from '../mascot/emotions';
import { Sticker } from '../mascot/Sticker';
import { Icon } from '../ui/Icon';

const TODAY_IDX = (new Date().getDay() + 6) % 7;

function summaryText(todayPairs: number, pendingHw: number): string {
  const pairsPart = todayPairs === 0 ? 'сегодня пар нет' : `сегодня ${todayPairs} ${pairsWord(todayPairs)}`;
  const hwPart = pendingHw === 0 ? 'активных ДЗ нет' : `${pendingHw} ${hwWord(pendingHw)} в работе`;
  return `${capitalize(pairsPart)}, ${hwPart}.`;
}

function pairsWord(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'пара';
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'пары';
  return 'пар';
}

function hwWord(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'задание';
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'задания';
  return 'заданий';
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** At most one hero sticker at a time: bedtime beats the morning greeting beats a progress brag. */
function heroSticker(hour: number, overallPct: number, hasSubjects: boolean): MascotEmotion | null {
  if (hour >= 22 || hour < 6) return 'goodnight';
  if (hour < 11) return 'morning';
  if (hasSubjects && overallPct >= 70) return 'sunglasses';
  return null;
}

export function Hero() {
  const subjects = useStore((s) => s.subjects);
  const homework = useStore((s) => s.homework);
  const schedule = useStore((s) => s.schedule);
  useMinuteTick();

  const aggregate = aggregateAutomatStatus(subjects);
  const todayPairs = schedule.filter((e) => e.day === TODAY_IDX).length;
  const pendingHw = homework.filter((h) => !h.done).length;
  const sticker = heroSticker(new Date().getHours(), aggregate.overallPct, aggregate.total > 0);

  const handleQuickAdd = () => {
    const el = document.getElementById('quick-add');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('quick-add-input')?.focus();
  };

  return (
    <div
      className="nb-card relative overflow-hidden p-5 sm:p-6"
      style={{ background: 'linear-gradient(135deg, var(--tint-violet) 0%, var(--color-card) 60%)' }}
    >
      <div
        className="float-blob pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full"
        style={{ background: 'var(--tint-sky)', opacity: 0.6 }}
      />
      <div
        className="float-blob pointer-events-none absolute -left-8 bottom-0 h-20 w-20 rounded-full"
        style={{ background: 'var(--tint-peach)', opacity: 0.5, animationDelay: '2.5s' }}
      />

      <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
        <AnimatePresence mode="wait">{sticker && <Sticker key={sticker} pose={sticker} size={92} className="shrink-0" />}</AnimatePresence>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:items-start">
          <h2 className="nb-heading text-xl text-[var(--color-ink)] sm:text-2xl">{timeOfDayGreeting()}!</h2>
          <p className="text-sm font-semibold text-[var(--color-ink-soft)] sm:text-base">
            {aggregate.total > 0
              ? `${summaryText(todayPairs, pendingHw)} Автоматов закрыто: ${aggregate.closed} из ${aggregate.total}.`
              : summaryText(todayPairs, pendingHw)}
          </p>
          <button onClick={handleQuickAdd} className="nb-btn nb-btn-yellow mt-1">
            <Icon name="plus" size={16} />
            Быстро добавить
          </button>
        </div>
      </div>
    </div>
  );
}
