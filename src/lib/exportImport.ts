import type { Homework, ScheduleEntry, Settings, Subject } from '../types';

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  subjects: Subject[];
  homework: Homework[];
  schedule: ScheduleEntry[];
  settings: Settings;
}

export function downloadBackup(payload: BackupPayload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `avtomat-tracker-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function readBackupFile(file: File): Promise<BackupPayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!data || !Array.isArray(data.subjects)) {
          throw new Error('Файл не похож на бэкап Автомат.Трекера.');
        }
        resolve({
          version: 1,
          exportedAt: data.exportedAt ?? new Date().toISOString(),
          subjects: data.subjects ?? [],
          homework: data.homework ?? [],
          schedule: data.schedule ?? [],
          settings: data.settings ?? { geminiApiKey: '', geminiModel: 'gemini-2.0-flash', voiceLang: 'ru-RU' },
        });
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Не удалось прочитать файл бэкапа.'));
      }
    };
    reader.onerror = () => reject(new Error('Не удалось прочитать файл.'));
    reader.readAsText(file);
  });
}
