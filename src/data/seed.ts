import { newId } from '../lib/id';
import type { Subject } from '../types';

/**
 * Starter subjects taken from the student's schedule screenshot.
 * Goal types are sensible defaults (mix of all four modes for a working demo) —
 * edit any subject's conditions in the app once the real automat rules are known.
 */
export function createSeedSubjects(): Subject[] {
  const now = Date.now();
  const base: Omit<Subject, 'id' | 'grades' | 'absences' | 'createdAt'>[] = [
    { name: 'Микроэкономика', goalType: 'count', countGoal: { required: 8 } },
    { name: 'ОРГ', goalType: 'count', countGoal: { required: 6 } },
    { name: 'Право', goalType: 'count', countGoal: { required: 6 } },
    { name: 'Теория менеджмента', goalType: 'average', averageGoal: { minAverage: 4, minCount: 6 } },
    { name: 'Психология и адаптация', goalType: 'count', countGoal: { required: 5 } },
    {
      name: 'БЖД',
      goalType: 'checklist',
      checklist: [
        { id: newId(), label: 'Показать тетрадь', done: false },
        { id: newId(), label: 'Сдать реферат', done: false },
      ],
    },
    { name: 'Выш. мат', goalType: 'average', averageGoal: { minAverage: 4.5, minCount: 8 } },
    { name: 'Ин.яз', goalType: 'count', countGoal: { required: 8 } },
    {
      name: 'Физ-ра',
      goalType: 'checklist',
      checklist: [
        { id: newId(), label: 'Сдать нормативы', done: false },
        { id: newId(), label: 'Посещение секции', done: false },
      ],
    },
    { name: 'ИТС', goalType: 'count', countGoal: { required: 6 } },
    { name: 'История Узбекистана', goalType: 'unclear' },
  ];

  return base.map((s) => ({
    ...s,
    id: newId(),
    grades: [],
    absences: 0,
    createdAt: now,
  }));
}
