import type { ReactNode } from 'react';
import type { AutomatStatusKind } from '../../types';
import { Icon } from './Icon';
import { STATUS_META } from './statusMeta';

export function StatusBadge({ kind, children }: { kind: AutomatStatusKind; children: ReactNode }) {
  const meta = STATUS_META[kind];
  return (
    <span className="nb-badge" style={{ color: meta.color }}>
      <Icon name={meta.icon} size={14} strokeWidth={2.2} />
      {children}
    </span>
  );
}
