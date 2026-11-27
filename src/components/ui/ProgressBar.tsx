import type { AutomatStatusKind } from '../../types';

const colorByKind: Record<AutomatStatusKind, string> = {
  closed: 'var(--color-green)',
  progress: 'var(--color-yellow)',
  risk: 'var(--color-red)',
  unclear: '#808088',
};

export function ProgressBar({ pct, kind }: { pct: number; kind: AutomatStatusKind }) {
  return (
    <div className="h-3 w-full border-2 border-[var(--color-border)] bg-[var(--color-bg)]">
      <div
        className="h-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: colorByKind[kind] }}
      />
    </div>
  );
}
