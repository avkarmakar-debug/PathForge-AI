import React from 'react';
import { ArrowRight, Trophy, X } from 'lucide-react';

interface JudgeTourOverlayProps {
  step: number | null;
  onSelectStep: (step: number | null) => void;
}

const TOUR_STEPS: Record<number, { title: string; description: string }> = {
  1: {
    title: '1. B2B Institutional Impact — Cohort Early-Warning',
    description:
      'Notice Liam O’Connor flagged as High Risk (3.18 GPA, 72% attendance). Click "Batch Dispatch All At-Risk Interventions" to trigger institution-wide recovery plans.',
  },
  2: {
    title: '2. Closed-Loop Multi-Agent Autopilot',
    description:
      'Click "Run Closed-Loop Autopilot" above to watch Diagnostic, Curriculum, Interview, and Readiness agents cascade across all 7 modules in real time.',
  },
  3: {
    title: '3. Multimodal Live Voice + Code Mock Interview',
    description:
      'Launch a session, tap "Speak Live Answer" or "Simulate Live Voice", and sketch architecture in the split-screen code pad for unified Gemini scoring.',
  },
  4: {
    title: '4. Verifiable QR Skill Passport & GitHub Proof',
    description:
      'Every verified ATS scan, roadmap sprint, and live GitHub audit mints a tamper-evident QR credential ready for recruiters and admissions committees.',
  },
};

export function JudgeTourOverlay({ step, onSelectStep }: JudgeTourOverlayProps) {
  if (step === null) return null;
  const info = TOUR_STEPS[step] || TOUR_STEPS[1];

  return (
    <aside
      aria-label="Judge spotlight tour"
      data-testid="judge-tour-overlay"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[94vw] max-w-xl bg-[var(--ink)] text-[var(--paper)] rounded-none border-2 border-[var(--band)] shadow-2xl p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--violet-300)]">
            <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Judge Spotlight Tour · Step {step} of 4
          </div>
          <h3 className="text-sm font-display font-bold leading-snug">{info.title}</h3>
          <p className="text-xs opacity-85 leading-relaxed">
            {info.description}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectStep(null)}
          aria-label="Close judge tour"
          className="border border-current/25 p-1 rounded-none opacity-80 hover:opacity-100 transition-opacity shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-current/15 flex items-center justify-between gap-3">
        <div className="flex gap-1.5" role="group" aria-label="Tour step indicators">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onSelectStep(n)}
              aria-label={`Go to tour step ${n}`}
              aria-current={step === n ? 'step' : undefined}
              className={`h-2 rounded-none transition-all ${
                step === n
                  ? 'w-7 bg-[var(--band)]'
                  : 'w-2 bg-current/30 hover:bg-current/50'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => onSelectStep(step - 1)}
              className="px-3 py-1.5 rounded-none border border-current/30 hover:border-current text-xs font-semibold transition-colors"
            >
              Back
            </button>
          )}
          {step < 4 ? (
            <button
              type="button"
              onClick={() => onSelectStep(step + 1)}
              data-testid="judge-tour-next-btn"
              className="px-3.5 py-1.5 rounded-none bg-[var(--band)] text-[var(--white)] text-xs font-bold inline-flex items-center gap-1 hover:opacity-90 transition-opacity"
            >
              Next Step
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectStep(null)}
              data-testid="judge-tour-finish-btn"
              className="px-3.5 py-1.5 rounded-none bg-[var(--band)] text-[var(--white)] text-xs font-bold hover:opacity-90 transition-opacity"
            >
              Finish Tour
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
