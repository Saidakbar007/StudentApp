import type { AutomatStatusKind, GradeValue } from '../../types';
import type { IconName } from './Icon';

/**
 * Single source of truth for how an automat status kind looks everywhere (badge, progress bar,
 * dashboard charts, subject card) — centralized so every screen renders the same color+icon+label
 * for "risk"/"closed"/etc. instead of each component keeping its own ad-hoc map.
 */
export interface StatusMetaEntry {
  color: string;
  tint: string;
  icon: IconName;
  label: string;
}

export const STATUS_META: Record<AutomatStatusKind, StatusMetaEntry> = {
  closed: { color: 'var(--color-success)', tint: 'var(--tint-mint)', icon: 'checkCircle', label: 'Закрыт' },
  progress: { color: 'var(--color-amber)', tint: 'var(--tint-peach)', icon: 'flame', label: 'В процессе' },
  risk: { color: 'var(--color-danger)', tint: 'var(--tint-pink)', icon: 'warning', label: 'Риск' },
  unclear: { color: 'var(--color-ink-soft)', tint: 'var(--tint-sky)', icon: 'help', label: 'Уточнить' },
};

export const GRADE_META: Record<GradeValue, { color: string; tint: string }> = {
  5: { color: 'var(--color-success)', tint: 'var(--tint-mint)' },
  4: { color: 'var(--color-accent)', tint: 'var(--tint-violet)' },
  3: { color: 'var(--color-amber)', tint: 'var(--tint-peach)' },
  2: { color: 'var(--color-danger)', tint: 'var(--tint-pink)' },
};
