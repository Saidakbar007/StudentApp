import type { GradeValue, ParsedQuickAddResult, ParsedScheduleEntry, ParsedSubjectImport } from '../types';

export class GeminiError extends Error {}

function endpointFor(model: string, apiKey: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
}

/** Minimal liveness check for the "Проверить ключ" button in Settings — no structured schema needed. */
export async function testGeminiKey(apiKey: string, model: string): Promise<void> {
  if (!apiKey.trim()) throw new GeminiError('Сначала вставь API-ключ.');
  let res: Response;
  try {
    res = await fetch(endpointFor(model, apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Ответь одним словом: ок.' }] }],
        generationConfig: { maxOutputTokens: 10 },
      }),
    });
  } catch {
    throw new GeminiError('Нет соединения с Gemini API. Проверь интернет.');
  }
  if (!res.ok) {
    if (res.status === 400 || res.status === 403) {
      throw new GeminiError('Ключ недействителен или отклонён Gemini. Проверь, что он скопирован полностью.');
    }
    if (res.status === 404) {
      throw new GeminiError(`Модель «${model}» не найдена. Проверь название модели в настройках.`);
    }
    if (res.status === 429) {
      throw new GeminiError('Ключ рабочий, но бесплатный лимит запросов на сегодня исчерпан.');
    }
    throw new GeminiError(`Ошибка Gemini API (${res.status}).`);
  }
}

async function callGemini(apiKey: string, model: string, parts: unknown[], responseSchema: unknown): Promise<unknown> {
  if (!apiKey) throw new GeminiError('Не задан API-ключ Gemini. Добавь его в Настройках.');
  let res: Response;
  try {
    res = await fetch(endpointFor(model, apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema,
          temperature: 0.2,
        },
      }),
    });
  } catch {
    throw new GeminiError('Нет соединения с Gemini API. Проверь интернет.');
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    if (res.status === 400 || res.status === 403) {
      throw new GeminiError('Gemini отклонил запрос: проверь, что API-ключ верный и активен.');
    }
    if (res.status === 429) {
      throw new GeminiError('Превышен бесплатный лимит запросов Gemini. Попробуй позже.');
    }
    throw new GeminiError(`Ошибка Gemini API (${res.status}): ${body.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new GeminiError('Gemini вернул пустой ответ.');
  try {
    return JSON.parse(text);
  } catch {
    throw new GeminiError('Не удалось разобрать ответ Gemini как JSON.');
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1] ?? '');
    };
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
}

const SCHEDULE_SCHEMA = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      day: { type: 'INTEGER', description: '0=Понедельник ... 6=Воскресенье' },
      timeStart: { type: 'STRING' },
      timeEnd: { type: 'STRING' },
      subject: { type: 'STRING' },
      type: { type: 'STRING' },
      room: { type: 'STRING' },
      note: { type: 'STRING' },
    },
    required: ['day', 'timeStart', 'timeEnd', 'subject'],
  },
};

export async function parseScheduleImage(file: File, apiKey: string, model: string): Promise<ParsedScheduleEntry[]> {
  const base64 = await fileToBase64(file);
  const prompt =
    'Ты распознаёшь расписание занятий студента по фото или скриншоту таблицы. ' +
    'Верни JSON-массив пар. day: 0=Понедельник, 1=Вторник, 2=Среда, 3=Четверг, 4=Пятница, 5=Субота, 6=Воскресенье. ' +
    'timeStart и timeEnd в формате HH:MM (24ч). subject — название предмета как в таблице. ' +
    'type — тип занятия (лекция/практика/семинар), если указано. room — номер аудитории, если указан. ' +
    'note — любые дополнительные пометки. Если какое-то поле не видно на фото, оставь пустую строку, но не пропускай пару.';
  const result = await callGemini(
    apiKey,
    model,
    [{ text: prompt }, { inlineData: { mimeType: file.type || 'image/jpeg', data: base64 } }],
    SCHEDULE_SCHEMA,
  );
  if (!Array.isArray(result)) throw new GeminiError('Gemini вернул неожиданный формат расписания.');
  return result as ParsedScheduleEntry[];
}

const SUBJECTS_SCHEMA = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      name: { type: 'STRING' },
      grades: { type: 'ARRAY', items: { type: 'INTEGER' } },
    },
    required: ['name'],
  },
};

export async function parseSubjectsImage(file: File, apiKey: string, model: string): Promise<ParsedSubjectImport[]> {
  const base64 = await fileToBase64(file);
  const prompt =
    'На фото — заметка студента со списком предметов и/или оценками (5-балльная система: 2,3,4,5). ' +
    'Верни JSON-массив объектов {name, grades}, где name — название предмета, grades — массив найденных оценок рядом с этим предметом (целые числа 2-5). ' +
    'Если оценок не видно — верни пустой массив grades.';
  const result = await callGemini(
    apiKey,
    model,
    [{ text: prompt }, { inlineData: { mimeType: file.type || 'image/jpeg', data: base64 } }],
    SUBJECTS_SCHEMA,
  );
  if (!Array.isArray(result)) throw new GeminiError('Gemini вернул неожиданный формат списка предметов.');
  return (result as { name: string; grades?: number[] }[]).map((r) => ({
    name: r.name,
    grades: (r.grades ?? []).filter((g): g is GradeValue => [2, 3, 4, 5].includes(g)),
  }));
}

const QUICK_ADD_SCHEMA = {
  type: 'OBJECT',
  properties: {
    grades: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          subjectName: { type: 'STRING' },
          value: { type: 'INTEGER' },
          note: { type: 'STRING' },
        },
        required: ['subjectName', 'value'],
      },
    },
    homework: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          subjectName: { type: 'STRING' },
          title: { type: 'STRING' },
          deadline: { type: 'STRING', description: 'ISO дата YYYY-MM-DD, если упомянута' },
        },
        required: ['subjectName', 'title'],
      },
    },
  },
  required: ['grades', 'homework'],
};

export async function parseQuickAddText(
  text: string,
  subjectNames: string[],
  apiKey: string,
  model: string,
): Promise<ParsedQuickAddResult> {
  const today = new Date().toISOString().slice(0, 10);
  const prompt =
    `Сегодня ${today}. Список предметов студента: ${subjectNames.join(', ')}. ` +
    `Разбери фразу студента и извлеки оценки (2-5) и домашние задания с их предметами и дедлайнами (если есть). ` +
    `Используй названия предметов точно из списка выше (выбери самое похожее). Фраза: "${text}"`;
  const result = await callGemini(apiKey, model, [{ text: prompt }], QUICK_ADD_SCHEMA);
  const parsed = result as { grades: { subjectName: string; value: number; note?: string }[]; homework: { subjectName: string; title: string; deadline?: string }[] };
  return {
    source: 'ai',
    raw: text,
    grades: parsed.grades
      .filter((g) => [2, 3, 4, 5].includes(g.value))
      .map((g) => ({ subjectName: g.subjectName, value: g.value as GradeValue, note: g.note })),
    homework: parsed.homework.map((h) => ({ subjectName: h.subjectName, title: h.title, deadline: h.deadline })),
  };
}
