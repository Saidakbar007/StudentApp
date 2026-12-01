import { motion } from 'motion/react';
import { useState } from 'react';
import { getAutomatStatus } from '../../lib/automat';
import { useStore } from '../../store/useStore';
import type { GradeValue, Subject } from '../../types';
import type { MascotEmotion } from '../mascot/emotions';
import { Sticker } from '../mascot/Sticker';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';
import { GRADE_META } from '../ui/statusMeta';
import { useToast } from '../ui/toastContext';

interface Props {
  subject: Subject;
  onEdit: (s: Subject) => void;
  /** At most one card on the whole Subjects screen gets 'cool-class', at most one gets 'cry' —
   * picked by the parent so the screen never clutters with a sticker on every card. */
  sticker?: MascotEmotion | null;
}

export function SubjectCard({ subject, onEdit, sticker }: Props) {
  const addGrade = useStore((s) => s.addGrade);
  const removeGrade = useStore((s) => s.removeGrade);
  const deleteSubject = useStore((s) => s.deleteSubject);
  const setAbsences = useStore((s) => s.setAbsences);
  const toggleChecklistItem = useStore((s) => s.toggleChecklistItem);
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const status = getAutomatStatus(subject);

  return (
    <motion.div layout className="nb-card flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="nb-heading min-w-0 flex-1 text-base leading-tight text-[var(--color-ink)]">{subject.name}</h3>
        {sticker && <Sticker pose={sticker} size={40} captionPosition="none" className="shrink-0" />}
        <StatusBadge kind={status.kind}>
          {status.kind === 'closed' ? 'закрыт' : status.kind === 'risk' ? 'риск' : status.kind === 'unclear' ? 'уточнить' : 'идёт'}
        </StatusBadge>
      </div>

      <ProgressBar pct={status.progressPct} kind={status.kind} />
      <p className="text-sm font-semibold text-[var(--color-ink-soft)]">{status.detail}</p>

      {subject.goalType === 'checklist' && (
        <ul className="flex flex-col gap-1.5">
          {(subject.checklist ?? []).map((item) => (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleChecklistItem(subject.id, item.id)}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                <span className={item.done ? 'text-[var(--color-ink-faint)] line-through' : 'text-[var(--color-ink)]'}>{item.label}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {subject.grades.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {subject.grades.map((g) => (
            <button
              key={g.id}
              onClick={() => removeGrade(subject.id, g.id)}
              title="Удалить оценку"
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold transition-transform active:scale-90"
              style={{ background: GRADE_META[g.value].tint, color: GRADE_META[g.value].color }}
            >
              {g.value}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-1.5">
        {([5, 4, 3, 2] as GradeValue[]).map((v) => (
          <button
            key={v}
            onClick={() => {
              addGrade(subject.id, v);
              toast.show(`${subject.name}: поставлена оценка ${v}`, 'success');
            }}
            className="nb-btn flex-1 !px-0 !py-2 text-sm"
            style={{ color: GRADE_META[v].color }}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-[var(--color-ink-soft)]">Н-ок:</span>
          <button className="nb-btn !h-7 !w-7 !rounded-full !p-0" onClick={() => setAbsences(subject.id, subject.absences - 1)}>
            <Icon name="minus" size={13} />
          </button>
          <span className="w-4 text-center font-extrabold tabular-nums text-[var(--color-ink)]">{subject.absences}</span>
          <button className="nb-btn !h-7 !w-7 !rounded-full !p-0" onClick={() => setAbsences(subject.id, subject.absences + 1)}>
            <Icon name="plus" size={13} />
          </button>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => onEdit(subject)} className="!px-2.5 !py-1.5 text-xs">
            <Icon name="edit" size={13} />
            Изменить
          </Button>
          {confirmDelete ? (
            <Button variant="red" className="!px-2.5 !py-1.5 text-xs" onClick={() => deleteSubject(subject.id)}>
              Точно?
            </Button>
          ) : (
            <Button className="!px-2.5 !py-1.5 text-xs" onClick={() => setConfirmDelete(true)} onBlur={() => setConfirmDelete(false)}>
              Удалить
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
