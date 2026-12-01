import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { Dashboard } from './components/dashboard/Dashboard';
import { HomeworkView } from './components/homework/HomeworkView';
import { BottomNav } from './components/layout/BottomNav';
import { Sidebar } from './components/layout/Sidebar';
import { TABS, type TabKey } from './components/layout/nav';
import { GirlAvatar } from './components/mascot/GirlAvatar';
import { GlobalReactionSticker } from './components/mascot/GlobalReactionSticker';
import { ScheduleView } from './components/schedule/ScheduleView';
import { SettingsView } from './components/settings/SettingsView';
import { SubjectsView } from './components/subjects/SubjectsView';
import { ToastProvider } from './components/ui/Toast';

function AppContent() {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const reduceMotion = useReducedMotion();
  const title = TABS.find((t) => t.key === tab)?.label ?? '';

  return (
    <div className="min-h-screen p-2.5 sm:p-4 lg:p-5" style={{ background: 'var(--color-page)' }}>
      <div className="mx-auto flex max-w-[1400px] items-start gap-4">
        <Sidebar active={tab} onChange={setTab} />

        <div
          className="flex min-h-[calc(100vh-1.25rem)] w-full min-w-0 flex-1 flex-col gap-4 rounded-[28px] p-3 pb-24 sm:p-5 lg:rounded-[36px] lg:pb-5"
          style={{ background: 'var(--color-surface)' }}
        >
          <header className="flex items-center justify-between gap-3 lg:hidden">
            <div className="flex items-center gap-2">
              <GirlAvatar size={28} />
              <h1 className="nb-heading text-lg text-[var(--color-accent)]">Автомат.Трекер</h1>
            </div>
          </header>

          <header className="hidden lg:flex items-center justify-between">
            <h1 className="nb-heading text-2xl text-[var(--color-ink)]">{title}</h1>
          </header>

          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {tab === 'dashboard' && <Dashboard onNavigate={setTab} />}
                {tab === 'subjects' && <SubjectsView />}
                {tab === 'homework' && <HomeworkView />}
                {tab === 'schedule' && <ScheduleView />}
                {tab === 'settings' && <SettingsView />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <BottomNav active={tab} onChange={setTab} />
      <GlobalReactionSticker />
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
