import type { AutomatAggregate } from '../../lib/automat';
import type { AutomatStatusKind } from '../../types';
import { BearNotebook } from './BearNotebook';
import { statusGlowColor } from './statusColors';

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

  return (
    <div className="nb-card flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between">
        <h3 className="nb-heading text-sm text-gray-400">Пульс автомата</h3>
        <span className="text-xs text-gray-500">
          {aggregate.closed}/{aggregate.total} закрыто
        </span>
      </div>
      <div className="pulse-frame h-48 w-full overflow-hidden rounded-2xl">
        <BearNotebook />
      </div>
      <p className="text-center text-sm font-semibold" style={{ color: statusGlowColor[kind] }}>
        {labelByKind[kind]}
      </p>
    </div>
  );
}
