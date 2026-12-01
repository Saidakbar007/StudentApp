import { useRef, useState } from 'react';
import { downloadBackup, readBackupFile } from '../../lib/exportImport';
import { GeminiError, testGeminiKey } from '../../lib/gemini';
import { useStore } from '../../store/useStore';
import { Sticker } from '../mascot/Sticker';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { useToast } from '../ui/toastContext';

function SectionHeader({ icon, tint, color, title }: { icon: 'key' | 'mic' | 'settings'; tint: string; color: string; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="icon-tile icon-tile-sm" style={{ background: tint, color }}>
        <Icon name={icon} size={14} />
      </span>
      <h3 className="nb-heading text-sm text-[var(--color-ink)]">{title}</h3>
    </div>
  );
}

export function SettingsView() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const exportState = useStore((s) => s.exportState);
  const importState = useStore((s) => s.importState);
  const resetAll = useStore((s) => s.resetAll);
  const toast = useToast();

  const [showKey, setShowKey] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTestKey = async () => {
    setTestingKey(true);
    try {
      const result = await testGeminiKey(settings.geminiApiKey, settings.geminiModel);
      setAvailableModels(result.models);
      if (result.corrected) {
        updateSettings({ geminiModel: result.model });
        toast.show(`Модель «${settings.geminiModel}» недоступна — переключил на «${result.model}».`, 'success');
      } else {
        toast.show('Ключ рабочий! Gemini ответил успешно.', 'success');
      }
    } catch (err) {
      toast.show(err instanceof GeminiError ? err.message : 'Не удалось проверить ключ.', 'error');
    } finally {
      setTestingKey(false);
    }
  };

  const handleImport = async (file: File) => {
    try {
      const payload = await readBackupFile(file);
      importState(payload);
      toast.show('Данные успешно импортированы.', 'success');
    } catch (err) {
      toast.show(err instanceof Error ? err.message : 'Ошибка импорта файла.', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="nb-heading text-xl text-[var(--color-ink)]">Настройки</h2>

      <div className="nb-card flex flex-col gap-3 p-4">
        <SectionHeader icon="key" tint="var(--tint-violet)" color="var(--color-accent)" title="Gemini API (бесплатный ИИ-парсинг)" />
        <p className="text-sm font-semibold text-[var(--color-ink-soft)]">
          Нужен бесплатный ключ Google AI Studio, чтобы распознавать фото расписания/заметок и точнее разбирать голосовой/текстовый ввод.
          Получить ключ: откройте{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="font-bold text-[var(--color-accent)] underline">
            aistudio.google.com/apikey
          </a>{' '}
          → «Create API key» → скопируйте и вставьте сюда. Ключ хранится только в вашем браузере.
        </p>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">API-ключ</span>
          <div className="flex gap-2">
            <input
              type={showKey ? 'text' : 'password'}
              className="nb-input"
              value={settings.geminiApiKey}
              onChange={(e) => updateSettings({ geminiApiKey: e.target.value.trim() })}
              placeholder="AIza…"
            />
            <Button onClick={() => setShowKey((v) => !v)} className="!px-3">
              <Icon name={showKey ? 'eyeOff' : 'eye'} size={16} />
            </Button>
          </div>
        </label>
        <Button variant="yellow" className="w-fit" disabled={testingKey || !settings.geminiApiKey} onClick={handleTestKey}>
          <Icon name="check" size={16} />
          {testingKey ? 'Проверяю…' : 'Проверить ключ'}
        </Button>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Модель Gemini</span>
          <input className="nb-input" value={settings.geminiModel} onChange={(e) => updateSettings({ geminiModel: e.target.value.trim() })} />
          {availableModels.length > 0 ? (
            <select
              className="nb-input"
              value={availableModels.includes(settings.geminiModel) ? settings.geminiModel : ''}
              onChange={(e) => {
                if (e.target.value) updateSettings({ geminiModel: e.target.value });
              }}
            >
              <option value="" disabled>
                Выбрать из доступных для этого ключа…
              </option>
              {availableModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-semibold text-[var(--color-ink-faint)]">
              По умолчанию gemini-2.5-flash. Нажми «Проверить ключ» — появится список моделей, доступных именно твоему ключу.
            </span>
          )}
        </label>
        {!settings.geminiApiKey && (
          <p className="nb-badge w-fit" style={{ color: 'var(--color-danger)' }}>
            <Icon name="warning" size={14} />
            Без ключа фото не распознаются — работает только локальный текстовый парсер
          </p>
        )}
      </div>

      <div className="nb-card flex flex-col gap-3 p-4">
        <SectionHeader icon="mic" tint="var(--tint-sky)" color="var(--color-accent)" title="Голосовой ввод" />
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-bold text-[var(--color-ink-soft)]">Язык распознавания</span>
          <input className="nb-input" value={settings.voiceLang} onChange={(e) => updateSettings({ voiceLang: e.target.value.trim() || 'ru-RU' })} />
        </label>
      </div>

      <div className="nb-card flex flex-col gap-3 p-4">
        <SectionHeader icon="settings" tint="var(--tint-peach)" color="var(--color-amber)" title="Данные" />
        <p className="text-sm font-semibold text-[var(--color-ink-soft)]">Все данные хранятся локально в этом браузере. Сделай бэкап перед очисткой кэша или переходом на другое устройство.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="green" onClick={() => downloadBackup(exportState())}>
            <Icon name="download" size={16} />
            Экспорт в JSON
          </Button>
          <Button onClick={() => fileInputRef.current?.click()}>
            <Icon name="upload" size={16} />
            Импорт из JSON
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImport(file);
              e.target.value = '';
            }}
          />
          <Button
            variant="red"
            onClick={() => {
              if (confirm('Удалить все данные и вернуть стартовый набор предметов? Это действие нельзя отменить.')) {
                resetAll();
                toast.show('Данные сброшены к стартовому набору.', 'info');
              }
            }}
          >
            <Icon name="reset" size={16} />
            Сбросить всё
          </Button>
        </div>
      </div>

      <div className="nb-card flex items-center gap-3 p-4">
        <Sticker pose="laugh" size={56} captionPosition="none" className="shrink-0" />
        <p className="text-xs font-semibold text-[var(--color-ink-faint)]">
          Автомат.Трекер — локальное PWA-приложение. Данные не отправляются на сервер, кроме явного запроса к Gemini API при распознавании фото/текста.
        </p>
      </div>
    </div>
  );
}
