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
    <nav className="sticky bottom-0 z-40 border-t-[3px] border-[var(--color-border)] bg-[var(--color-card)] sm:static sm:border-t-0 sm:border-b-[3px]">
      <div className="mx-auto flex max-w-5xl justify-between gap-1 overflow-x-auto px-2 py-2 sm:justify-start sm:gap-3 sm:px-4">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`flex flex-1 flex-col items-center gap-0.5 border-2 px-2 py-1.5 text-xs font-bold uppercase transition-colors sm:flex-row sm:gap-2 sm:text-sm ${
              active === tab.key
                ? 'border-[var(--color-yellow)] bg-[var(--color-yellow)] text-[#0e0e10]'
                : 'border-transparent text-gray-300 hover:border-[var(--color-border)]'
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
