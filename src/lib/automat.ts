import type { AutomatStatus, Subject } from '../types';

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function getSubjectAverage(subject: Subject): number | null {
  return average(subject.grades.map((g) => g.value));
}

/** Minimum average on `slots` upcoming grades needed to reach `targetAvg` across `minCount` total grades. */
function neededAverageOnRemaining(sum: number, count: number, minCount: number, targetAvg: number): number {
  const slots = minCount - count;
  if (slots <= 0) return targetAvg;
  return (targetAvg * minCount - sum) / slots;
}

/** Smallest number of additional 5s needed to pull the average up to target, once minCount is already met. */
function fivesNeededToReachAverage(sum: number, count: number, targetAvg: number): number | null {
  if (count === 0) return null;
  for (let k = 0; k <= 60; k++) {
    if ((sum + 5 * k) / (count + k) >= targetAvg - 1e-9) return k;
  }
  return null;
}

export function getAutomatStatus(subject: Subject): AutomatStatus {
  const grades = subject.grades;
  const avg = getSubjectAverage(subject);
  const sum = grades.reduce((a, g) => a + g.value, 0);
  const count = grades.length;

  if (subject.goalType === 'unclear') {
    return {
      kind: 'unclear',
      label: 'Уточнить у преподавателя',
      detail: 'Условия автомата пока не известны — поставь отметку, когда узнаешь.',
      progressPct: 0,
      average: avg,
    };
  }

  if (subject.goalType === 'checklist') {
    const items = subject.checklist ?? [];
    const done = items.filter((i) => i.done).length;
    const total = items.length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    const closed = total > 0 && done === total;
    return {
      kind: closed ? 'closed' : total === 0 ? 'unclear' : 'progress',
      label: closed ? 'Автомат закрыт' : total === 0 ? 'Нет условий' : `Выполнено ${done} из ${total}`,
      detail: closed
        ? 'Все условия выполнены.'
        : total === 0
          ? 'Добавь особые условия (например, «показать тетрадь»).'
          : `Осталось: ${items.filter((i) => !i.done).map((i) => i.label).join(', ')}`,
      progressPct: pct,
      average: avg,
    };
  }

  if (subject.goalType === 'count') {
    const required = subject.countGoal?.required ?? 0;
    const remaining = Math.max(0, required - count);
    const closed = required > 0 && remaining === 0;
    const pct = required === 0 ? 0 : Math.min(100, Math.round((count / required) * 100));
    return {
      kind: closed ? 'closed' : required === 0 ? 'unclear' : 'progress',
      label: closed ? 'Автомат закрыт' : required === 0 ? 'Цель не задана' : `Осталось ${remaining} оценок`,
      detail: closed
        ? `Набрано ${count} из ${required} оценок.`
        : required === 0
          ? 'Укажи, сколько оценок нужно для автомата.'
          : `Поставлено ${count} из ${required}. Средний балл: ${avg ? avg.toFixed(2) : '—'}`,
      progressPct: pct,
      average: avg,
    };
  }

  // average goal
  const minAverage = subject.averageGoal?.minAverage ?? 0;
  const minCount = subject.averageGoal?.minCount ?? 0;
  if (minAverage === 0 || minCount === 0) {
    return {
      kind: 'unclear',
      label: 'Цель не задана',
      detail: 'Укажи минимальный средний балл и количество оценок.',
      progressPct: 0,
      average: avg,
    };
  }
  const closed = count >= minCount && (avg ?? 0) >= minAverage - 1e-9;
  const pct = Math.min(100, Math.round((count / minCount) * 100));

  if (closed) {
    return {
      kind: 'closed',
      label: 'Автомат закрыт',
      detail: `Средний балл ${avg?.toFixed(2)} при минимуме ${minAverage} и ${count} оценках.`,
      progressPct: 100,
      average: avg,
    };
  }

  if (count < minCount) {
    const neededAvg = neededAverageOnRemaining(sum, count, minCount, minAverage);
    const risk = neededAvg > 5;
    return {
      kind: risk ? 'risk' : 'progress',
      label: risk ? 'Почти невозможно закрыть' : `Нужно ещё ${minCount - count} оценок`,
      detail: risk
        ? `Даже с одними пятёрками выйти на средний ${minAverage} будет сложно — поговори с преподавателем.`
        : `В среднем не ниже ${Math.max(2, neededAvg).toFixed(1)} на оставшихся ${minCount - count} оценках.`,
      progressPct: pct,
      average: avg,
    };
  }

  // minCount met, average still too low
  const fives = fivesNeededToReachAverage(sum, count, minAverage);
  return {
    kind: fives === null || fives > 20 ? 'risk' : 'progress',
    label: fives === null ? 'Средний балл слишком низкий' : `Нужно ${fives}× пятёрку`,
    detail:
      fives === null
        ? 'Исправить средний балл обычными оценками не получится — нужно уточнить условия у преподавателя.'
        : `Поставь ещё ${fives} пятёрок подряд, чтобы средний балл дорос до ${minAverage}.`,
    progressPct: pct,
    average: avg,
  };
}

export interface AutomatAggregate {
  total: number;
  closed: number;
  risk: number;
  progress: number;
  unclear: number;
  overallPct: number;
}

export function aggregateAutomatStatus(subjects: Subject[]): AutomatAggregate {
  let closed = 0;
  let risk = 0;
  let progress = 0;
  let unclear = 0;
  for (const s of subjects) {
    const status = getAutomatStatus(s).kind;
    if (status === 'closed') closed++;
    else if (status === 'risk') risk++;
    else if (status === 'unclear') unclear++;
    else progress++;
  }
  const total = subjects.length;
  return {
    total,
    closed,
    risk,
    progress,
    unclear,
    overallPct: total === 0 ? 0 : Math.round((closed / total) * 100),
  };
}
