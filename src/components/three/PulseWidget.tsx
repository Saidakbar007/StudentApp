import { lazy, Suspense, useEffect, useState } from 'react';
import type { AutomatAggregate } from '../../lib/automat';
import type { AutomatStatusKind } from '../../types';
import { statusGlowColor } from './statusColors';

const PulseOrb = lazy(() => import('./PulseOrb'));

function overallKind(agg: AutomatAggregate): AutomatStatusKind {
  if (agg.total === 0) return 'unclear';
  if (agg.closed === agg.total) return 'closed';
  if (agg.risk > 0) return 'risk';
  if (agg.unclear === agg.total) return 'unclear';
  return 'progress';
}

const labelByKind: Record<AutomatStatusKind, string> = {
  closed: 'Все автоматы закрыты',
  risk: 'Есть риск не закрыть автомат',
  progress: 'Идём к автомату',
  unclear: 'Условия пока не заданы',
};

export function PulseWidget({ aggregate }: { aggregate: AutomatAggregate }) {
  const kind = overallKind(aggregate);
  const intensity = aggregate.total === 0 ? 0 : 1 - aggregate.closed / aggregate.total;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onVisibility = () => setVisible(document.visibilityState === 'visible');
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <div className="nb-card flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between">
        <h3 className="nb-heading text-sm text-gray-400">Пульс автомата</h3>
        <span className="text-xs text-gray-500">{aggregate.closed}/{aggregate.total} закрыто</span>
      </div>
      <div
        className="relative h-48 w-full overflow-hidden rounded-2xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${statusGlowColor[kind]}3d 0%, ${statusGlowColor[kind]}14 38%, transparent 70%)`,
        }}
      >
        {visible ? (
          <Suspense fallback={<div className="h-full w-full animate-pulse rounded-2xl bg-[var(--color-border)]" />}>
            <PulseOrb kind={kind} intensity={intensity} progressPct={aggregate.overallPct} />
          </Suspense>
        ) : (
          <div className="h-full w-full rounded-2xl bg-[var(--color-border)]" />
        )}
      </div>
      <p className="text-center text-sm font-semibold" style={{ color: kindTextColor(kind) }}>
        {labelByKind[kind]}
      </p>
    </div>
  );
}

function kindTextColor(kind: AutomatStatusKind): string {
  switch (kind) {
    case 'closed':
      return 'var(--color-green)';
    case 'risk':
      return 'var(--color-red)';
    case 'progress':
      return 'var(--color-yellow)';
    default:
      return '#9b95ab';
  }
}
