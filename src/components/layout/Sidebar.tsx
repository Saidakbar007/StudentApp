import { motion } from 'motion/react';
import { timeOfDayGreeting } from '../../lib/greeting';
import { GirlAvatar } from '../mascot/GirlAvatar';
import { Icon } from '../ui/Icon';
import { TABS, type TabKey } from './nav';

export function Sidebar({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  return (
    <aside
      className="hidden lg:flex w-[260px] shrink-0 flex-col gap-6 rounded-[36px] p-5"
      style={{ background: 'var(--color-lavender)' }}
    >
      <div className="flex items-center gap-3 rounded-[22px] p-3" style={{ background: 'rgba(255,255,255,0.35)' }}>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" style={{ background: 'var(--color-card)', boxShadow: 'var(--elev-raised)' }}>
          <GirlAvatar size={36} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[var(--color-ink)]">{timeOfDayGreeting()}!</p>
          <p className="truncate text-xs font-semibold text-[var(--color-ink)]/70">Автомат.Трекер</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1.5">
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className="relative flex items-center gap-3 rounded-[18px] px-3 py-2.5 text-left text-sm font-bold transition-colors"
              style={{ color: 'var(--color-ink)' }}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 rounded-[18px]"
                  style={{ background: 'var(--color-card)', boxShadow: 'var(--elev-raised)' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span
                className="icon-tile relative z-10"
                style={{
                  background: isActive ? 'var(--tint-violet)' : 'rgba(255,255,255,0.45)',
                  color: 'var(--color-accent)',
                }}
              >
                <Icon name={tab.icon} size={18} />
              </span>
              <span className="relative z-10 truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
