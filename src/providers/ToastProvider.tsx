'use client';

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, options?: { title?: string; variant?: ToastVariant; durationMs?: number }) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<ToastVariant, string> = {
  info: 'border-hh-cyan/40 bg-hh-surface text-hh-text',
  success: 'border-hh-green/40 bg-hh-surface text-hh-text',
  warning: 'border-hh-gold/40 bg-hh-surface text-hh-text',
  error: 'border-hh-red/50 bg-hh-surface text-hh-text',
};

const VARIANT_ACCENT: Record<ToastVariant, string> = {
  info: 'bg-hh-cyan',
  success: 'bg-hh-green',
  warning: 'bg-hh-gold',
  error: 'bg-hh-red',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      options?: { title?: string; variant?: ToastVariant; durationMs?: number },
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const variant = options?.variant ?? 'info';
      const durationMs = options?.durationMs ?? 4500;

      setToasts((prev) => [...prev.slice(-3), { id, title: options?.title, message, variant }]);

      window.setTimeout(() => {
        dismissToast(id);
      }, durationMs);
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-6 sm:end-6 sm:w-96"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex w-full items-start gap-3 rounded-[var(--radius-sm)] border p-3.5 shadow-xl backdrop-blur-md ${VARIANT_STYLES[toast.variant]}`}
          >
            <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${VARIANT_ACCENT[toast.variant]}`} />
            <div className="min-w-0 flex-1 text-start">
              {toast.title ? (
                <p className="text-sm font-semibold text-hh-text">{toast.title}</p>
              ) : null}
              <p className="text-sm text-hh-muted">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="بستن اعلان"
              className="text-xs text-hh-muted transition hover:text-hh-text"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

