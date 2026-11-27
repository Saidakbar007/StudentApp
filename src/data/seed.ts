import { newId } from '../lib/id';
import type { ScheduleEntry, Subject } from '../types';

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
    { name: 'Основы российской государственности', goalType: 'count', countGoal: { required: 6 } },
    {
      name: 'Элективные дисциплины по физической культуре и спорту',
      goalType: 'checklist',
      checklist: [
        { id: newId(), label: 'Сдать нормативы', done: false },
        { id: newId(), label: 'Посещение секции', done: false },
      ],
    },
  ];

  return base.map((s) => ({
    ...s,
    id: newId(),
    grades: [],
    absences: 0,
    createdAt: now,
  }));
}

/**
 * Starter weekly schedule, transcribed from the student's timetable photo for group 6203
 * (the week of 30.11.2026–04.12.2026 was used just to identify which week — the app's schedule
 * is a recurring weekly template keyed by day-of-week, not by calendar date, so these entries
 * repeat every week rather than being pinned to those specific dates).
 */
export function createSeedSchedule(subjects: Subject[]): ScheduleEntry[] {
  const subjectId = (name: string) => subjects.find((s) => s.name === name)?.id ?? null;

  const raw: Omit<ScheduleEntry, 'id' | 'subjectId'>[] = [
    // Понедельник
    { day: 0, timeStart: '09:00', timeEnd: '10:20', subjectName: 'Основы российской государственности', note: 'ст. преп. Алиева В.Р.' },
    { day: 0, timeStart: '10:30', timeEnd: '11:50', subjectName: 'БЖД', type: 'практ. зан.', room: '2/305', note: 'преп. Брагер Д.А.' },
    { day: 0, timeStart: '12:30', timeEnd: '13:50', subjectName: 'Ин.яз', type: 'практ. зан.', room: '1/404', note: 'ст. преп. Маджитова О.М.' },
    // Вторник
    { day: 1, timeStart: '09:00', timeEnd: '10:20', subjectName: 'ИТС', type: 'лабр. зан.', room: '3/303', note: 'ст. преп. Сагидуллин Ф.Р.' },
    { day: 1, timeStart: '10:30', timeEnd: '11:50', subjectName: 'Право', type: 'практ. зан.', room: '3/209', note: 'доц. Архангельская Е.Г.' },
    { day: 1, timeStart: '12:30', timeEnd: '13:50', subjectName: 'Физ-ра', type: 'практ. зан.', room: 'спорт зал', note: 'PhD Разуваева И.Ю.' },
    // Среда
    { day: 2, timeStart: '09:00', timeEnd: '10:20', subjectName: 'Основы российской государственности', type: 'практ. зан.', room: '3/114', note: 'ст. преп. Алиева В.Р.' },
    { day: 2, timeStart: '10:25', timeEnd: '11:45', subjectName: 'Микроэкономика', type: 'практ. зан.', room: '3/307', note: 'преп. Газиева Н.Д.' },
    { day: 2, timeStart: '11:50', timeEnd: '12:30', subjectName: 'Кураторский час', room: '1/305', note: 'Шокирова Джамила Зокировна' },
    // Четверг
    { day: 3, timeStart: '09:00', timeEnd: '10:20', subjectName: 'Теория менеджмента', type: 'лекц.' },
    { day: 3, timeStart: '10:30', timeEnd: '11:50', subjectName: 'Выш. мат', type: 'практ. зан.', room: '3/209', note: 'преп. Калмуратов И.Ж.' },
    // Пятница
    { day: 4, timeStart: '09:00', timeEnd: '10:20', subjectName: 'Теория менеджмента', type: 'практ. зан.', room: '1/402', note: 'преп. Алимжанов Д.Р.' },
    { day: 4, timeStart: '10:30', timeEnd: '11:50', subjectName: 'Элективные дисциплины по физической культуре и спорту', room: 'спорт зал', note: 'PhD Разуваева И.Ю.' },
  ];

  return raw.map((e) => ({ ...e, id: newId(), subjectId: subjectId(e.subjectName) }));
}
