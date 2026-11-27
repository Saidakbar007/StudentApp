import { useState } from 'react';
import { Dashboard } from './components/dashboard/Dashboard';
import { HomeworkView } from './components/homework/HomeworkView';
import { NavBar, type TabKey } from './components/layout/NavBar';
import { ScheduleView } from './components/schedule/ScheduleView';
import { SettingsView } from './components/settings/SettingsView';
import { SubjectsView } from './components/subjects/SubjectsView';
import { ToastProvider } from './components/ui/Toast';

function AppContent() {
  const [tab, setTab] = useState<TabKey>('dashboard');

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <header className="border-b border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 backdrop-blur-xl sm:hidden">
        <h1 className="nb-heading text-lg text-[var(--color-accent)]">✨ Автомат.Трекер</h1>
      </header>

      <div className="hidden border-b border-[var(--color-border)] bg-[var(--color-card)] backdrop-blur-xl sm:block">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <h1 className="nb-heading text-xl text-[var(--color-accent)]">✨ Автомат.Трекер</h1>
          <NavBar active={tab} onChange={setTab} />
        </div>
      </div>

      <main className="mx-auto flex-1 w-full max-w-5xl px-3 py-4 sm:px-4">
        {tab === 'dashboard' && <Dashboard onNavigate={setTab} />}
        {tab === 'subjects' && <SubjectsView />}
        {tab === 'homework' && <HomeworkView />}
        {tab === 'schedule' && <ScheduleView />}
        {tab === 'settings' && <SettingsView />}
      </main>

      <div className="sm:hidden">
        <NavBar active={tab} onChange={setTab} />
      </div>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
