import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowUpRight,
  Compass,
  Cpu,
  FileSearch,
  Plus,
  QrCode,
  UserCheck,
  Zap,
} from 'lucide-react';
import type { ModuleId, StudentProfile } from '../types';
import {
  buildCrossModuleActions,
  calculateReadinessScore,
  calculateSkillGapSummary,
  formatGpa,
  projectReadinessGain,
} from '../utils/analytics';
import type { ChartPalette } from '../utils/themes';
import { SectionHeader, StudentAvatar } from './ModulePrimitives';

interface OverviewDashboardProps {
  students: StudentProfile[];
  activeStudent: StudentProfile;
  onSelectStudent: (id: string) => void;
  onOpenAddModal: () => void;
  resumeScore: number;
  learningProgressPct: number;
  onNavigateModule: (module: ModuleId) => void;
  onFixSkillGaps: () => void;
  autopilotRunning: boolean;
  onRunAutopilot: () => void;
  onOpenPassport: () => void;
  chartPalette: ChartPalette;
}

export function OverviewDashboard({
  students,
  activeStudent,
  onSelectStudent,
  onOpenAddModal,
  resumeScore,
  learningProgressPct,
  onNavigateModule,
  onFixSkillGaps,
  autopilotRunning,
  onRunAutopilot,
  onOpenPassport,
  chartPalette,
}: OverviewDashboardProps) {
  const [skillChartMode, setSkillChartMode] = useState<'radar' | 'bar'>('radar');

  const readinessScore = calculateReadinessScore(
    activeStudent,
    resumeScore,
    learningProgressPct
  );
  const readinessProjection = projectReadinessGain(
    activeStudent,
    resumeScore,
    learningProgressPct
  );
  const priorityActions = buildCrossModuleActions(
    activeStudent,
    resumeScore,
    learningProgressPct
  );
  const gapSummary = calculateSkillGapSummary(activeStudent.skillMetrics);

  const tooltipStyle = {
    backgroundColor: chartPalette.paperRaised,
    border: `1px solid ${chartPalette.ink}`,
    borderRadius: '0px',
    color: chartPalette.ink,
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="01 — Intelligence Brief"
        title="Student Intelligence Overview"
        subtitle="Track academic trajectory, benchmark role readiness, and launch personalized AI coaching workflows."
        action={
          <button
            type="button"
            onClick={onOpenAddModal}
            className="sm:hidden folio-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Student
          </button>
        }
      />

      {/* Closed-Loop Autopilot Editorial Masthead Card */}
      <section
        aria-label="Closed-loop multi-agent orchestrator"
        className="border border-[var(--ink)] border-t-[3px] bg-[var(--paper-raised)] p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="space-y-1.5 max-w-2xl min-w-0">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--violet-ink)]">
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            Closed-Loop Multi-Agent Orchestrator
          </div>
          <h2 className="text-base sm:text-lg font-semibold leading-snug text-[var(--ink)]">
            Auto-Diagnose {activeStudent.name.split(' ')[0]}&rsquo;s Bottlenecks Across All 7 Modules
          </h2>
          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            One click runs Diagnostic → Curriculum → Interview → Readiness agents to close skill gaps and queue a live voice drill automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto min-w-0">
          <button
            type="button"
            onClick={onRunAutopilot}
            disabled={autopilotRunning}
            data-testid="run-autopilot-btn"
            className="folio-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-70"
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            {autopilotRunning ? 'Agents Running...' : 'Run Closed-Loop Autopilot'}
          </button>
          <button
            type="button"
            onClick={onOpenPassport}
            data-testid="open-passport-hero-btn"
            className="folio-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium"
          >
            <QrCode className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            Skill Passport
          </button>
        </div>
      </section>

      {/* Student Profile Switcher Strip */}
      <section
        aria-label="Student profile switcher"
        className="folio-card p-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <StudentAvatar
              name={activeStudent.name}
              avatarUrl={activeStudent.avatarUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="text-base font-semibold text-[var(--ink)] truncate">
                  {activeStudent.name}
                </h2>
                <span className="text-xs text-[var(--ink-3)]" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-medium text-[var(--violet-ink)]">
                  Target: {activeStudent.targetRole}
                </span>
              </div>
              <p className="text-xs text-[var(--ink-2)] mt-0.5 truncate">
                {activeStudent.major} · {activeStudent.university}
              </p>
              <p className="text-xs font-mono text-[var(--ink-3)] mt-1 truncate">
                {activeStudent.skills.join(' · ')}
              </p>
            </div>
          </div>

          <div
            className="folio-seg-group shrink-0"
            role="group"
            aria-label="Switch active student profile"
          >
            {students.map((student) => {
              const isSelected = student.id === activeStudent.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => onSelectStudent(student.id)}
                  aria-pressed={isSelected}
                  className="folio-seg-btn"
                >
                  {isSelected && (
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{student.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Folio 4-Column Editorial KPI Rule Strip */}
      <section
        aria-label="Key student performance indicators"
        className="border-t border-[var(--ink)] border-b border-[var(--rule)] bg-[var(--paper-raised)] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]"
      >
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)] truncate">
              Career Readiness
            </p>
            <span
              className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                readinessScore >= 80
                  ? 'text-[var(--violet-ink)]'
                  : readinessScore >= 65
                    ? 'text-[var(--ink-2)]'
                    : 'text-[var(--vermilion-ink)]'
              }`}
            >
              {readinessScore >= 80
                ? 'Career Ready'
                : readinessScore >= 65
                  ? 'On Track'
                  : 'At Risk'}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span
              data-testid="kpi-readiness-score"
              className="text-4xl font-medium tracking-tight font-mono tabular-nums text-[var(--ink)]"
            >
              {readinessScore}
              <span className="text-lg text-[var(--ink-3)]">%</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-[var(--ink-2)] whitespace-nowrap">
              {activeStudent.readinessDelta}
            </span>
          </div>
          <div className="h-1 w-full bg-[var(--neutral-data)] overflow-hidden">
            <div
              className="h-full bg-[var(--violet)] transition-all duration-300"
              style={{ width: `${readinessScore}%` }}
            />
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)] whitespace-nowrap">
              Predicted Term GPA
            </p>
            <button
              type="button"
              onClick={() => onNavigateModule('performance')}
              className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--violet-ink)] hover:underline whitespace-nowrap shrink-0"
            >
              Simulate
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-baseline justify-between">
            <span
              data-testid="kpi-predicted-gpa"
              className="text-4xl font-medium tracking-tight font-mono tabular-nums text-[var(--ink)]"
            >
              {formatGpa(activeStudent.predictedGpa)}
            </span>
            <span className="text-xs text-[var(--ink-2)] font-mono tabular-nums">
              Current {formatGpa(activeStudent.gpa)}
            </span>
          </div>
          <p
            className={`text-xs font-medium ${
              activeStudent.predictedGpa >= activeStudent.gpa
                ? 'text-[var(--violet-ink)]'
                : 'text-[var(--vermilion-ink)]'
            }`}
          >
            Attendance {activeStudent.attendancePct}% ·{' '}
            {activeStudent.predictedGpa >= activeStudent.gpa
              ? 'Upward trajectory'
              : 'Downward risk trend'}
          </p>
        </div>

        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)] whitespace-nowrap">
              Resume ATS Score
            </p>
            <button
              type="button"
              onClick={() => onNavigateModule('resume')}
              className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--violet-ink)] hover:underline whitespace-nowrap shrink-0"
            >
              Analyze
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-baseline justify-between">
            <span
              data-testid="kpi-resume-score"
              className="text-4xl font-medium tracking-tight font-mono tabular-nums text-[var(--ink)]"
            >
              {resumeScore}
              <span className="text-lg text-[var(--ink-3)]">%</span>
            </span>
            <span
              className={`text-xs font-medium ${
                resumeScore >= 80
                  ? 'text-[var(--violet-ink)]'
                  : resumeScore >= 65
                    ? 'text-[var(--ink-2)]'
                    : 'text-[var(--vermilion-ink)]'
              }`}
            >
              {resumeScore >= 80
                ? 'Strong Match'
                : resumeScore >= 65
                  ? 'Needs Tuning'
                  : 'Low ATS Fit'}
            </span>
          </div>
          <div className="h-1 w-full bg-[var(--neutral-data)] overflow-hidden">
            <div
              className="h-full bg-[var(--violet)] transition-all duration-300"
              style={{ width: `${resumeScore}%` }}
            />
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)] whitespace-nowrap">
              Roadmap Progress
            </p>
            <button
              type="button"
              onClick={() => onNavigateModule('learning')}
              className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--violet-ink)] hover:underline whitespace-nowrap shrink-0"
            >
              Roadmap
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-baseline justify-between">
            <span
              data-testid="kpi-learning-progress"
              className="text-4xl font-medium tracking-tight font-mono tabular-nums text-[var(--ink)]"
            >
              {learningProgressPct}%
            </span>
            <span className="text-xs text-[var(--ink-2)] truncate max-w-[140px]">
              {gapSummary.topGaps[0]
                ? `Gap: ${gapSummary.topGaps[0].skill}`
                : 'On schedule'}
            </span>
          </div>
          <div className="h-1 w-full bg-[var(--neutral-data)] overflow-hidden">
            <div
              className="h-full bg-[var(--vermilion)] transition-all duration-300"
              style={{ width: `${learningProgressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Interactive Recharts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Dual-Axis GPA & Attendance Chart */}
        <div className="lg:col-span-7 folio-card p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--rule)]">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Semester-Wise GPA &amp; Attendance Trend
              </h2>
              <p className="text-xs text-[var(--ink-2)]">
                Dual-axis view tracking cumulative GPA (0–4.0) alongside term attendance (%)
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--ink-3)]">
              {activeStudent.semesterHistory.length} terms
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={activeStudent.semesterHistory}
                margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.rule} />
                <XAxis
                  dataKey="semester"
                  tick={{ fontSize: 12, fill: chartPalette.ink2 }}
                  axisLine={{ stroke: chartPalette.ink }}
                />
                <YAxis
                  yAxisId="gpa"
                  domain={[2.5, 4.0]}
                  tick={{ fontSize: 12, fill: chartPalette.violetInk }}
                  axisLine={{ stroke: chartPalette.rule }}
                />
                <YAxis
                  yAxisId="att"
                  orientation="right"
                  domain={[60, 100]}
                  tick={{ fontSize: 12, fill: chartPalette.vermilionInk }}
                  axisLine={{ stroke: chartPalette.rule }}
                  unit="%"
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', color: chartPalette.ink2 }} />
                <Line
                  yAxisId="gpa"
                  type="monotone"
                  dataKey="gpa"
                  name="Term GPA"
                  stroke={chartPalette.violet}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: chartPalette.violet }}
                />
                <Line
                  yAxisId="att"
                  type="monotone"
                  dataKey="attendance"
                  name="Attendance %"
                  stroke={chartPalette.vermilion}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={{ r: 3, fill: chartPalette.vermilion }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Proficiency vs Target Role Benchmark */}
        <div className="lg:col-span-5 folio-card p-5">
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--rule)]">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Skill Proficiency vs. Target Role
              </h2>
              <p className="text-xs text-[var(--ink-2)]">
                Benchmark for {activeStudent.targetRole}
              </p>
            </div>
            <div
              className="folio-seg-group"
              role="group"
              aria-label="Toggle skill chart style"
            >
              <button
                type="button"
                onClick={() => setSkillChartMode('radar')}
                aria-pressed={skillChartMode === 'radar'}
                className="folio-seg-btn"
              >
                Radar
              </button>
              <button
                type="button"
                onClick={() => setSkillChartMode('bar')}
                aria-pressed={skillChartMode === 'bar'}
                className="folio-seg-btn"
              >
                Bar
              </button>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {skillChartMode === 'radar' ? (
                <RadarChart
                  cx="50%"
                  cy="50%"
                  outerRadius="70%"
                  data={activeStudent.skillMetrics}
                >
                  <PolarGrid stroke={chartPalette.rule} />
                  <PolarAngleAxis
                    dataKey="skill"
                    tick={{ fontSize: 11, fill: chartPalette.ink2 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: chartPalette.ink3 }}
                  />
                  <Radar
                    name="Current"
                    dataKey="current"
                    stroke={chartPalette.violet}
                    fill={chartPalette.violet}
                    fillOpacity={0.28}
                  />
                  <Radar
                    name="Target Role"
                    dataKey="target"
                    stroke={chartPalette.vermilion}
                    fill={chartPalette.vermilion}
                    fillOpacity={0.12}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: chartPalette.ink2 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                </RadarChart>
              ) : (
                <BarChart
                  data={activeStudent.skillMetrics}
                  margin={{ top: 10, right: 8, left: -16, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.rule} />
                  <XAxis
                    dataKey="skill"
                    tick={{ fontSize: 10, fill: chartPalette.ink2 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    axisLine={{ stroke: chartPalette.ink }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: chartPalette.ink2 }}
                    axisLine={{ stroke: chartPalette.rule }}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: chartPalette.ink2 }} />
                  <Bar
                    dataKey="current"
                    name="Current"
                    fill={chartPalette.violet}
                  />
                  <Bar
                    dataKey="target"
                    name="Target"
                    fill={chartPalette.neutralData}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Cross-Module Priority Feed + Readiness Upside */}
      <section
        aria-label="Cross-module intelligence priorities"
        className="folio-card p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--ink)] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Cross-Module Priority Feed
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              Highest-leverage actions synthesized from {activeStudent.name}&rsquo;s GPA trend, ATS fit, and roadmap progress
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-[var(--ink-2)] shrink-0">
            Projected upside:{' '}
            <span className="font-semibold text-[var(--violet-ink)]">
              {readinessProjection.current}% → {readinessProjection.projected}% (+{readinessProjection.delta} pts)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {priorityActions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => onNavigateModule(act.targetModule)}
              className="text-left border border-[var(--rule)] bg-[var(--paper)] p-4 hover:border-[var(--ink)] transition-colors flex flex-col justify-between gap-3 group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono uppercase tracking-wider text-[11px] text-[var(--ink-3)]">
                    {act.category}
                  </span>
                  <span
                    className={`font-semibold ${
                      act.priority === 'High'
                        ? 'text-[var(--vermilion-ink)]'
                        : 'text-[var(--violet-ink)]'
                    }`}
                  >
                    {act.priority} Priority
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-[var(--ink)] leading-snug">
                  {act.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--ink-2)] leading-relaxed">
                  {act.detail}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--violet-ink)] group-hover:underline">
                {act.actionLabel}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Action Cards */}
      <section
        aria-label="Quick intelligence workflows"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <button
          type="button"
          onClick={onFixSkillGaps}
          className="text-left folio-card p-5 hover:border-[var(--ink)] transition-colors group"
        >
          <div className="flex items-center justify-between">
            <Compass className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            <ArrowUpRight className="h-4 w-4 text-[var(--ink-3)] group-hover:text-[var(--ink)]" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">
            Fix Skill Gaps
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-2)]">
            Import {activeStudent.name}&rsquo;s top gaps ({gapSummary.topGaps.slice(0, 2).map((g) => g.skill).join(', ') || 'Core skills'}) into an 8-week roadmap.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateModule('resume')}
          className="text-left folio-card p-5 hover:border-[var(--ink)] transition-colors group"
        >
          <div className="flex items-center justify-between">
            <FileSearch className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            <ArrowUpRight className="h-4 w-4 text-[var(--ink-3)] group-hover:text-[var(--ink)]" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">
            Analyze Resume
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-2)]">
            Scan {activeStudent.name}&rsquo;s resume against {activeStudent.targetRole} ATS keywords and rewrite weak bullets.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateModule('performance')}
          className="text-left folio-card p-5 hover:border-[var(--ink)] transition-colors group"
        >
          <div className="flex items-center justify-between">
            <Activity className="h-4 w-4 text-[var(--vermilion-ink)]" aria-hidden="true" />
            <ArrowUpRight className="h-4 w-4 text-[var(--ink-3)] group-hover:text-[var(--ink)]" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">
            Simulate Grades
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-2)]">
            Run What-If study hour and attendance simulations to forecast end-of-term GPA and risk drivers.
          </p>
        </button>
      </section>

      {/* Course History Editorial Table */}
      <section className="folio-card overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4 border-b border-[var(--rule)]">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Recent &amp; Active Coursework
            </h2>
            <p className="text-xs text-[var(--ink-2)]">
              Academic record feeding performance forecasting and admission tiers
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--ink-3)]">
            {activeStudent.courses.length} courses tracked
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="folio-table text-sm">
            <thead>
              <tr>
                <th>Course</th>
                <th>Semester</th>
                <th className="text-right">Credits</th>
                <th className="text-right">Score</th>
                <th className="text-right">Grade</th>
                <th>Standing</th>
              </tr>
            </thead>
            <tbody>
              {activeStudent.courses.map((course) => (
                <tr key={`${course.code}-${course.semester}`}>
                  <td>
                    <div className="font-medium text-[var(--ink)]">
                      {course.code} — {course.title}
                    </div>
                  </td>
                  <td className="text-xs text-[var(--ink-2)] whitespace-nowrap">
                    {course.semester}
                  </td>
                  <td className="text-right font-mono tabular-nums text-[var(--ink-2)]">
                    {course.credits}
                  </td>
                  <td className="text-right font-mono tabular-nums text-[var(--ink)]">
                    <span className="inline-flex items-center gap-2 justify-end">
                      <span className="inline-bar-track hidden sm:inline-block">
                        <span
                          className="inline-bar-fill"
                          style={{
                            width: `${course.score}%`,
                            backgroundColor:
                              course.status === 'At Risk'
                                ? 'var(--vermilion)'
                                : 'var(--violet)',
                          }}
                        />
                      </span>
                      {course.score}%
                    </span>
                  </td>
                  <td className="text-right font-mono tabular-nums font-semibold text-[var(--ink)]">
                    {course.grade}
                  </td>
                  <td className="whitespace-nowrap">
                    <span
                      className={`text-xs font-medium ${
                        course.status === 'At Risk'
                          ? 'text-[var(--vermilion-ink)]'
                          : course.status === 'Completed'
                            ? 'text-[var(--violet-ink)]'
                            : 'text-[var(--ink-2)]'
                      }`}
                    >
                      {course.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
