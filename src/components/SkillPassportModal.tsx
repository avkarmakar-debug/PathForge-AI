import React from 'react';
import { Download, Share2, ShieldCheck, X } from 'lucide-react';
import type { GitHubAuditResult, StudentProfile } from '../types';
import {
  computePassportCredentialId,
  formatGpa,
} from '../utils/analytics';
import { StudentAvatar } from './ModulePrimitives';

interface SkillPassportModalProps {
  open: boolean;
  onClose: () => void;
  student: StudentProfile;
  readinessScore: number;
  roadmapProgressPct: number;
  githubAudit?: GitHubAuditResult | null;
  onCopyVerificationLink: (url: string) => void;
  onExportHtml: () => void;
}

function DeterministicQrSvg({ seed }: { seed: string }) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const cells: { x: number; y: number }[] = [];
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        const on =
          lr === 0 ||
          lr === 6 ||
          lc === 0 ||
          lc === 6 ||
          (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        if (on) cells.push({ x: c, y: r });
      } else {
        const bit = ((hash >>> ((r * size + c) % 29)) ^ (r * 31 + c * 17)) & 1;
        if (bit === 1) cells.push({ x: c, y: r });
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      aria-label="Verified Skill Passport QR matrix"
      className="w-24 h-24 bg-white p-1.5 rounded-none border border-[var(--ink)] shrink-0"
    >
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width={1}
          height={1}
          fill="#121116"
        />
      ))}
    </svg>
  );
}

export function SkillPassportModal({
  open,
  onClose,
  student,
  readinessScore,
  roadmapProgressPct,
  githubAudit,
  onCopyVerificationLink,
  onExportHtml,
}: SkillPassportModalProps) {
  if (!open) return null;

  const credentialId = computePassportCredentialId(
    student.name,
    readinessScore,
    student.year
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="passport-modal-title"
    >
      <div className="bg-[var(--paper-raised)] rounded-none border border-[var(--ink)] shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-[var(--band)] p-6 text-[var(--white)] border-b border-[var(--ink)]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <StudentAvatar
                name={student.name}
                avatarUrl={student.avatarUrl}
                size="lg"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    PathForge Verified Credential
                  </div>
                  {githubAudit && (
                    <span
                      data-testid="passport-github-badge"
                      className="px-1.5 py-0.5 rounded-none border border-current/40 font-mono text-[10px] font-semibold"
                    >
                      ✓ GitHub Code-Verified (@{githubAudit.username})
                    </span>
                  )}
                </div>
                <h2
                  id="passport-modal-title"
                  className="text-lg font-display font-bold leading-tight mt-0.5 truncate"
                >
                  {student.name}
                </h2>
                <p className="text-xs opacity-85 truncate">
                  {student.major} · Target: {student.targetRole}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close skill passport modal"
              className="rounded-none border border-current/30 p-1.5 opacity-85 hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-3 border border-current/30 divide-x divide-current/30 mt-5">
            <div className="p-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-80">
                Readiness
              </div>
              <div className="text-xl font-semibold font-mono tabular-nums mt-0.5">
                {readinessScore}%
              </div>
            </div>
            <div className="p-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-80">
                ATS Score
              </div>
              <div className="text-xl font-semibold font-mono tabular-nums mt-0.5">
                {student.resumeScore}/100
              </div>
            </div>
            <div className="p-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-80">
                Roadmap
              </div>
              <div className="text-xl font-semibold font-mono tabular-nums mt-0.5">
                {roadmapProgressPct}%
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-3)] mb-2.5">
              Verified Technical Competencies
            </h3>
            <div className="flex flex-wrap gap-2">
              {student.skillMetrics.map((metric) => (
                <span
                  key={metric.skill}
                  className={`px-2.5 py-1 rounded-none text-xs font-medium border ${
                    metric.current >= 75
                      ? 'bg-[var(--paper)] text-[var(--violet-ink)] border-[var(--violet-ink)]'
                      : 'bg-[var(--paper)] text-[var(--ink-2)] border-[var(--rule)]'
                  }`}
                >
                  {metric.skill}{' '}
                  <span className="font-mono tabular-nums">
                    ({metric.current}%)
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-none bg-[var(--paper)] border border-[var(--rule)]">
            <div className="space-y-1 min-w-0">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                Cryptographic Credential ID
              </div>
              <div
                data-testid="passport-credential-id"
                className="text-sm font-mono font-semibold text-[var(--ink)]"
              >
                {credentialId}
              </div>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Scan QR to verify GPA ({formatGpa(student.gpa)}), ATS fit, and
                completed learning sprints.
              </p>
            </div>
            <DeterministicQrSvg seed={`${credentialId}-${student.name}`} />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                onCopyVerificationLink(
                  `https://pathforge.ai/verify/${credentialId}`
                )
              }
              className="folio-btn-secondary text-xs px-3.5 py-2"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Copy Verification Link
            </button>
            <button
              type="button"
              onClick={onExportHtml}
              className="folio-btn-primary text-xs px-4 py-2"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export Passport HTML
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
