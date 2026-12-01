import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { aggregateAutomatStatus } from '../../lib/automat';
import { useStore } from '../../store/useStore';
import type { TabKey } from '../layout/nav';
import { Sticker } from '../mascot/Sticker';
import { Icon } from '../ui/Icon';
import { SubjectsBarChart } from './charts/BarChart';
import { DonutChart } from './charts/DonutChart';
import { Hero } from './Hero';
import { QuickAddBar } from './QuickAddBar';
import { StatsBento } from './StatsBento';
import { TodaySchedule } from './TodaySchedule';

const SOON_DAYS = 2;

function isDueSoon(deadline: string | undefined): boolean {
  if (!deadline) return false;
  const due = new Date(deadline);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + SOON_DAYS);
  return due <= cutoff;
}

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export function Dashboard({ onNavigate }: { onNavigate: (tab: TabKey) => void }) {
  const subjects = useStore((s) => s.subjects);
  const homework = useStore((s) => s.homework);
  const reduceMotion = useReducedMotion();

  const aggregate = aggregateAutomatStatus(subjects);
  const upcomingHomework = [...homework]
    .filter((h) => !h.done)
    .sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))
    .slice(0, 5);

  return (
    <motion.div
      className="flex flex-col gap-4"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } } }}
    >
      <motion.div variants={sectionVariants} transition={{ duration: 0.35 }}>
        <Hero />
      </motion.div>

      <motion.div variants={sectionVariants} transition={{ duration: 0.35 }}>
        <QuickAddBar />
      </motion.div>

      <motion.div variants={sectionVariants} transition={{ duration: 0.35 }}>
        <StatsBento aggregate={aggregate} />
      </motion.div>

      <motion.div variants={sectionVariants} transition={{ duration: 0.35 }} className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="nb-card flex flex-col gap-3 p-4">
          <h3 className="nb-heading text-sm text-[var(--color-ink)]">Прогресс по предметам</h3>
          <SubjectsBarChart subjects={subjects} />
        </div>
        <div className="nb-card flex flex-col gap-3 p-4">
          <h3 className="nb-heading text-sm text-[var(--color-ink)]">Статусы автоматов</h3>
          <DonutChart aggregate={aggregate} />
        </div>
      </motion.div>

      <motion.div variants={sectionVariants} transition={{ duration: 0.35 }} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TodaySchedule />

        <div className="nb-card flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="icon-tile icon-tile-sm" style={{ background: 'var(--tint-peach)', color: 'var(--color-amber)' }}>
                <Icon name="homework" size={14} />
              </span>
              <h3 className="nb-heading text-sm text-[var(--color-ink)]">Ближайшие ДЗ</h3>
            </div>
            <button onClick={() => onNavigate('homework')} className="flex items-center gap-0.5 text-xs font-bold text-[var(--color-accent)]">
              все ДЗ
              <Icon name="chevronRight" size={14} />
            </button>
          </div>
          <AnimatePresence>
            {isDueSoon(upcomingHomework[0]?.deadline) && <Sticker pose="remind" size={64} captionPosition="top" className="self-start" />}
          </AnimatePresence>
          {upcomingHomework.length === 0 ? (
            <p className="text-sm font-semibold text-[var(--color-ink-soft)]">Нет активных домашних заданий.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {upcomingHomework.map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-2 rounded-[16px] p-2.5" style={{ background: 'var(--color-card-inset)' }}>
                  <span className="truncate text-sm font-bold text-[var(--color-ink)]">{h.title}</span>
                  <span className="shrink-0 text-xs font-semibold text-[var(--color-ink-soft)]">
                    {h.subjectName ?? ''} {h.deadline ? `· ${h.deadline}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
