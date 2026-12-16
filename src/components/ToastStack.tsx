import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import type { ToastItem } from '../types';

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isWarn = toast.tone === 'warning';
        const isInfo = toast.tone === 'info';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-none border bg-[var(--paper-raised)] px-4 py-3 shadow-lg text-sm text-[var(--ink)] ${
              isWarn
                ? 'border-[var(--vermilion-ink)]'
                : isInfo
                  ? 'border-[var(--ink)]'
                  : 'border-[var(--violet-ink)]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {isWarn ? (
                <AlertTriangle className="h-4 w-4 text-[var(--vermilion-ink)] shrink-0" aria-hidden="true" />
              ) : isInfo ? (
                <Info className="h-4 w-4 text-[var(--ink)] shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[var(--violet-ink)] shrink-0" aria-hidden="true" />
              )}
              <span className="truncate font-medium">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-none p-1 text-[var(--ink-3)] hover:bg-[var(--paper)] hover:text-[var(--ink)] transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
