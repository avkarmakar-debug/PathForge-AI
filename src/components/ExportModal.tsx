import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, FileJson, X } from 'lucide-react';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  filename: string;
  mimeType: string;
  content: string;
  mode: 'html' | 'json';
  onCopied: () => void;
  onDownloaded: () => void;
}

export function ExportModal({
  open,
  onClose,
  title,
  filename,
  mimeType,
  content,
  mode,
  onCopied,
  onDownloaded,
}: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleDownload = () => {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onDownloaded();
    } catch {
      // Fallback: user can copy directly from code block
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      onCopied();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--scrim)] p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-2xl rounded-none border border-[var(--ink)] bg-[var(--paper-raised)] shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-[var(--ink)] bg-[var(--paper)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {mode === 'html' ? (
              <FileCode2 className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            ) : (
              <FileJson className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            )}
            <div>
              <h2
                id="export-modal-title"
                className="text-base font-display font-bold tracking-tight text-[var(--ink)]"
              >
                {title}
              </h2>
              <p className="text-xs text-[var(--ink-2)]">
                Download directly or copy source code if running inside a restricted iframe.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-none border border-[var(--rule)] bg-[var(--paper-raised)] p-1.5 text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-hidden flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-[var(--ink-2)]">{filename}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="folio-btn-secondary text-xs px-3 py-1.5"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--violet-ink)]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    View / Copy Code
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="folio-btn-primary text-xs px-3.5 py-1.5"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download File
              </button>
            </div>
          </div>

          <textarea
            readOnly
            aria-label="Exported file source"
            value={content}
            className="flex-1 min-h-[280px] w-full rounded-none border border-[var(--rule)] bg-[var(--paper)] p-3 text-xs font-mono text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
