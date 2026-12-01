import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useState, type ReactNode } from 'react';
import { useMascotSignals } from '../../store/useMascotSignals';
import { Icon, type IconName } from './Icon';
import { ToastContext, type ToastAction, type ToastKind } from './toastContext';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  action?: ToastAction;
}

const kindStyle: Record<ToastKind, { color: string; icon: IconName }> = {
  info: { color: 'var(--color-accent)', icon: 'help' },
  success: { color: 'var(--color-success)', icon: 'checkCircle' },
  error: { color: 'var(--color-danger)', icon: 'warning' },
};

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const reduceMotion = useReducedMotion();

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const flagMascotError = useMascotSignals((s) => s.flagError);

  const show = useCallback(
    (message: string, kind: ToastKind = 'info', action?: ToastAction) => {
      const id = nextId++;
      setItems((prev) => [...prev, { id, message, kind, action }]);
      if (kind === 'error') flagMascotError();
      setTimeout(() => dismiss(id), action ? 7000 : 4000);
    },
    [dismiss, flagMascotError],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-24 right-3 z-[100] flex flex-col gap-2 max-w-[90vw] sm:max-w-sm lg:bottom-4 lg:right-4">
        <AnimatePresence>
          {items.map((item) => {
            const style = kindStyle[item.kind];
            return (
              <motion.div
                key={item.id}
                layout
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24, transition: { duration: 0.15 } }}
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 28 }}
                className="nb-card flex items-center gap-3 px-4 py-3 text-sm font-bold"
                style={{ color: style.color }}
              >
                <span className="icon-tile icon-tile-sm shrink-0" style={{ background: 'var(--color-card)', color: style.color }}>
                  <Icon name={style.icon} size={16} strokeWidth={2.2} />
                </span>
                <span className="flex-1 text-[var(--color-ink)]">{item.message}</span>
                {item.action && (
                  <button
                    onClick={() => {
                      item.action?.onClick();
                      dismiss(item.id);
                    }}
                    className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold"
                    style={{ color: style.color, background: 'var(--color-card-inset)' }}
                  >
                    {item.action.label}
                  </button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
