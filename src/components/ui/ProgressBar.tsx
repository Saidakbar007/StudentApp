import { motion, useReducedMotion } from 'motion/react';
import type { AutomatStatusKind } from '../../types';
import { STATUS_META } from './statusMeta';

export function ProgressBar({ pct, kind }: { pct: number; kind: AutomatStatusKind }) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.min(100, Math.max(0, pct));
  const color = STATUS_META[kind].color;

  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--color-card-inset)', boxShadow: 'var(--elev-pressed)' }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: reduceMotion ? `${clamped}%` : 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
