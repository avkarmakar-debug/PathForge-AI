import React from 'react';
import {
  AlertTriangle,
  Check,
  ShieldCheck,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import type { StudentProfile } from '../types';
import {
  computeCohortStudentSummary,
  formatGpa,
} from '../utils/analytics';
import { SectionHeader, StudentAvatar } from './ModulePrimitives';

interface CounselorCohortViewProps {
  students: StudentProfile[];
  learningProgressPct: number;
  intervenedStudents: Record<string, boolean>;
  onInspectStudent: (studentId: string) => void;
  onSendIntervention: (student: StudentProfile) => void;
  onBatchDispatch: (flaggedStudents: StudentProfile[]) => void;
}

export function CounselorCohortView({
  students,
  learningProgressPct,
  intervenedStudents,
  onInspectStudent,
  onSendIntervention,
  onBatchDispatch,
}: CounselorCohortViewProps) {
  const cohortRows = students.map((student) => {
    const { readiness, risk } = computeCohortStudentSummary(
      student,
      learningProgressPct
    );
    return {
      student,
      readiness,
      risk,
    };
  });

  const highRiskCount = cohortRows.filter((r) => r.risk === 'High').length;
  const avgReadiness = Math.round(
    cohortRows.reduce((acc, row) => acc + row.readiness, 0) /
      Math.max(1, cohortRows.length)
  );
  const activeInterventionsCount = Object.values(intervenedStudents).filter(
    Boolean
  ).length;
  const flaggedStudents = cohortRows
    .filter((r) => r.risk !== 'Low')
    .map((r) => r.student);

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="00 — Institutional Brief"
        title="University Dean & Cohort Early-Warning"
        subtitle="Monitor real-time academic risk, placement readiness, and dispatch automated AI recovery plans across the entire student cohort."
        action={
          <button
            type="button"
            onClick={() => onBatchDispatch(flaggedStudents)}
            data-testid="batch-dispatch-btn"
            className="folio-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Batch Dispatch All At-Risk Interventions
          </button>
        }
      />

      {/* Folio 4-Column Institutional KPI Rule Strip */}
      <section
        aria-label="Institutional cohort KPIs"
        className="border-t border-[var(--ink)] border-b border-[var(--rule)] bg-[var(--paper-raised)] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]"
      >
        <div className="p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
            <span>Cohort Tracked</span>
            <Users className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-4xl font-medium font-mono tabular-nums text-[var(--ink)]">
            {cohortRows.length}
          </div>
          <p className="text-xs text-[var(--ink-2)] mt-1.5">
            Real-time academic + career telemetry
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
            <span>High-Risk Flagged</span>
            <AlertTriangle
              className="h-4 w-4 text-[var(--vermilion-ink)]"
              aria-hidden="true"
            />
          </div>
          <div
            data-testid="dean-high-risk-count"
            className="mt-2 text-4xl font-medium font-mono tabular-nums text-[var(--vermilion-ink)]"
          >
            {highRiskCount}
          </div>
          <p className="text-xs text-[var(--ink-2)] mt-1.5">
            GPA &lt; 3.20, Attendance &lt; 76%, or Backlogs
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
            <span>Avg Readiness</span>
            <TrendingUp
              className="h-4 w-4 text-[var(--violet-ink)]"
              aria-hidden="true"
            />
          </div>
          <div className="mt-2 text-4xl font-medium font-mono tabular-nums text-[var(--ink)]">
            {avgReadiness}%
          </div>
          <p className="text-xs font-medium text-[var(--violet-ink)] mt-1.5">
            +9.2% projected post-intervention
          </p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
            <span>Interventions Active</span>
            <ShieldCheck
              className="h-4 w-4 text-[var(--violet-ink)]"
              aria-hidden="true"
            />
          </div>
          <div
            data-testid="dean-interventions-count"
            className="mt-2 text-4xl font-medium font-mono tabular-nums text-[var(--violet-ink)]"
          >
            {activeInterventionsCount}
          </div>
          <p className="text-xs text-[var(--ink-2)] mt-1.5">
            Automated 4-week study plans sent
          </p>
        </div>
      </section>

      {/* Cohort Early-Warning & Placement Heatmap Table */}
      <section className="folio-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Cohort Early-Warning &amp; Placement Matrix
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              Inspect struggling students before finals or dispatch targeted recovery plans in one click.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--ink-3)]">
            {flaggedStudents.length} student(s) flagged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="folio-table text-xs">
            <thead>
              <tr>
                <th>Student</th>
                <th>Risk Status</th>
                <th>GPA → Pred</th>
                <th>Attendance</th>
                <th>ATS Score</th>
                <th>Readiness</th>
                <th className="text-right">Advisor Actions</th>
              </tr>
            </thead>
            <tbody>
              {cohortRows.map(({ student, readiness, risk }) => {
                const isIntervened = Boolean(intervenedStudents[student.id]);
                return (
                  <tr key={student.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <StudentAvatar
                          name={student.name}
                          avatarUrl={student.avatarUrl}
                          size="sm"
                        />
                        <div>
                          <div className="font-semibold text-[var(--ink)]">
                            {student.name}
                          </div>
                          <div className="text-[11px] text-[var(--ink-2)]">
                            {student.major}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          risk === 'High'
                            ? 'text-[var(--vermilion-ink)]'
                            : risk === 'Moderate'
                              ? 'text-[var(--ink-2)]'
                              : 'text-[var(--violet-ink)]'
                        }`}
                      >
                        {risk} Risk
                      </span>
                    </td>
                    <td className="font-mono tabular-nums font-medium text-[var(--ink)] whitespace-nowrap">
                      {formatGpa(student.gpa)} →{' '}
                      <span
                        className={
                          student.predictedGpa < student.gpa
                            ? 'text-[var(--vermilion-ink)] font-semibold'
                            : 'text-[var(--violet-ink)] font-semibold'
                        }
                      >
                        {formatGpa(student.predictedGpa)}
                      </span>
                    </td>
                    <td className="font-mono tabular-nums whitespace-nowrap">
                      <span
                        className={
                          student.attendancePct < 78
                            ? 'text-[var(--vermilion-ink)] font-semibold'
                            : 'text-[var(--ink-2)]'
                        }
                      >
                        {student.attendancePct}%
                      </span>
                    </td>
                    <td className="font-mono tabular-nums font-medium text-[var(--ink-2)] whitespace-nowrap">
                      {student.resumeScore}/100
                    </td>
                    <td className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="inline-bar-track">
                          <div
                            className="inline-bar-fill"
                            style={{
                              width: `${readiness}%`,
                              backgroundColor:
                                risk === 'High'
                                  ? 'var(--vermilion)'
                                  : 'var(--violet)',
                            }}
                          />
                        </div>
                        <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                          {readiness}%
                        </span>
                      </div>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectStudent(student.id)}
                          className="folio-btn-secondary px-2.5 py-1.5 font-medium"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => onSendIntervention(student)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 font-medium border transition-colors ${
                            isIntervened
                              ? 'border-[var(--violet-ink)] bg-[var(--paper)] text-[var(--violet-ink)]'
                              : 'folio-btn-primary'
                          }`}
                        >
                          {isIntervened ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              Plan Sent
                            </>
                          ) : (
                            'Send AI Plan'
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
