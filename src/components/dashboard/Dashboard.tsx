import { aggregateAutomatStatus, getAutomatStatus } from '../../lib/automat';
import { useStore } from '../../store/useStore';
import { PulseWidget } from '../three/PulseWidget';
import { StatusBadge } from '../ui/Badge';
import { QuickAddBar } from './QuickAddBar';
import { StatsBento } from './StatsBento';

export function Dashboard({ onNavigate }: { onNavigate: (tab: 'subjects' | 'homework') => void }) {
  const subjects = useStore((s) => s.subjects);
  const homework = useStore((s) => s.homework);

  const aggregate = aggregateAutomatStatus(subjects);
  const riskSubjects = subjects.filter((s) => getAutomatStatus(s).kind === 'risk');
  const upcomingHomework = [...homework]
    .filter((h) => !h.done)
    .sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-4">
      <QuickAddBar />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <PulseWidget aggregate={aggregate} />
        </div>
        <div className="flex flex-col gap-3 lg:col-span-2">
          <StatsBento aggregate={aggregate} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="nb-card flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <h3 className="nb-heading text-sm text-gray-400">Предметы в зоне риска</h3>
            <button onClick={() => onNavigate('subjects')} className="text-xs text-[var(--color-accent)]">
              все предметы →
            </button>
          </div>
          {riskSubjects.length === 0 ? (
            <p className="text-sm text-gray-500">Рисковых предметов нет. Так держать!</p>
          ) : (
            riskSubjects.map((s) => {
              const status = getAutomatStatus(s);
              return (
                <div key={s.id} className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] py-1 text-sm">
                  <span>{s.name}</span>
                  <StatusBadge kind={status.kind}>риск</StatusBadge>
                </div>
              );
            })
          )}
        </div>

        <div className="nb-card flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <h3 className="nb-heading text-sm text-gray-400">Ближайшие ДЗ</h3>
            <button onClick={() => onNavigate('homework')} className="text-xs text-[var(--color-accent)]">
              все ДЗ →
            </button>
          </div>
          {upcomingHomework.length === 0 ? (
            <p className="text-sm text-gray-500">Нет активных домашних заданий.</p>
          ) : (
            upcomingHomework.map((h) => (
              <div key={h.id} className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] py-1 text-sm">
                <span>{h.title}</span>
                <span className="text-xs text-gray-400">{h.subjectName ?? ''} {h.deadline ? `· ${h.deadline}` : ''}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
