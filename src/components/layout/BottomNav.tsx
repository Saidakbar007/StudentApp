import { motion } from 'motion/react';
import { Icon } from '../ui/Icon';
import { TABS, type TabKey } from './nav';

export function BottomNav({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  return (
    <nav
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2"
      style={{ background: 'var(--color-page)' }}
    >
      <div className="mx-auto flex max-w-xl items-stretch gap-1 rounded-[24px] p-1.5" style={{ background: 'var(--color-card)', boxShadow: 'var(--elev-raised)' }}>
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className="relative flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] py-1 text-[11px] font-bold"
              style={{ color: isActive ? 'var(--color-accent)' : 'var(--color-ink-soft)' }}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-active-pill"
                  className="absolute inset-0 rounded-[18px]"
                  style={{ background: 'var(--tint-violet)' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10">
                <Icon name={tab.icon} size={20} />
              </span>
              <span className="relative z-10 truncate px-0.5">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
