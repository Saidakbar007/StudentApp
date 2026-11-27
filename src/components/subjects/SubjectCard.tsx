import { useState } from 'react';
import { getAutomatStatus } from '../../lib/automat';
import { useStore } from '../../store/useStore';
import type { GradeValue, Subject } from '../../types';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { useToast } from '../ui/toastContext';

const GRADE_COLORS: Record<GradeValue, string> = {
  5: 'var(--color-green)',
  4: 'var(--color-yellow)',
  3: 'var(--color-accent-peach)',
  2: 'var(--color-red)',
};

export function SubjectCard({ subject, onEdit }: { subject: Subject; onEdit: (s: Subject) => void }) {
  const addGrade = useStore((s) => s.addGrade);
  const removeGrade = useStore((s) => s.removeGrade);
  const deleteSubject = useStore((s) => s.deleteSubject);
  const setAbsences = useStore((s) => s.setAbsences);
  const toggleChecklistItem = useStore((s) => s.toggleChecklistItem);
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const status = getAutomatStatus(subject);

  return (
    <div className="nb-card flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="nb-heading text-base leading-tight">{subject.name}</h3>
        <StatusBadge kind={status.kind}>{status.kind === 'closed' ? '✓ закрыт' : status.kind === 'risk' ? '⚠ риск' : status.kind === 'unclear' ? '?' : '…'}</StatusBadge>
      </div>

      <ProgressBar pct={status.progressPct} kind={status.kind} />
      <p className="text-sm text-gray-300">{status.detail}</p>

      {subject.goalType === 'checklist' && (
        <ul className="flex flex-col gap-1">
          {(subject.checklist ?? []).map((item) => (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleChecklistItem(subject.id, item.id)}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                <span className={item.done ? 'text-gray-500 line-through' : ''}>{item.label}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {subject.grades.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {subject.grades.map((g) => (
            <button
              key={g.id}
              onClick={() => removeGrade(subject.id, g.id)}
              title="Удалить оценку"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-card-solid)] text-xs font-semibold"
              style={{ color: GRADE_COLORS[g.value] }}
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
            className="nb-btn flex-1 !px-0 !py-1.5 text-sm"
            style={{ color: GRADE_COLORS[v] }}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-1.5">
          <span>Н-ок:</span>
          <button className="nb-btn !px-2 !py-0.5 text-xs" onClick={() => setAbsences(subject.id, subject.absences - 1)}>
            −
          </button>
          <span className="font-bold text-white">{subject.absences}</span>
          <button className="nb-btn !px-2 !py-0.5 text-xs" onClick={() => setAbsences(subject.id, subject.absences + 1)}>
            +
          </button>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => onEdit(subject)} className="!px-2 !py-1 text-xs">
            Изменить
          </Button>
          {confirmDelete ? (
            <Button variant="red" className="!px-2 !py-1 text-xs" onClick={() => deleteSubject(subject.id)}>
              Точно?
            </Button>
          ) : (
            <Button className="!px-2 !py-1 text-xs" onClick={() => setConfirmDelete(true)} onBlur={() => setConfirmDelete(false)}>
              Удалить
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
