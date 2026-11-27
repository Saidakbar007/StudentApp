import type { ReactNode } from 'react';
import type { AutomatStatusKind } from '../../types';

const kindStyle: Record<AutomatStatusKind, string> = {
  closed: 'text-[var(--color-green)] border-[var(--color-green)]',
  progress: 'text-[var(--color-yellow)] border-[var(--color-yellow)]',
  risk: 'text-[var(--color-red)] border-[var(--color-red)]',
  unclear: 'text-gray-300 border-gray-500',
};

export function StatusBadge({ kind, children }: { kind: AutomatStatusKind; children: ReactNode }) {
  return <span className={`nb-badge ${kindStyle[kind]}`}>{children}</span>;
}
