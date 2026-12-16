import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  DEFAULT_THEME_ID,
  FOLIO_THEMES,
  type ThemeId,
} from '../utils/themes';

interface ThemeControlPanelProps {
  open: boolean;
  activeThemeId: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
  onResetTheme: () => void;
  onClose: () => void;
}

export function ThemeControlPanel({
  open,
  activeThemeId,
  onSelectTheme,
  onResetTheme,
  onClose,
}: ThemeControlPanelProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isDefault = activeThemeId === DEFAULT_THEME_ID;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-panel-title"
      data-testid="theme-panel"
    >
      <div
        className="fixed inset-0"
        style={{ backgroundColor: 'var(--scrim)' }}
        onClick={onClose}
      />

      <aside className="relative z-10 w-full sm:w-[400px] h-full bg-[var(--paper-raised)] text-[var(--ink)] border-l border-[var(--ink)] flex flex-col">
        {/* Top Masthead Band */}
        <div className="h-10 shrink-0 bg-[var(--band)] text-[var(--white)] px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-[11px] font-medium tracking-wider opacity-90">
              CP
            </span>
            <h2
              id="theme-panel-title"
              className="text-[11px] font-medium tracking-wide text-[var(--white)] truncate"
            >
              Theme Control Panel
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-testid="theme-panel-close"
            className="folio-band-btn"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {/* Theme List Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          <p className="text-xs leading-relaxed text-[var(--ink-2)] mb-4">
            Recolours every workspace, chart, and control. Layout geometry stays identical.
          </p>

          <fieldset className="border-0 p-0 m-0 border-t border-[var(--rule)]">
            <legend className="sr-only">Curated WCAG AA Color Themes</legend>
            {FOLIO_THEMES.map((theme) => {
              const checked = theme.id === activeThemeId;
              return (
                <label
                  key={theme.id}
                  data-testid={`theme-option-${theme.id}`}
                  className="block border-b border-[var(--rule)] cursor-pointer group"
                >
                  <input
                    type="radio"
                    name="folio-theme"
                    value={theme.id}
                    checked={checked}
                    onChange={() => onSelectTheme(theme.id)}
                    className="sr-only"
                  />
                  <div className="grid grid-cols-[88px_1fr_14px] gap-3 items-center py-3 px-1">
                    {/* CSS-Drawn 88x60 Swatch Card */}
                    <span
                      className={`theme-swatch ${
                        checked ? 'outline-2 outline-[var(--ink)] outline-offset-2' : ''
                      }`}
                      data-swatch={theme.id}
                      aria-hidden="true"
                    >
                      <span className="sw-band" />
                      <span className="sw-mid">
                        <span className="sw-line" />
                        <span className="sw-bars">
                          <i />
                          <i />
                          <i />
                        </span>
                      </span>
                      <span className="sw-ramp">
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    </span>

                    <span className="flex flex-col gap-0.5 min-w-0">
                      <span
                        className={`text-sm leading-snug text-[var(--ink)] group-hover:underline underline-offset-4 ${
                          checked ? 'font-semibold' : 'font-medium'
                        }`}
                      >
                        {theme.name}
                      </span>
                      <span className="text-xs leading-snug text-[var(--ink-2)]">
                        {theme.desc}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 border justify-self-end ${
                        checked
                          ? 'border-[var(--ink)] bg-[var(--ink)]'
                          : 'border-[var(--ink-3)] bg-transparent'
                      }`}
                    />
                  </div>
                </label>
              );
            })}
          </fieldset>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-[var(--ink)] px-4 py-3 bg-[var(--paper-raised)] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={isDefault}
            onClick={onResetTheme}
            data-testid="theme-reset-btn"
            className="folio-seg-btn disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Reset to default
          </button>
          <span className="font-mono text-[11px] text-[var(--ink-3)]">
            Saved locally
          </span>
        </div>
      </aside>
    </div>
  );
}
