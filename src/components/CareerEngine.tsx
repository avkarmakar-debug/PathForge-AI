import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckSquare,
  Compass,
  Layers,
  Plus,
  Square,
} from 'lucide-react';
import type {
  AiExecutionMode,
  CareerRecommendationResult,
  StudentProfile,
} from '../types';
import { getFallbackCareerResult } from '../data/demoData';
import { computeSimulatedSalaryLift } from '../utils/analytics';
import { postJson } from '../utils/api';
import type { ChartPalette } from '../utils/themes';
import { ErrorBanner, ModuleSkeleton, SectionHeader } from './ModulePrimitives';

interface CareerEngineProps {
  activeStudent: StudentProfile;
  savedResult: CareerRecommendationResult | null;
  onSaveResult: (result: CareerRecommendationResult) => void;
  onBuildLearningPath: (role: string, gaps: string[]) => void;
  onAiModeChange: (mode: AiExecutionMode) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
  chartPalette: ChartPalette;
}

export function CareerEngine({
  activeStudent,
  savedResult,
  onSaveResult,
  onBuildLearningPath,
  onAiModeChange,
  onNotify,
  chartPalette,
}: CareerEngineProps) {
  const [major, setMajor] = useState(activeStudent.major);
  const [skillsText, setSkillsText] = useState(activeStudent.skills.join(', '));
  const [interests, setInterests] = useState(
    `Applied engineering systems and high-impact ${activeStudent.targetRole} projects`
  );
  const [workStyle, setWorkStyle] = useState<
    'Remote' | 'Hybrid' | 'High-Growth Startup' | 'Enterprise R&D'
  >('Hybrid');
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [simulatedMasteredSkills, setSimulatedMasteredSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  const result = savedResult || getFallbackCareerResult(activeStudent);

  const uniqueGapSkills = useMemo(() => {
    const set = new Set<string>();
    result.recommendations.forEach((c) =>
      c.missingSkills.forEach((g) => set.add(g))
    );
    return Array.from(set).slice(0, 6);
  }, [result.recommendations]);

  const simulatedSalaryLift = useMemo(
    () => computeSimulatedSalaryLift(simulatedMasteredSkills),
    [simulatedMasteredSkills]
  );

  useEffect(() => {
    setMajor(activeStudent.major);
    setSkillsText(activeStudent.skills.join(', '));
    setInterests(
      `Applied problem solving and ${activeStudent.targetRole} architecture`
    );
    setSimulatedMasteredSkills([]);
    setFallbackNotice(null);
    const currentResult = savedResult || getFallbackCareerResult(activeStudent);
    setSelectedForCompare(
      currentResult.recommendations.slice(0, 2).map((r) => r.title)
    );
  }, [activeStudent, savedResult]);

  const handleAutoFill = () => {
    setMajor(activeStudent.major);
    setSkillsText(activeStudent.skills.join(', '));
    setInterests(`Building production systems aligned with ${activeStudent.targetRole}`);
    setWorkStyle('Hybrid');
    onNotify(`Auto-filled ${activeStudent.name}'s profile`, 'info');
  };

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!major.trim() || !skillsText.trim()) {
      setFallbackNotice('Please enter your academic major and core skills.');
      return;
    }
    setLoading(true);
    setFallbackNotice(null);
    try {
      const data = await postJson<CareerRecommendationResult>(
        '/api/career/recommend',
        {
          major,
          skills: skillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          interests,
          workStyle,
          gpa: activeStudent.gpa,
        }
      );
      onSaveResult(data);
      setSelectedForCompare(data.recommendations.slice(0, 2).map((r) => r.title));
      onAiModeChange('live');
      onNotify('Live Gemini career recommendations ready');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini API unavailable.';
      const fallback = getFallbackCareerResult(activeStudent);
      onSaveResult(fallback);
      setSelectedForCompare(fallback.recommendations.slice(0, 2).map((r) => r.title));
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Showing deterministic Demo Fallback careers.`);
      onNotify('Career paths loaded in Demo Fallback Mode', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const toggleCompare = (title: string) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(title)) {
        return prev.filter((item) => item !== title);
      }
      if (prev.length >= 3) {
        onNotify('Select up to 3 careers for side-by-side comparison', 'info');
        return prev;
      }
      return [...prev, title];
    });
  };

  const comparedCareers = result.recommendations.filter((c) =>
    selectedForCompare.includes(c.title)
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="05 — Trajectory & Compensation"
        title="Career Recommendation Engine"
        subtitle="Discover top-4 career roles ranked by skill alignment, simulate salary lift from mastering gap skills, and compare roles side-by-side."
        action={
          <button
            type="button"
            onClick={handleAutoFill}
            className="folio-btn-secondary px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
          >
            Auto-Fill from Profile
          </button>
        }
      />

      {fallbackNotice && (
        <ErrorBanner
          message={fallbackNotice}
          onDismiss={() => setFallbackNotice(null)}
        />
      )}

      {/* Interactive Skill-to-Career Unlock Graph */}
      <section
        aria-label="Interactive skill-to-career unlock simulator"
        className="folio-card p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink)] pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--violet-ink)]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive Skill-to-Career Unlock Simulator
            </div>
            <h2 className="text-sm font-semibold text-[var(--ink)] mt-0.5">
              Click Missing Skills to Simulate Salary Lift &amp; Role Unlocks
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3 py-1.5 bg-[var(--paper)] border border-[var(--ink)] text-right">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-3)]">
                Projected Salary Lift
              </div>
              <div
                data-testid="career-salary-lift"
                className="text-sm font-semibold font-mono tabular-nums text-[var(--violet-ink)]"
              >
                +${simulatedSalaryLift.toLocaleString()} / yr
              </div>
            </div>
            {simulatedMasteredSkills.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onBuildLearningPath(
                    result.recommendations[0]?.title || activeStudent.targetRole,
                    simulatedMasteredSkills
                  )
                }
                className="folio-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
              >
                Commit to Roadmap
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-[var(--paper)] p-4 border border-[var(--rule)]">
          {/* Left Column: Clickable Missing Skill Toggles */}
          <div className="lg:col-span-5 space-y-2">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-3)]">
              1. Toggle Missing Skills to Master
            </div>
            <div className="flex flex-wrap gap-2">
              {uniqueGapSkills.map((skill) => {
                const active = simulatedMasteredSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setSimulatedMasteredSkills((prev) =>
                        prev.includes(skill)
                          ? prev.filter((s) => s !== skill)
                          : [...prev, skill]
                      )
                    }
                    className={`px-3 py-1.5 text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                        : 'bg-[var(--paper-raised)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--ink)]'
                    }`}
                  >
                    {active ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Plus className="h-3.5 w-3.5 text-[var(--ink-3)]" aria-hidden="true" />
                    )}
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center SVG Flow Connectors */}
          <div className="hidden lg:flex lg:col-span-2 justify-center">
            <svg viewBox="0 0 120 140" className="w-full h-32" aria-hidden="true">
              {[20, 52, 86, 120].map((y, idx) => {
                const unlocked =
                  result.recommendations[idx]?.missingSkills.some((g) =>
                    simulatedMasteredSkills.includes(g)
                  ) || false;
                return (
                  <path
                    key={idx}
                    d={`M 0 70 C 45 70, 65 ${y}, 120 ${y}`}
                    fill="none"
                    stroke={unlocked ? chartPalette.violet : chartPalette.rule}
                    strokeWidth={unlocked ? 3 : 1.5}
                    strokeDasharray={unlocked ? '0' : '4 4'}
                  />
                );
              })}
            </svg>
          </div>

          {/* Right Column: Dynamic Career Role Nodes */}
          <div className="lg:col-span-5 space-y-2">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-3)]">
              2. Unlocked Career Trajectories
            </div>
            <div className="space-y-1.5">
              {result.recommendations.map((c) => {
                const hits = c.missingSkills.filter((g) =>
                  simulatedMasteredSkills.includes(g)
                ).length;
                const boostedMatch = Math.min(99, c.matchScore + hits * 4);
                return (
                  <div
                    key={c.title}
                    className={`px-3 py-2 border text-xs flex items-center justify-between transition-colors ${
                      hits > 0
                        ? 'bg-[var(--paper-raised)] border-[var(--ink)] text-[var(--ink)]'
                        : 'bg-[var(--paper-raised)] border-[var(--rule)] text-[var(--ink-2)]'
                    }`}
                  >
                    <span className="font-semibold truncate pr-2">{c.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {hits > 0 && (
                        <span className="font-mono font-semibold text-[var(--violet-ink)] text-[11px]">
                          +{hits * 4}%
                        </span>
                      )}
                      <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                        {boostedMatch}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleRecommend}
          className="xl:col-span-4 folio-card p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[var(--ink)] pb-3">
            <Compass className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Career Discovery Inputs
            </h2>
          </div>

          <div>
            <label
              htmlFor="career-major"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Major / Academic Track
            </label>
            <input
              id="career-major"
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="career-skills"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Current Skills (comma separated)
            </label>
            <textarea
              id="career-skills"
              rows={3}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="career-interests"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Core Interests
            </label>
            <textarea
              id="career-interests"
              rows={2}
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="career-workstyle"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Preferred Work Style
            </label>
            <select
              id="career-workstyle"
              value={workStyle}
              onChange={(e) =>
                setWorkStyle(
                  e.target.value as
                    | 'Remote'
                    | 'Hybrid'
                    | 'High-Growth Startup'
                    | 'Enterprise R&D'
                )
              }
              className="folio-input w-full px-3 py-2 text-sm"
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="High-Growth Startup">High-Growth Startup</option>
              <option value="Enterprise R&D">Enterprise R&amp;D</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="folio-btn-primary w-full px-4 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {loading ? 'Mapping Top 4 Careers...' : 'Recommend Top 4 Careers'}
          </button>
        </form>

        <div className="xl:col-span-8 space-y-5">
          {loading ? (
            <ModuleSkeleton rows={4} />
          ) : (
            <>
              <div className="folio-card p-5">
                <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                  {result.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.recommendations.map((career) => {
                  const isCompared = selectedForCompare.includes(career.title);
                  return (
                    <article
                      key={career.title}
                      className={`bg-[var(--paper-raised)] border p-5 flex flex-col justify-between gap-4 transition-colors ${
                        isCompared
                          ? 'border-[var(--ink)]'
                          : 'border-[var(--rule)]'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => toggleCompare(career.title)}
                            aria-pressed={isCompared}
                            className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-2)] hover:text-[var(--ink)]"
                          >
                            {isCompared ? (
                              <CheckSquare
                                className="h-3.5 w-3.5 text-[var(--violet-ink)]"
                                aria-hidden="true"
                              />
                            ) : (
                              <Square
                                className="h-3.5 w-3.5 text-[var(--ink-3)]"
                                aria-hidden="true"
                              />
                            )}
                            Compare
                          </button>
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-semibold ${
                                career.demandLevel === 'Surging'
                                  ? 'text-[var(--violet-ink)]'
                                  : career.demandLevel === 'High'
                                    ? 'text-[var(--ink)]'
                                    : 'text-[var(--ink-2)]'
                              }`}
                            >
                              {career.demandLevel} Demand
                            </span>
                            <span className="text-[var(--rule)]" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-[var(--violet-ink)]">
                              {career.matchScore}% Match
                            </span>
                          </div>
                        </div>

                        <h3 className="text-base font-semibold text-[var(--ink)]">
                          {career.title}
                        </h3>
                        <p className="text-xs font-mono tabular-nums text-[var(--ink-2)]">
                          {career.salaryRange} · Ready in {career.timeToReadiness}
                        </p>
                        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                          {career.dayInTheLife}
                        </p>

                        <div className="pt-2 space-y-1 text-xs">
                          <div>
                            <span className="font-medium text-[var(--ink)]">
                              Matched:{' '}
                            </span>
                            <span className="text-[var(--violet-ink)]">
                              {career.matchedSkills.join(' · ')}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-[var(--ink)]">
                              Skill Gaps:{' '}
                            </span>
                            <span className="text-[var(--vermilion-ink)]">
                              {career.missingSkills.join(' · ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onBuildLearningPath(
                              career.title,
                              career.missingSkills
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--violet-ink)] hover:underline whitespace-nowrap shrink-0"
                        >
                          Build Learning Roadmap for This Role
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Side-by-Side Comparison Matrix */}
              {comparedCareers.length >= 2 && (
                <section
                  aria-label="Side-by-side career comparison matrix"
                  className="folio-card overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-[var(--rule)] flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[var(--ink)]">
                      Side-by-Side Comparison Matrix ({comparedCareers.length}{' '}
                      Selected)
                    </h2>
                    <span className="text-xs text-[var(--ink-3)]">
                      Check 2–3 cards above to compare
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="folio-table text-xs">
                      <thead>
                        <tr>
                          <th>Role</th>
                          <th>Salary Range</th>
                          <th>Demand</th>
                          <th>Time to Readiness</th>
                          <th>Missing Skills</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparedCareers.map((c) => (
                          <tr key={c.title}>
                            <td className="font-semibold text-[var(--ink)]">
                              {c.title}
                            </td>
                            <td className="font-mono tabular-nums text-[var(--ink-2)] whitespace-nowrap">
                              {c.salaryRange}
                            </td>
                            <td className="font-medium text-[var(--violet-ink)] whitespace-nowrap">
                              {c.demandLevel}
                            </td>
                            <td className="font-mono tabular-nums text-[var(--ink-2)] whitespace-nowrap">
                              {c.timeToReadiness}
                            </td>
                            <td className="text-[var(--ink-2)]">
                              {c.missingSkills.join(', ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
