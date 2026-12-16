import React, { useState } from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

export function StudentAvatar({
  name,
  avatarUrl,
  size = 'md',
}: {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [imgError, setImgError] = useState(false);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
        ? 'h-12 w-12 text-sm'
        : 'h-9 w-9 text-xs';

  if (!avatarUrl || imgError) {
    return (
      <div
        className={`${sizeClass} shrink-0 bg-[var(--paper)] border border-[var(--ink)] text-[var(--ink)] font-mono font-semibold flex items-center justify-center select-none`}
        aria-hidden="true"
      >
        {initials || 'ST'}
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={`${name} portrait`}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${sizeClass} shrink-0 object-cover border border-[var(--ink)] bg-[var(--paper)]`}
    />
  );
}

export function ErrorBanner({
  message,
  onRetry,
  onDismiss,
}: {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[var(--vermilion-ink)] bg-[var(--paper-raised)] px-4 py-3 text-sm text-[var(--ink)]"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          className="h-4 w-4 text-[var(--vermilion-ink)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="leading-snug">{message}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="folio-seg-btn"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="p-1.5 text-[var(--vermilion-ink)] hover:bg-[var(--paper)] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function ModuleSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading AI analysis">
      <div className="border border-[var(--rule)] bg-[var(--paper-raised)] p-5 space-y-3">
        <div className="h-4 w-48 bg-[var(--neutral-data)]" />
        <div className="h-3 w-full bg-[var(--paper)]" />
        <div className="h-3 w-4/5 bg-[var(--paper)]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="border border-[var(--rule)] bg-[var(--paper-raised)] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-36 bg-[var(--neutral-data)]" />
              <div className="h-4 w-16 bg-[var(--paper)]" />
            </div>
            <div className="h-3 w-full bg-[var(--paper)]" />
            <div className="h-3 w-3/4 bg-[var(--paper)]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  kicker,
  action,
}: {
  title: string;
  subtitle: string;
  kicker?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--ink)]">
      <div className="space-y-1.5 max-w-2xl">
        {kicker && (
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-3)]">
            {kicker}
          </div>
        )}
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--ink)] text-balance leading-tight">
          {title}
        </h1>
        <p className="text-sm text-[var(--ink-2)] leading-relaxed">{subtitle}</p>
      </div>
      {action && <div className="flex items-center gap-2.5 shrink-0">{action}</div>}
    </div>
  );
}
