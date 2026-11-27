export type TabKey = 'dashboard' | 'subjects' | 'homework' | 'schedule' | 'settings';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'dashboard', label: 'Главная', icon: '🏠' },
  { key: 'subjects', label: 'Предметы', icon: '📚' },
  { key: 'homework', label: 'ДЗ', icon: '📝' },
  { key: 'schedule', label: 'Расписание', icon: '🗓️' },
  { key: 'settings', label: 'Настройки', icon: '⚙️' },
];

export function NavBar({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  return (
    <nav className="sticky bottom-0 z-40 border-t border-[var(--color-border)] bg-[var(--color-card)] backdrop-blur-xl sm:static sm:border-t-0 sm:border-b">
      <div className="mx-auto flex max-w-5xl justify-between gap-1 overflow-x-auto px-2 py-2 sm:justify-start sm:gap-2 sm:px-4">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-xs font-semibold transition-all duration-150 sm:flex-row sm:gap-2 sm:text-sm ${
              active === tab.key
                ? 'bg-[var(--color-accent)] text-[var(--color-bg)] shadow-[0_6px_18px_-6px_rgba(244,143,177,0.55)]'
                : 'text-gray-300 hover:bg-[var(--color-border)]'
            }`}
          >
            <span className="text-base sm:text-sm">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
