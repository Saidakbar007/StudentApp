import { useState } from 'react';
import { useStore } from '../../store/useStore';
import type { Subject } from '../../types';
import { Button } from '../ui/Button';
import { SubjectCard } from './SubjectCard';
import { SubjectForm } from './SubjectForm';
import { SubjectPhotoImportModal } from './SubjectPhotoImportModal';

export function SubjectsView() {
  const subjects = useStore((s) => s.subjects);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="nb-heading text-xl">Предметы</h2>
        <div className="flex gap-2">
          <Button onClick={() => setPhotoOpen(true)}>📷 Импорт по фото</Button>
          <Button
            variant="yellow"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            + Добавить предмет
          </Button>
        </div>
      </div>

      {subjects.length === 0 ? (
        <div className="nb-card p-8 text-center text-gray-400">
          Пока нет ни одного предмета. Добавь первый предмет или импортируй список по фото.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <SubjectCard
              key={s.id}
              subject={s}
              onEdit={(subject) => {
                setEditing(subject);
                setFormOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {formOpen && <SubjectForm key={editing?.id ?? 'new'} onClose={() => setFormOpen(false)} subject={editing} />}
      <SubjectPhotoImportModal open={photoOpen} onClose={() => setPhotoOpen(false)} />
    </div>
  );
}
