import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createSeedSchedule, createSeedSubjects } from '../data/seed';
import { newId } from '../lib/id';
import type { BackupPayload } from '../lib/exportImport';
import type { ChecklistItem, Grade, GradeValue, Homework, ScheduleEntry, Settings, Subject } from '../types';

interface AppState {
  subjects: Subject[];
  homework: Homework[];
  schedule: ScheduleEntry[];
  settings: Settings;

  // subjects
  addSubject: (subject: Omit<Subject, 'id' | 'grades' | 'absences' | 'createdAt'>) => string;
  updateSubject: (id: string, patch: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  addGrade: (subjectId: string, value: GradeValue, note?: string) => string;
  removeGrade: (subjectId: string, gradeId: string) => void;
  setAbsences: (subjectId: string, absences: number) => void;
  toggleChecklistItem: (subjectId: string, itemId: string) => void;
  addChecklistItem: (subjectId: string, label: string) => void;
  removeChecklistItem: (subjectId: string, itemId: string) => void;
  findSubjectByName: (name: string) => Subject | undefined;

  // homework
  addHomework: (hw: Omit<Homework, 'id' | 'createdAt' | 'done'>) => string;
  updateHomework: (id: string, patch: Partial<Homework>) => void;
  toggleHomeworkDone: (id: string) => void;
  deleteHomework: (id: string) => void;

  // schedule
  addScheduleEntry: (entry: Omit<ScheduleEntry, 'id'>) => void;
  updateScheduleEntry: (id: string, patch: Partial<ScheduleEntry>) => void;
  deleteScheduleEntry: (id: string) => void;
  replaceScheduleDay: (day: number, entries: Omit<ScheduleEntry, 'id'>[]) => void;

  // settings
  updateSettings: (patch: Partial<Settings>) => void;

  // backup
  exportState: () => BackupPayload;
  importState: (payload: BackupPayload) => void;
  resetAll: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  voiceLang: 'ru-RU',
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => {
      const seedSubjects = createSeedSubjects();
      return {
      subjects: seedSubjects,
      homework: [],
      schedule: createSeedSchedule(seedSubjects),
      settings: DEFAULT_SETTINGS,

      addSubject: (subject) => {
        const id = newId();
        set((state) => ({
          subjects: [...state.subjects, { ...subject, id, grades: [], absences: 0, createdAt: Date.now() }],
        }));
        return id;
      },

      updateSubject: (id, patch) =>
        set((state) => ({
          subjects: state.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        })),

      deleteSubject: (id) =>
        set((state) => ({
          subjects: state.subjects.filter((s) => s.id !== id),
          homework: state.homework.filter((h) => h.subjectId !== id),
          schedule: state.schedule.filter((e) => e.subjectId !== id),
        })),

      addGrade: (subjectId, value, note) => {
        const id = newId();
        set((state) => ({
          subjects: state.subjects.map((s) => {
            if (s.id !== subjectId) return s;
            const grade: Grade = { id, value, date: new Date().toISOString(), note };
            return { ...s, grades: [...s.grades, grade] };
          }),
        }));
        return id;
      },

      removeGrade: (subjectId, gradeId) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id === subjectId ? { ...s, grades: s.grades.filter((g) => g.id !== gradeId) } : s,
          ),
        })),

      setAbsences: (subjectId, absences) =>
        set((state) => ({
          subjects: state.subjects.map((s) => (s.id === subjectId ? { ...s, absences: Math.max(0, absences) } : s)),
        })),

      toggleChecklistItem: (subjectId, itemId) =>
        set((state) => ({
          subjects: state.subjects.map((s) => {
            if (s.id !== subjectId) return s;
            const checklist = (s.checklist ?? []).map((i) => (i.id === itemId ? { ...i, done: !i.done } : i));
            return { ...s, checklist };
          }),
        })),

      addChecklistItem: (subjectId, label) =>
        set((state) => ({
          subjects: state.subjects.map((s) => {
            if (s.id !== subjectId) return s;
            const item: ChecklistItem = { id: newId(), label, done: false };
            return { ...s, checklist: [...(s.checklist ?? []), item] };
          }),
        })),

      removeChecklistItem: (subjectId, itemId) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id === subjectId ? { ...s, checklist: (s.checklist ?? []).filter((i) => i.id !== itemId) } : s,
          ),
        })),

      findSubjectByName: (name) => {
        const norm = name.trim().toLowerCase();
        return get().subjects.find(
          (s) => s.name.trim().toLowerCase() === norm || s.name.toLowerCase().includes(norm) || norm.includes(s.name.toLowerCase()),
        );
      },

      addHomework: (hw) => {
        const id = newId();
        set((state) => ({
          homework: [...state.homework, { ...hw, id, done: false, createdAt: Date.now() }],
        }));
        return id;
      },

      updateHomework: (id, patch) =>
        set((state) => ({
          homework: state.homework.map((h) => (h.id === id ? { ...h, ...patch } : h)),
        })),

      toggleHomeworkDone: (id) =>
        set((state) => ({
          homework: state.homework.map((h) => (h.id === id ? { ...h, done: !h.done } : h)),
        })),

      deleteHomework: (id) =>
        set((state) => ({ homework: state.homework.filter((h) => h.id !== id) })),

      addScheduleEntry: (entry) =>
        set((state) => ({ schedule: [...state.schedule, { ...entry, id: newId() }] })),

      updateScheduleEntry: (id, patch) =>
        set((state) => ({
          schedule: state.schedule.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),

      deleteScheduleEntry: (id) =>
        set((state) => ({ schedule: state.schedule.filter((e) => e.id !== id) })),

      replaceScheduleDay: (day, entries) =>
        set((state) => ({
          schedule: [...state.schedule.filter((e) => e.day !== day), ...entries.map((e) => ({ ...e, id: newId() }))],
        })),

      updateSettings: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),

      exportState: () => {
        const state = get();
        return {
          version: 1,
          exportedAt: new Date().toISOString(),
          subjects: state.subjects,
          homework: state.homework,
          schedule: state.schedule,
          settings: state.settings,
        };
      },

      importState: (payload) =>
        set({
          subjects: payload.subjects,
          homework: payload.homework,
          schedule: payload.schedule,
          settings: { ...DEFAULT_SETTINGS, ...payload.settings },
        }),

      resetAll: () => {
        const freshSubjects = createSeedSubjects();
        set({
          subjects: freshSubjects,
          homework: [],
          schedule: createSeedSchedule(freshSubjects),
          settings: DEFAULT_SETTINGS,
        });
      },
      };
    },
    {
      name: 'avtomat-tracker-storage',
      version: 1,
    },
  ),
);
