import { motion, useReducedMotion } from 'motion/react';
import { getAutomatStatus } from '../../../lib/automat';
import type { Subject } from '../../../types';
import { Icon } from '../../ui/Icon';
import { STATUS_META } from '../../ui/statusMeta';

const KIND_ORDER = { risk: 0, progress: 1, unclear: 2, closed: 3 } as const;

export function SubjectsBarChart({ subjects }: { subjects: Subject[] }) {
  const reduceMotion = useReducedMotion();

  if (subjects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
        <span className="icon-tile icon-tile-lg" style={{ background: 'var(--tint-sky)', color: 'var(--color-accent)' }}>
          <Icon name="book" size={22} />
        </span>
        <p className="text-sm font-semibold text-[var(--color-ink-soft)]">Пока нет предметов для прогресса.</p>
      </div>
    );
  }

  const rows = [...subjects]
    .map((s) => ({ subject: s, status: getAutomatStatus(s) }))
    .sort((a, b) => KIND_ORDER[a.status.kind] - KIND_ORDER[b.status.kind] || b.status.progressPct - a.status.progressPct);

  return (
    <div className="flex max-h-80 flex-col gap-3 overflow-y-auto pr-1">
      {rows.map(({ subject, status }, i) => (
        <div key={subject.id} className="flex items-center gap-3">
          <span className="w-[42%] shrink-0 truncate text-sm font-bold text-[var(--color-ink)] sm:w-[38%]" title={subject.name}>
            {subject.name}
          </span>
          <div className="h-3 flex-1 overflow-hidden rounded-full" style={{ background: 'var(--color-card-inset)', boxShadow: 'var(--elev-pressed)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: STATUS_META[status.kind].color }}
              initial={{ width: reduceMotion ? `${status.progressPct}%` : 0 }}
              animate={{ width: `${status.progressPct}%` }}
              transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : i * 0.04, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <span className="w-10 shrink-0 text-right text-xs font-bold tabular-nums text-[var(--color-ink-soft)]">{status.progressPct}%</span>
        </div>
      ))}
    </div>
  );
}
