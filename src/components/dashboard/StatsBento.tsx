import type { AutomatAggregate } from '../../lib/automat';
import { useStore } from '../../store/useStore';

export function StatsBento({ aggregate }: { aggregate: AutomatAggregate }) {
  const homework = useStore((s) => s.homework);
  const pendingHomework = homework.filter((h) => !h.done).length;
  const overdueHomework = homework.filter((h) => !h.done && h.deadline && new Date(h.deadline) < new Date(new Date().toDateString())).length;

  const tiles = [
    { label: 'Автоматы закрыты', value: `${aggregate.closed}/${aggregate.total}`, color: 'var(--color-green)' },
    { label: 'В процессе', value: aggregate.progress, color: 'var(--color-yellow)' },
    { label: 'В зоне риска', value: aggregate.risk, color: 'var(--color-red)' },
    { label: 'Активных ДЗ', value: pendingHomework, color: 'var(--color-accent-lavender)' },
    { label: 'Просрочено ДЗ', value: overdueHomework, color: 'var(--color-red)' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {tiles.map((t) => (
        <div key={t.label} className="nb-card flex flex-col items-center justify-center gap-1 p-3 text-center">
          <span className="nb-heading text-2xl" style={{ color: t.color }}>
            {t.value}
          </span>
          <span className="text-[11px] text-gray-400">{t.label}</span>
        </div>
      ))}
    </div>
  );
}
