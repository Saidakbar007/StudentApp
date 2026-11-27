import type { AutomatStatusKind } from '../../types';

const colorByKind: Record<AutomatStatusKind, string> = {
  closed: 'var(--color-green)',
  progress: 'var(--color-yellow)',
  risk: 'var(--color-red)',
  unclear: '#9b95ab',
};

export function ProgressBar({ pct, kind }: { pct: number; kind: AutomatStatusKind }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-card-solid)]">
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: colorByKind[kind] }}
      />
    </div>
  );
}
