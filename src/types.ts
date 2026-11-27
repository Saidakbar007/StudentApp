export type GradeValue = 2 | 3 | 4 | 5;

export type GoalType = 'count' | 'average' | 'checklist' | 'unclear';

export interface Grade {
  id: string;
  value: GradeValue;
  date: string; // ISO date
  note?: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface CountGoal {
  required: number;
}

export interface AverageGoal {
  minAverage: number;
  minCount: number;
}

export interface Subject {
  id: string;
  name: string;
  goalType: GoalType;
  countGoal?: CountGoal;
  averageGoal?: AverageGoal;
  checklist?: ChecklistItem[];
  grades: Grade[];
  absences: number;
  createdAt: number;
}

export interface Homework {
  id: string;
  subjectId: string | null;
  subjectName?: string;
  title: string;
  deadline?: string; // ISO date
  done: boolean;
  createdAt: number;
  note?: string;
}

export interface ScheduleEntry {
  id: string;
  day: number; // 0 = Понедельник ... 6 = Воскресенье
  timeStart: string; // "09:00"
  timeEnd: string; // "10:20"
  subjectId?: string | null;
  subjectName: string;
  type?: string; // лекция / практика / семинар
  room?: string;
  note?: string;
}

export interface Settings {
  geminiApiKey: string;
  geminiModel: string;
  voiceLang: string;
}

export type AutomatStatusKind = 'closed' | 'progress' | 'risk' | 'unclear';

export interface AutomatStatus {
  kind: AutomatStatusKind;
  label: string;
  detail: string;
  progressPct: number; // 0..100
  average: number | null;
}

export interface ParsedQuickAddResult {
  grades: { subjectName: string; value: GradeValue; note?: string }[];
  homework: { subjectName: string; title: string; deadline?: string }[];
  source: 'local' | 'ai';
  raw?: string;
}

export interface ParsedScheduleEntry {
  day: number;
  timeStart: string;
  timeEnd: string;
  subject: string;
  type?: string;
  room?: string;
  note?: string;
}

export interface ParsedSubjectImport {
  name: string;
  grades?: GradeValue[];
}
