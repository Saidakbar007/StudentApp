export type MascotEmotion =
  | 'morning'
  | 'laugh'
  | 'cry'
  | 'sleepy'
  | 'shock'
  | 'question'
  | 'wow'
  | 'approve'
  | 'cool-class'
  | 'hey'
  | 'remind'
  | 'sneeze'
  | 'angry'
  | 'confused'
  | 'yummy'
  | 'love'
  | 'sunglasses'
  | 'goodnight'
  | 'hooray'
  | 'kiss';

/** Russian caption shown next to every sticker — the state is always duplicated as text, never
 * conveyed by the picture alone. */
export const EMOTION_LABEL: Record<MascotEmotion, string> = {
  morning: 'Доброе утро!',
  laugh: 'Ахаха!',
  cry: 'Этот предмет расстраивает…',
  sleepy: 'Рановато вставать…',
  shock: 'Ой, что-то пошло не так!',
  question: 'Жду твой ввод…',
  wow: 'Вау, пятёрка!',
  approve: 'Записано!',
  'cool-class': 'Отличные результаты!',
  hey: 'Скоро пара!',
  remind: 'Не забудь про дедлайн!',
  sneeze: 'Апчхи!',
  angry: 'Опять не вышло…',
  confused: 'Не поняла, повтори?',
  yummy: 'Можно перекусить!',
  love: 'Заметка сохранена',
  sunglasses: 'Ты в ударе!',
  goodnight: 'Спокойной ночи!',
  hooray: 'Автомат закрыт!',
  kiss: 'Добавь первую запись',
};

/** How long a one-shot (event-triggered, not ongoing-state) sticker stays on screen. */
export const REACTION_DURATION_MS = 2800;
