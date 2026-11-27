import { useCallback, useState, type ReactNode } from 'react';
import { ToastContext, type ToastAction, type ToastKind } from './toastContext';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  action?: ToastAction;
}

const kindClass: Record<ToastKind, string> = {
  info: 'border-[var(--color-accent)] text-[var(--color-accent)]',
  success: 'border-[var(--color-green)] text-[var(--color-green)]',
  error: 'border-[var(--color-red)] text-[var(--color-red)]',
};

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const show = useCallback(
    (message: string, kind: ToastKind = 'info', action?: ToastAction) => {
      const id = nextId++;
      setItems((prev) => [...prev, { id, message, kind, action }]);
      setTimeout(() => dismiss(id), action ? 7000 : 4000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-[90vw] sm:max-w-sm">
        {items.map((item) => (
          <div key={item.id} className={`nb-card-flat border ${kindClass[item.kind]} flex items-center gap-3 px-4 py-3 text-sm font-semibold shadow-xl`}>
            <span className="flex-1">{item.message}</span>
            {item.action && (
              <button
                onClick={() => {
                  item.action?.onClick();
                  dismiss(item.id);
                }}
                className="shrink-0 rounded-lg border border-current px-2 py-1 text-xs font-bold"
              >
                {item.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
