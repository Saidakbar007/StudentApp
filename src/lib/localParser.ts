import type { GradeValue, ParsedQuickAddResult, Subject } from '../types';

const GRADE_WORDS: Record<string, GradeValue> = {
  пятерку: 5, пятёрку: 5, пятерка: 5, пятёрка: 5, отлично: 5, пять: 5,
  четверку: 4, четвёрку: 4, четверка: 4, четвёрка: 4, хорошо: 4, четыре: 4,
  тройку: 3, тройка: 3, удовлетворительно: 3, три: 3,
  двойку: 2, двойка: 2, неудовлетворительно: 2, два: 2,
};

const HOMEWORK_KEYWORDS = ['задали', 'дз', 'домашк', 'домашнее задание', 'нужно сделать', 'принести', 'подготовить', 'выучить', 'сдать'];

const WEEKDAY_INDEX: Record<string, number> = {
  понедельник: 0, вторник: 1, среда: 2, среду: 2, четверг: 3, пятница: 4, пятницу: 4,
  суббота: 5, субботу: 5, воскресенье: 6,
};

// Colloquial/short forms a student is likely to say out loud. Matched only against subjects that
// actually exist (by exact name below), so renaming or deleting a subject can't cause a stale
// abbreviation to misfire onto a different one. Covers the 3-letter acronyms (БЖД/ОРГ/ИТС) that the
// generic "words longer than 3 chars" matching would otherwise never catch.
const SUBJECT_ABBREVIATIONS: Record<string, string[]> = {
  'Выш. мат': ['матан', 'вышка', 'выш мат', 'вышмат', 'математика'],
  'Физ-ра': ['физра', 'физ-ра', 'физкультура'],
  'Ин.яз': ['английский', 'англ', 'инглиш', 'иностранный'],
  'Психология и адаптация': ['психология', 'псих'],
  'Теория менеджмента': ['менеджмент'],
  Микроэкономика: ['микра', 'микроэка'],
  БЖД: ['бжд', 'безопасность жизнедеятельности'],
  ОРГ: ['орг'],
  ИТС: ['итс'],
  'История Узбекистана': ['историяузб', 'истории'],
};

function normalize(text: string): string {
  return text.toLowerCase().replace(/[.,!?;:]/g, ' ').replace(/\s+/g, ' ').trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWord(norm: string, word: string): boolean {
  return new RegExp(`\\b${escapeRegExp(word)}\\b`, 'i').test(norm);
}

function findSubjectName(text: string, subjects: Subject[]): string | null {
  const norm = normalize(text);
  let best: { name: string; score: number } | null = null;

  for (const s of subjects) {
    const candidates = [
      ...normalize(s.name).split(' ').filter((w) => w.length > 3),
      ...(SUBJECT_ABBREVIATIONS[s.name] ?? []),
    ];
    for (const candidate of candidates) {
      if (containsWord(norm, candidate) && (!best || candidate.length > best.score)) {
        best = { name: s.name, score: candidate.length };
      }
    }
  }
  return best?.name ?? null;
}

function extractDeadline(text: string): string | undefined {
  const norm = normalize(text);
  const today = new Date();

  if (/\bзавтра\b/.test(norm)) {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }
  if (/\bсегодня\b/.test(norm)) {
    return today.toISOString().slice(0, 10);
  }
  for (const [word, idx] of Object.entries(WEEKDAY_INDEX)) {
    if (norm.includes(word)) {
      const currentIdx = (today.getDay() + 6) % 7; // Monday = 0
      let diff = idx - currentIdx;
      if (diff <= 0) diff += 7;
      const d = new Date(today);
      d.setDate(d.getDate() + diff);
      return d.toISOString().slice(0, 10);
    }
  }
  const dateMatch = norm.match(/(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?/);
  if (dateMatch) {
    const day = Number(dateMatch[1]);
    const month = Number(dateMatch[2]) - 1;
    const year = dateMatch[3] ? Number(dateMatch[3].length === 2 ? `20${dateMatch[3]}` : dateMatch[3]) : today.getFullYear();
    const d = new Date(year, month, day);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  return undefined;
}

/** Fast, offline heuristic parser: pulls grades and homework out of a free-form Russian phrase. */
export function parseQuickAddLocal(text: string, subjects: Subject[]): ParsedQuickAddResult {
  const result: ParsedQuickAddResult = { grades: [], homework: [], source: 'local', raw: text };
  if (!text.trim()) return result;

  const norm = normalize(text);
  // Unlike homework (which may legitimately have no subject), a grade with a wrong, guessed
  // subject is a real data-integrity bug — so grades only get added when a subject is actually
  // recognized, never a silent fallback to "the first subject in the list".
  const subjectName = findSubjectName(text, subjects);

  const digitGrade = norm.match(/(?<!\d)([2345])(?!\d)/);
  let gradeValue: GradeValue | null = digitGrade ? (Number(digitGrade[1]) as GradeValue) : null;
  if (!gradeValue) {
    for (const [word, val] of Object.entries(GRADE_WORDS)) {
      if (containsWord(norm, word)) {
        gradeValue = val;
        break;
      }
    }
  }

  const hasHomeworkKeyword = HOMEWORK_KEYWORDS.some((kw) => norm.includes(kw));

  if (gradeValue && subjectName) {
    result.grades.push({ subjectName, value: gradeValue });
  }

  if (hasHomeworkKeyword) {
    const deadline = extractDeadline(text);
    const splitRegex = new RegExp(`(?:${HOMEWORK_KEYWORDS.join('|')})`, 'i');
    const parts = text.split(splitRegex);
    const rawTitle = parts[1]?.trim() || text.trim();
    const title = rawTitle.replace(/^[:\-–\s]+/, '').replace(/\s+к\s+(пятниц\w*|понедельник\w*|вторник\w*|сред\w*|четверг\w*|суббот\w*|воскресень\w*|завтра|сегодня).*$/i, '').trim();
    result.homework.push({
      subjectName: subjectName ?? 'Без предмета',
      title: title || 'Домашнее задание',
      deadline,
    });
  }

  return result;
}
