import React from 'react';
import { ArrowRight, Cpu, X, Zap } from 'lucide-react';
import type { AgentLogEntry, ModuleId, StudentProfile } from '../types';

interface AgentTraceDrawerProps {
  open: boolean;
  onClose: () => void;
  activeStudent: StudentProfile;
  agentLogs: AgentLogEntry[];
  autopilotRunning: boolean;
  onRunAutopilot: () => void;
  onInspectModule: (module: ModuleId) => void;
}

export function AgentTraceDrawer({
  open,
  onClose,
  activeStudent,
  agentLogs,
  autopilotRunning,
  onRunAutopilot,
  onInspectModule,
}: AgentTraceDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[var(--scrim)] backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-trace-title"
    >
      <div
        className="fixed inset-0"
        aria-hidden="true"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md bg-[var(--paper-raised)] h-full shadow-2xl border-l border-[var(--ink)] flex flex-col">
        <div className="p-4 border-b border-[var(--ink)] bg-[var(--paper)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-[var(--violet-ink)] shrink-0" aria-hidden="true" />
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-3)]">
                Orchestration Log
              </div>
              <h2
                id="agent-trace-title"
                className="text-sm font-display font-bold tracking-tight text-[var(--ink)]"
              >
                PathForge Multi-Agent Trace
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close agent trace drawer"
            className="rounded-none border border-[var(--rule)] bg-[var(--paper-raised)] p-1.5 text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--rule)] bg-[var(--paper-raised)] flex items-center justify-between gap-2">
          <span className="text-xs text-[var(--ink-2)] truncate">
            Active Context:{' '}
            <strong className="text-[var(--ink)]">{activeStudent.name}</strong>
          </span>
          <button
            type="button"
            onClick={onRunAutopilot}
            disabled={autopilotRunning}
            data-testid="drawer-trigger-autopilot"
            className="folio-btn-primary text-xs px-3 py-1.5 shrink-0"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            {autopilotRunning ? 'Running...' : 'Trigger Autopilot'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[var(--paper-raised)]">
          {agentLogs.length === 0 ? (
            <div className="rounded-none border border-[var(--rule)] bg-[var(--paper)] p-5 text-center text-xs text-[var(--ink-2)]">
              No agent actions logged yet. Click &ldquo;Trigger Autopilot&rdquo; to scan {activeStudent.name}&rsquo;s telemetry and update modules automatically.
            </div>
          ) : (
            agentLogs.map((log) => (
              <article
                key={log.id}
                className="p-4 rounded-none border border-[var(--rule)] bg-[var(--paper)] space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--violet-ink)]">
                    {log.agent}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--ink-3)]">
                    {log.timestamp}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--ink)]">
                  {log.title}
                </p>
                <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                  {log.detail}
                </p>
                {log.targetModule && (
                  <button
                    type="button"
                    onClick={() => onInspectModule(log.targetModule!)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--violet-ink)] hover:underline pt-1"
                  >
                    Inspect in Module
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
