import { useCallback, useState, type ReactNode } from 'react';
import { ToastContext, type ToastKind } from './toastContext';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

const kindClass: Record<ToastKind, string> = {
  info: 'border-[var(--color-yellow)] text-[var(--color-yellow)]',
  success: 'border-[var(--color-green)] text-[var(--color-green)]',
  error: 'border-[var(--color-red)] text-[var(--color-red)]',
};

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = nextId++;
    setItems((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-[90vw] sm:max-w-sm">
        {items.map((item) => (
          <div key={item.id} className={`nb-card-flat border-[3px] ${kindClass[item.kind]} bg-[var(--color-card)] px-4 py-3 text-sm font-semibold`}>
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
