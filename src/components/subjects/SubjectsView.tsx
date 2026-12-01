import { motion } from 'motion/react';
import { useState } from 'react';
import { getAutomatStatus } from '../../lib/automat';
import { useStore } from '../../store/useStore';
import type { Subject } from '../../types';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { SubjectCard } from './SubjectCard';
import { SubjectForm } from './SubjectForm';
import { SubjectPhotoImportModal } from './SubjectPhotoImportModal';

export function SubjectsView() {
  const subjects = useStore((s) => s.subjects);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  // At most one "doing great" and one "at risk" sticker across the whole grid — never one per
  // card, which would clutter the screen and violate the "max 2 stickers at once" rule.
  const coolClassId = subjects.find((s) => {
    const status = getAutomatStatus(s);
    return status.kind === 'closed' || (status.kind === 'progress' && status.progressPct >= 75);
  })?.id;
  const cryId = subjects.find((s) => getAutomatStatus(s).kind === 'risk' && s.id !== coolClassId)?.id;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="nb-heading text-xl text-[var(--color-ink)]">Предметы</h2>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setPhotoOpen(true)}>
            <Icon name="camera" size={16} />
            Импорт по фото
          </Button>
          <Button
            variant="yellow"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Icon name="plus" size={16} />
            Добавить предмет
          </Button>
        </div>
      </div>

      {subjects.length === 0 ? (
        <div className="nb-card flex flex-col items-center gap-3 p-10 text-center">
          <span className="icon-tile icon-tile-lg" style={{ background: 'var(--tint-violet)', color: 'var(--color-accent)' }}>
            <Icon name="subjects" size={24} />
          </span>
          <p className="max-w-xs font-semibold text-[var(--color-ink-soft)]">Пока нет ни одного предмета. Добавь первый предмет вручную или импортируй список по фото.</p>
          <div className="flex gap-2">
            <Button onClick={() => setPhotoOpen(true)}>Импорт по фото</Button>
            <Button variant="yellow" onClick={() => setFormOpen(true)}>
              Добавить предмет
            </Button>
          </div>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.04 } } }}
        >
          {subjects.map((s) => (
            <motion.div key={s.id} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.3 }}>
              <SubjectCard
                subject={s}
                sticker={s.id === coolClassId ? 'cool-class' : s.id === cryId ? 'cry' : null}
                onEdit={(subject) => {
                  setEditing(subject);
                  setFormOpen(true);
                }}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {formOpen && <SubjectForm key={editing?.id ?? 'new'} onClose={() => setFormOpen(false)} subject={editing} />}
      <SubjectPhotoImportModal open={photoOpen} onClose={() => setPhotoOpen(false)} />
    </div>
  );
}
