import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Focus,
  Import,
  QrCode,
  Square,
} from 'lucide-react';
import type {
  AiExecutionMode,
  LearningRoadmap,
  StudentProfile,
} from '../types';
import { getFallbackRoadmap, INITIAL_LEARNING_ROADMAP } from '../data/demoData';
import {
  calculateLearningProgress,
  findNextIncompleteRoadmapTask,
} from '../utils/analytics';
import { postJson } from '../utils/api';
import { ErrorBanner, ModuleSkeleton, SectionHeader } from './ModulePrimitives';

interface LearningPathGeneratorProps {
  activeStudent: StudentProfile;
  roadmap: LearningRoadmap;
  onUpdateRoadmap: (roadmap: LearningRoadmap) => void;
  importedGaps: { role: string; gaps: string[] } | null;
  onOpenPassport?: () => void;
  onAiModeChange: (mode: AiExecutionMode) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export function LearningPathGenerator({
  activeStudent,
  roadmap,
  onUpdateRoadmap,
  importedGaps,
  onOpenPassport,
  onAiModeChange,
  onNotify,
}: LearningPathGeneratorProps) {
  const [targetRole, setTargetRole] = useState(
    importedGaps?.role || roadmap.targetRole || activeStudent.targetRole
  );
  const [skillGapsText, setSkillGapsText] = useState(
    importedGaps?.gaps.length
      ? importedGaps.gaps.join(', ')
      : roadmap.focusSkills.join(', ')
  );
  const [hoursPerWeek, setHoursPerWeek] = useState(12);
  const [durationWeeks, setDurationWeeks] = useState<4 | 8 | 12>(
    roadmap.durationWeeks || 8
  );
  const [focusMode, setFocusMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  useEffect(() => {
    if (importedGaps && importedGaps.gaps.length > 0) {
      setTargetRole(importedGaps.role);
      setSkillGapsText(importedGaps.gaps.join(', '));
    }
  }, [importedGaps]);

  const progress = calculateLearningProgress(roadmap);

  const handleLoadDemo = () => {
    setTargetRole(INITIAL_LEARNING_ROADMAP.targetRole);
    setSkillGapsText(INITIAL_LEARNING_ROADMAP.focusSkills.join(', '));
    setDurationWeeks(8);
    onUpdateRoadmap(INITIAL_LEARNING_ROADMAP);
    setFallbackNotice(null);
    onNotify('Loaded demo learning roadmap', 'info');
  };

  const handleImportGaps = () => {
    if (importedGaps && importedGaps.gaps.length > 0) {
      setTargetRole(importedGaps.role);
      setSkillGapsText(importedGaps.gaps.join(', '));
      onNotify('Imported gaps from Resume / Career Engine', 'info');
      return;
    }
    const profileGaps = activeStudent.skillMetrics
      .filter((s) => s.target - s.current >= 10)
      .map((s) => s.skill);
    setTargetRole(activeStudent.targetRole);
    setSkillGapsText(
      profileGaps.length > 0
        ? profileGaps.join(', ')
        : 'System Design, Cloud Deployment, Automated Testing'
    );
    onNotify(`Imported ${activeStudent.name}'s top skill gaps`, 'info');
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) {
      setFallbackNotice('Please enter a target role.');
      return;
    }
    const gaps = skillGapsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setLoading(true);
    setFallbackNotice(null);
    try {
      const data = await postJson<LearningRoadmap>('/api/learning/roadmap', {
        targetRole,
        skillGaps: gaps,
        currentLevel: `${activeStudent.year} in ${activeStudent.major}`,
        hoursPerWeek,
        durationWeeks,
      });
      onUpdateRoadmap(data);
      onAiModeChange('live');
      onNotify(`Generated ${durationWeeks}-week roadmap for ${targetRole}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini API unavailable.';
      const fallback = getFallbackRoadmap(targetRole, gaps, durationWeeks);
      onUpdateRoadmap(fallback);
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Generated deterministic Demo Fallback roadmap.`);
      onNotify('Roadmap generated in Demo Fallback Mode', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const toggleTopic = (weekNum: number, topicId: string) => {
    const updatedWeeks = roadmap.weeks.map((week) => {
      if (week.weekNumber !== weekNum) return week;
      const nextTopics = week.coreTopics.map((topic) =>
        topic.id === topicId ? { ...topic, completed: !topic.completed } : topic
      );
      const allDone = nextTopics.every((t) => t.completed);
      return {
        ...week,
        weekCompleted: allDone,
        coreTopics: nextTopics,
      };
    });
    onUpdateRoadmap({ ...roadmap, weeks: updatedWeeks });
    onNotify('Progress Saved');
  };

  const toggleWeek = (weekNum: number) => {
    const updatedWeeks = roadmap.weeks.map((week) => {
      if (week.weekNumber !== weekNum) return week;
      const nextCompleted = !week.weekCompleted;
      return {
        ...week,
        weekCompleted: nextCompleted,
        coreTopics: week.coreTopics.map((t) => ({
          ...t,
          completed: nextCompleted,
        })),
      };
    });
    onUpdateRoadmap({ ...roadmap, weeks: updatedWeeks });
    onNotify('Progress Saved');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="06 — Curriculum & Focus"
        title="Personalized Learning Path Generator"
        subtitle="Turn skill gaps into an interactive 4, 8, or 12-week curriculum with mini-projects, curated resources, and low-cognitive-load Focus Mode."
        action={
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setFocusMode((prev) => {
                  const next = !prev;
                  onNotify(
                    next
                      ? 'Low-Cognitive-Load Focus Mode ON'
                      : 'Full Curriculum Grid Restored',
                    'info'
                  );
                  return next;
                });
              }}
              aria-pressed={focusMode}
              data-testid="roadmap-focus-toggle"
              className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                focusMode
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                  : 'folio-btn-secondary'
              }`}
            >
              <Focus className="h-3.5 w-3.5" aria-hidden="true" />
              {focusMode ? 'Focus Mode: ON' : 'Focus Mode'}
            </button>
            <button
              type="button"
              onClick={handleLoadDemo}
              className="folio-btn-secondary px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load Demo Data
            </button>
          </div>
        }
      />

      {fallbackNotice && (
        <ErrorBanner
          message={fallbackNotice}
          onDismiss={() => setFallbackNotice(null)}
        />
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-4 folio-card p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[var(--ink)] pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Curriculum Config
              </h2>
            </div>
            <button
              type="button"
              onClick={handleImportGaps}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--violet-ink)] hover:underline whitespace-nowrap"
            >
              <Import className="h-3.5 w-3.5" aria-hidden="true" />
              Import Gaps
            </button>
          </div>

          <div>
            <label
              htmlFor="lp-role"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Target Role
            </label>
            <input
              id="lp-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="lp-gaps"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Current Skill Gaps (comma separated)
            </label>
            <textarea
              id="lp-gaps"
              rows={3}
              value={skillGapsText}
              onChange={(e) => setSkillGapsText(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--ink-2)] mb-1.5">
              Roadmap Duration
            </span>
            <div
              className="folio-seg-group w-full grid grid-cols-3"
              role="group"
              aria-label="Roadmap duration"
            >
              {([4, 8, 12] as const).map((weeks) => (
                <button
                  key={weeks}
                  type="button"
                  onClick={() => setDurationWeeks(weeks)}
                  aria-pressed={durationWeeks === weeks}
                  className="folio-seg-btn justify-center"
                >
                  {weeks} Weeks
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="lp-hours" className="font-medium text-[var(--ink-2)]">
                Weekly Available Hours
              </label>
              <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                {hoursPerWeek} hrs/week
              </span>
            </div>
            <input
              id="lp-hours"
              type="range"
              min={4}
              max={30}
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: 'var(--violet)' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="folio-btn-primary w-full px-4 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {loading
              ? `Generating ${durationWeeks}-Week Curriculum...`
              : `Generate ${durationWeeks}-Week Roadmap`}
          </button>
        </form>

        <div className="xl:col-span-8 space-y-4">
          {loading ? (
            <ModuleSkeleton rows={4} />
          ) : (
            <>
              <div className="folio-card p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--ink)]">
                      {roadmap.targetRole} ({roadmap.weeks.length}-Week Plan)
                    </h2>
                    <p className="text-xs text-[var(--ink-2)] mt-0.5">
                      {roadmap.overview}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span
                      data-testid="roadmap-progress-pct"
                      className="text-2xl font-semibold font-mono tabular-nums text-[var(--violet-ink)]"
                    >
                      {progress.percentage}%
                    </span>
                    <div className="text-xs text-[var(--ink-3)] font-mono tabular-nums">
                      {progress.completedTasks}/{progress.totalTasks} topics done
                    </div>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-[var(--neutral-data)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--violet)] transition-all duration-300"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>

              {focusMode ? (
                (() => {
                  const nextTask = findNextIncompleteRoadmapTask(roadmap);
                  return (
                    <section
                      aria-label="Distraction-free next step"
                      data-testid="roadmap-focus-card"
                      className="border-2 border-[var(--ink)] bg-[var(--paper-raised)] p-8 text-center space-y-5"
                    >
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 border border-[var(--ink)] bg-[var(--paper)] text-[var(--violet-ink)] font-mono text-xs font-semibold uppercase tracking-wider">
                        <Focus className="h-3.5 w-3.5" aria-hidden="true" />
                        Distraction-Free Next Step
                      </span>
                      {nextTask ? (
                        <>
                          <div>
                            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--violet-ink)]">
                              Week {nextTask.weekNumber} · {nextTask.milestoneTitle}
                            </p>
                            <h3 className="text-lg sm:text-xl font-semibold text-[var(--ink)] mt-2 leading-snug">
                              {nextTask.label}
                            </h3>
                          </div>
                          <div className="flex flex-wrap justify-center gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                toggleTopic(nextTask.weekNumber, nextTask.topicId)
                              }
                              data-testid="focus-complete-next-btn"
                              className="folio-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                            >
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              Mark Complete &amp; Load Next Step
                            </button>
                            <button
                              type="button"
                              onClick={() => setFocusMode(false)}
                              className="folio-btn-secondary px-4 py-2.5 text-xs font-medium"
                            >
                              Exit Focus Mode
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-3">
                          <h3 className="text-xl font-semibold text-[var(--violet-ink)]">
                            100% Roadmap Complete!
                          </h3>
                          <p className="text-xs text-[var(--ink-2)]">
                            Every milestone topic in this roadmap has been completed.
                          </p>
                          {onOpenPassport && (
                            <button
                              type="button"
                              onClick={onOpenPassport}
                              className="folio-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                            >
                              <QrCode className="h-4 w-4" aria-hidden="true" />
                              Open Verified Skill Passport
                            </button>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })()
              ) : (
                <div className="space-y-4">
                  {roadmap.weeks.map((week) => (
                    <article
                      key={week.weekNumber}
                      className="folio-card p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleWeek(week.weekNumber)}
                          aria-pressed={week.weekCompleted}
                          className="flex items-center gap-2.5 text-left"
                        >
                          {week.weekCompleted ? (
                            <CheckSquare
                              className="h-4 w-4 text-[var(--violet-ink)] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="h-4 w-4 text-[var(--ink-3)] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="font-mono text-xs font-semibold text-[var(--violet-ink)]">
                            Week {week.weekNumber}
                          </span>
                          <span className="text-[var(--rule)]" aria-hidden="true">
                            ·
                          </span>
                          <h3 className="text-sm font-semibold text-[var(--ink)]">
                            {week.milestoneTitle}
                          </h3>
                        </button>

                        <span className="text-xs text-[var(--ink-3)]">
                          {week.recommendedResources
                            .map((r) => `${r.type}: ${r.title}`)
                            .join(' · ')}
                        </span>
                      </div>

                      <div className="bg-[var(--paper)] border border-[var(--rule)] px-3.5 py-2.5 text-xs text-[var(--ink-2)]">
                        <span className="font-semibold text-[var(--ink)]">
                          Mini-Project — {week.handsOnMiniProject.title}:{' '}
                        </span>
                        {week.handsOnMiniProject.deliverable}
                      </div>

                      <ul className="space-y-1.5 pt-1">
                        {week.coreTopics.map((topic) => (
                          <li key={topic.id}>
                            <button
                              type="button"
                              onClick={() =>
                                toggleTopic(week.weekNumber, topic.id)
                              }
                              aria-pressed={topic.completed}
                              className="w-full text-left flex items-start gap-2.5 px-2 py-1.5 hover:bg-[var(--paper)] transition-colors"
                            >
                              {topic.completed ? (
                                <CheckSquare
                                  className="h-4 w-4 text-[var(--violet-ink)] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Square
                                  className="h-4 w-4 text-[var(--ink-3)] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={`text-sm ${
                                  topic.completed
                                    ? 'line-through text-[var(--ink-3)]'
                                    : 'text-[var(--ink)]'
                                }`}
                              >
                                {topic.label}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
