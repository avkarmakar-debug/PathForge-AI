import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type {
  AiExecutionMode,
  PerformanceMetrics,
  PerformancePredictionResult,
  StudentProfile,
} from '../types';
import { getFallbackPerformanceResult } from '../data/demoData';
import { calculateWhatIfProjectedGpa, formatGpa } from '../utils/analytics';
import { postJson } from '../utils/api';
import type { ChartPalette } from '../utils/themes';
import { ErrorBanner, ModuleSkeleton, SectionHeader } from './ModulePrimitives';

interface PerformancePredictionProps {
  activeStudent: StudentProfile;
  savedResult: PerformancePredictionResult | null;
  onSaveResult: (result: PerformancePredictionResult) => void;
  onPredictedGpaSync: (gpa: number) => void;
  onAiModeChange: (mode: AiExecutionMode) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
  chartPalette: ChartPalette;
}

export function PerformancePrediction({
  activeStudent,
  savedResult,
  onSaveResult,
  onPredictedGpaSync,
  onAiModeChange,
  onNotify,
  chartPalette,
}: PerformancePredictionProps) {
  const [metrics, setMetrics] = useState<PerformanceMetrics>(
    activeStudent.performanceMetrics
  );
  const [loading, setLoading] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  useEffect(() => {
    setMetrics(activeStudent.performanceMetrics);
    setFallbackNotice(null);
  }, [activeStudent]);

  const liveSimulatedGpa = calculateWhatIfProjectedGpa(
    activeStudent.gpa,
    metrics
  );

  const result =
    savedResult || getFallbackPerformanceResult(activeStudent, liveSimulatedGpa);

  const handleLoadDemo = () => {
    setMetrics(activeStudent.performanceMetrics);
    const demo = getFallbackPerformanceResult(
      activeStudent,
      activeStudent.predictedGpa
    );
    onSaveResult(demo);
    onPredictedGpaSync(demo.predictedGPA);
    onAiModeChange('fallback');
    setFallbackNotice(null);
    onNotify(`Reset What-If sliders to ${activeStudent.name}'s baseline`, 'info');
  };

  const handlePredict = async () => {
    setLoading(true);
    setFallbackNotice(null);
    try {
      const data = await postJson<PerformancePredictionResult>(
        '/api/performance/predict',
        {
          studentName: activeStudent.name,
          major: activeStudent.major,
          currentGpa: activeStudent.gpa,
          metrics,
          courses: activeStudent.courses,
        }
      );
      onSaveResult(data);
      onPredictedGpaSync(data.predictedGPA);
      onAiModeChange('live');
      onNotify(`Forecast synced to Overview (${data.predictedGPA.toFixed(2)} GPA)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini API unavailable.';
      const fallback = getFallbackPerformanceResult(
        activeStudent,
        liveSimulatedGpa
      );
      onSaveResult(fallback);
      onPredictedGpaSync(fallback.predictedGPA);
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Showing deterministic Demo Fallback forecast.`);
      onNotify('Forecast updated in Demo Fallback Mode', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const gaugePct = Math.min(100, Math.max(0, (liveSimulatedGpa / 4.0) * 100));

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="03 — Academic Forecast"
        title="Student Performance Prediction"
        subtitle="Drag the What-If sliders to preview projected GPA in real time, then run a deep Gemini forecast for risk drivers and a 4-week intervention plan."
        action={
          <button
            type="button"
            onClick={handleLoadDemo}
            className="folio-btn-secondary px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0"
          >
            Reset to Baseline
          </button>
        }
      />

      {fallbackNotice && (
        <ErrorBanner
          message={fallbackNotice}
          onRetry={handlePredict}
          onDismiss={() => setFallbackNotice(null)}
        />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Sliders Panel + Live Heuristic Gauge */}
        <section
          aria-label="What-If Academic Simulator"
          className="xl:col-span-5 folio-card p-5 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[var(--ink)] pb-4">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                What-If Simulator
              </h2>
              <p className="text-xs text-[var(--ink-2)]">
                {activeStudent.name} · Baseline {formatGpa(activeStudent.gpa)} GPA
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-3)]">
                Live Heuristic
              </div>
              <div
                data-testid="whatif-projected-gpa"
                className="text-3xl font-medium font-mono tabular-nums text-[var(--violet-ink)]"
              >
                {formatGpa(liveSimulatedGpa)}
              </div>
            </div>
          </div>

          {/* Instant Heuristic Bar Gauge */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--ink-2)]">
              <span>Projected Term Standing</span>
              <span className="font-mono tabular-nums">
                {Math.round(gaugePct)}% of 4.00
              </span>
            </div>
            <div className="h-1.5 w-full bg-[var(--neutral-data)] overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${gaugePct}%`,
                  backgroundColor:
                    liveSimulatedGpa >= 3.5
                      ? chartPalette.violet
                      : liveSimulatedGpa >= 3.1
                        ? chartPalette.magenta
                        : chartPalette.vermilion,
                }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="slider-attendance"
                  className="font-medium text-[var(--ink-2)]"
                >
                  Attendance Rate (40% – 100%)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                  {metrics.attendancePct}%
                </span>
              </div>
              <input
                id="slider-attendance"
                type="range"
                min={40}
                max={100}
                value={metrics.attendancePct}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    attendancePct: Number(e.target.value),
                  })
                }
                className="w-full cursor-pointer"
                style={{ accentColor: chartPalette.violet }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="slider-assignments"
                  className="font-medium text-[var(--ink-2)]"
                >
                  Assignment Completion Score (0% – 100%)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                  {metrics.assignmentAvg}%
                </span>
              </div>
              <input
                id="slider-assignments"
                type="range"
                min={0}
                max={100}
                value={metrics.assignmentAvg}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    assignmentAvg: Number(e.target.value),
                  })
                }
                className="w-full cursor-pointer"
                style={{ accentColor: chartPalette.violet }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="slider-midterm"
                  className="font-medium text-[var(--ink-2)]"
                >
                  Midterm Exam Average (0% – 100%)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                  {metrics.midtermScore}%
                </span>
              </div>
              <input
                id="slider-midterm"
                type="range"
                min={0}
                max={100}
                value={metrics.midtermScore}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    midtermScore: Number(e.target.value),
                  })
                }
                className="w-full cursor-pointer"
                style={{ accentColor: chartPalette.violet }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="slider-study"
                  className="font-medium text-[var(--ink-2)]"
                >
                  Weekly Self-Study Hours (0 – 40 hrs)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                  {metrics.weeklyStudyHours} hrs/wk
                </span>
              </div>
              <input
                id="slider-study"
                type="range"
                min={0}
                max={40}
                value={metrics.weeklyStudyHours}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    weeklyStudyHours: Number(e.target.value),
                  })
                }
                className="w-full cursor-pointer"
                style={{ accentColor: chartPalette.violet }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor="slider-backlogs"
                  className="font-medium text-[var(--ink-2)]"
                >
                  Past Failures / Backlogs (0 – 5)
                </label>
                <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                  {metrics.pastBacklogs}
                </span>
              </div>
              <input
                id="slider-backlogs"
                type="range"
                min={0}
                max={5}
                value={metrics.pastBacklogs}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    pastBacklogs: Number(e.target.value),
                  })
                }
                className="w-full cursor-pointer"
                style={{ accentColor: chartPalette.vermilion }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handlePredict}
            disabled={loading}
            className="folio-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Running Deep Gemini Forecast...' : 'Run Deep Gemini Forecast'}
          </button>
        </section>

        {/* Prediction Results */}
        <div className="xl:col-span-7 space-y-5">
          {loading ? (
            <ModuleSkeleton rows={2} />
          ) : (
            <>
              <div className="border-t border-[var(--ink)] border-b border-[var(--rule)] bg-[var(--paper-raised)] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)]">
                <div className="p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
                    Predicted End-Term GPA
                  </p>
                  <p className="mt-1.5 text-3xl font-medium font-mono tabular-nums text-[var(--ink)]">
                    {formatGpa(result.predictedGPA)}
                  </p>
                </div>
                <div className="p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
                    Risk Standing
                  </p>
                  <p
                    className={`mt-2 text-lg font-semibold ${
                      result.riskLevel === 'High'
                        ? 'text-[var(--vermilion-ink)]'
                        : result.riskLevel === 'Moderate'
                          ? 'text-[var(--ink-2)]'
                          : 'text-[var(--violet-ink)]'
                    }`}
                  >
                    {result.riskLevel} Risk
                  </p>
                </div>
                <div className="p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
                    Model Confidence
                  </p>
                  <p className="mt-1.5 text-3xl font-medium font-mono tabular-nums text-[var(--violet-ink)]">
                    {result.confidenceScore}%
                  </p>
                </div>
              </div>

              <div className="folio-card p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[var(--ink)] border-b border-[var(--rule)] pb-2.5">
                  At-Risk Subjects &amp; Primary Drivers
                </h2>

                {result.atRiskSubjects.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-[var(--violet-ink)]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>No courses flagged at risk under current parameters.</span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {result.atRiskSubjects.map((item) => (
                      <div
                        key={item.subject}
                        className="border border-[var(--rule)] bg-[var(--paper)] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--ink)]">
                            {item.subject}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[var(--vermilion-ink)]">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            Proj: {item.currentProjectedGrade}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-2)] leading-relaxed">
                          {item.riskReason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--rule)]">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--violet-ink)] mb-2">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      Positive Drivers
                    </div>
                    <ul className="space-y-1.5 text-xs text-[var(--ink-2)] list-disc pl-4">
                      {result.primaryDrivers.positive.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--vermilion-ink)] mb-2">
                      <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                      Risk Drivers
                    </div>
                    <ul className="space-y-1.5 text-xs text-[var(--ink-2)] list-disc pl-4">
                      {result.primaryDrivers.negative.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 4-Week Intervention Plan */}
              <div className="folio-card p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[var(--ink)] border-b border-[var(--rule)] pb-2.5">
                  4-Week Academic Intervention Plan
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.fourWeekInterventionPlan.map((block) => (
                    <div
                      key={block.week}
                      className="border border-[var(--rule)] bg-[var(--paper)] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-[var(--violet-ink)]">
                          Week {block.week}
                        </span>
                        <span className="text-[var(--ink-2)] font-medium truncate max-w-[180px]">
                          {block.measurableTarget}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-[var(--ink)]">
                        {block.focusGoal}
                      </h3>
                      <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                        <span className="font-medium text-[var(--ink)]">
                          Daily Habit:{' '}
                        </span>
                        {block.dailyHabit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
