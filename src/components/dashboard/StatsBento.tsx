import { motion } from 'motion/react';
import type { AutomatAggregate } from '../../lib/automat';
import { useCountUp } from '../../lib/useCountUp';
import { useStore } from '../../store/useStore';
import { Icon, type IconName } from '../ui/Icon';

interface Tile {
  label: string;
  value: number;
  suffix?: string;
  tint: string;
  color: string;
  icon: IconName;
}

function StatTile({ tile, index }: { tile: Tile; index: number }) {
  const animated = useCountUp(tile.value);
  return (
    <motion.div
      className="nb-card flex flex-col gap-2 p-4"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="icon-tile" style={{ background: tile.tint, color: tile.color }}>
        <Icon name={tile.icon} size={18} />
      </span>
      <span className="nb-heading text-2xl tabular-nums text-[var(--color-ink)]">
        {animated}
        {tile.suffix ?? ''}
      </span>
      <span className="text-xs font-bold leading-tight text-[var(--color-ink-soft)]">{tile.label}</span>
    </motion.div>
  );
}

export function StatsBento({ aggregate }: { aggregate: AutomatAggregate }) {
  const homework = useStore((s) => s.homework);
  const pendingHomework = homework.filter((h) => !h.done).length;

  const tiles: Tile[] = [
    { label: 'Автоматов закрыто', value: aggregate.overallPct, suffix: '%', tint: 'var(--tint-violet)', color: 'var(--color-accent)', icon: 'trophy' },
    { label: 'Закрытые предметы', value: aggregate.closed, tint: 'var(--tint-mint)', color: 'var(--color-success)', icon: 'checkCircle' },
    { label: 'Предметы в риске', value: aggregate.risk, tint: 'var(--tint-pink)', color: 'var(--color-danger)', icon: 'warning' },
    { label: 'Активных ДЗ', value: pendingHomework, tint: 'var(--tint-peach)', color: 'var(--color-amber)', icon: 'homework' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t, i) => (
        <StatTile key={t.label} tile={t} index={i} />
      ))}
    </div>
  );
}
