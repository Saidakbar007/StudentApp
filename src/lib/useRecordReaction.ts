import { useEffect, useRef, useState } from 'react';
import { REACTION_DURATION_MS } from '../components/mascot/emotions';
import { useStore } from '../store/useStore';
import { getAutomatStatus } from './automat';

export type RecordReactionKind = 'hooray' | 'wow' | 'approve';

/**
 * Watches the real subjects/homework data (mounted once, app-wide) and derives a one-shot
 * celebration whenever something is actually added — a closed automat beats a 5 beats a plain
 * add — so the reaction always matches real data, never a guessed/fabricated outcome.
 */
export function useRecordReaction(): RecordReactionKind | null {
  const subjects = useStore((s) => s.subjects);
  const homework = useStore((s) => s.homework);

  const [reaction, setReaction] = useState<{ kind: RecordReactionKind; expires: number } | null>(null);
  const initialized = useRef(false);
  const prevGradeIds = useRef<Set<string>>(new Set());
  const prevHomeworkIds = useRef<Set<string>>(new Set());
  const prevClosed = useRef<Set<string>>(new Set());
  const [, forceTick] = useState(0);

  useEffect(() => {
    const gradeIds = new Set<string>();
    let newFive = false;
    for (const s of subjects) {
      for (const g of s.grades) {
        gradeIds.add(g.id);
        if (g.value === 5 && !prevGradeIds.current.has(g.id)) newFive = true;
      }
    }
    const homeworkIds = new Set(homework.map((h) => h.id));
    const closedIds = new Set(subjects.filter((s) => getAutomatStatus(s).kind === 'closed').map((s) => s.id));

    if (initialized.current) {
      const newlyClosed = [...closedIds].some((id) => !prevClosed.current.has(id));
      const newGrade = [...gradeIds].some((id) => !prevGradeIds.current.has(id));
      const newHomework = [...homeworkIds].some((id) => !prevHomeworkIds.current.has(id));

      let kind: RecordReactionKind | null = null;
      if (newlyClosed) kind = 'hooray';
      else if (newFive) kind = 'wow';
      else if (newGrade || newHomework) kind = 'approve';

      if (kind) setReaction({ kind, expires: Date.now() + REACTION_DURATION_MS });
    }

    initialized.current = true;
    prevGradeIds.current = gradeIds;
    prevHomeworkIds.current = homeworkIds;
    prevClosed.current = closedIds;
  }, [subjects, homework]);

  useEffect(() => {
    if (!reaction) return;
    const delay = reaction.expires - Date.now();
    const t = setTimeout(() => forceTick((v) => v + 1), Math.max(50, delay));
    return () => clearTimeout(t);
  }, [reaction]);

  return reaction && reaction.expires > Date.now() ? reaction.kind : null;
}
