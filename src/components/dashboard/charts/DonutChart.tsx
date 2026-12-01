import { motion, useReducedMotion } from 'motion/react';
import type { AutomatAggregate } from '../../../lib/automat';
import { Icon } from '../../ui/Icon';
import { STATUS_META } from '../../ui/statusMeta';
import type { AutomatStatusKind } from '../../../types';

const ORDER: AutomatStatusKind[] = ['closed', 'progress', 'risk', 'unclear'];
const R = 64;
const STROKE = 20;
const SIZE = (R + STROKE) * 2;

export function DonutChart({ aggregate }: { aggregate: AutomatAggregate }) {
  const reduceMotion = useReducedMotion();
  const counts: Record<AutomatStatusKind, number> = {
    closed: aggregate.closed,
    progress: aggregate.progress,
    risk: aggregate.risk,
    unclear: aggregate.unclear,
  };

  if (aggregate.total === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
        <span className="icon-tile icon-tile-lg" style={{ background: 'var(--tint-violet)', color: 'var(--color-accent)' }}>
          <Icon name="subjects" size={22} />
        </span>
        <p className="text-sm font-semibold text-[var(--color-ink-soft)]">Добавь предметы, чтобы увидеть распределение статусов.</p>
      </div>
    );
  }

  const segments = ORDER.reduce<{ kind: AutomatStatusKind; fraction: number; offset: number }[]>((acc, kind) => {
    const value = counts[kind];
    if (value === 0) return acc;
    const offset = acc.reduce((sum, seg) => sum + seg.fraction, 0);
    acc.push({ kind, fraction: value / aggregate.total, offset });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-center sm:gap-8">
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="var(--color-card-inset)" strokeWidth={STROKE} />
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {segments.map(({ kind, fraction, offset }, i) => {
              return (
                <motion.circle
                  key={kind}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={R}
                  fill="none"
                  stroke={STATUS_META[kind].color}
                  strokeWidth={STROKE}
                  strokeLinecap="butt"
                  pathLength={1}
                  style={{ pathOffset: offset }}
                  initial={{ pathLength: reduceMotion ? fraction : 0 }}
                  animate={{ pathLength: fraction }}
                  transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="nb-heading text-3xl tabular-nums text-[var(--color-ink)]">{aggregate.overallPct}%</span>
          <span className="text-xs font-semibold text-[var(--color-ink-soft)]">закрыто</span>
        </div>
      </div>

      <ul className="flex w-full flex-col gap-2 sm:w-auto">
        {ORDER.map((kind) => (
          <li key={kind} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: STATUS_META[kind].color }} />
            <span className="flex-1 font-semibold text-[var(--color-ink)]">{STATUS_META[kind].label}</span>
            <span className="tabular-nums font-bold text-[var(--color-ink-soft)]">{counts[kind]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
