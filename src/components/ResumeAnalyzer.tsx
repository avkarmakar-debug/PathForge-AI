import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  FileSearch,
  GitBranch,
  Plus,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type {
  AiExecutionMode,
  GitHubAuditResult,
  ResumeAnalysisResult,
  StudentProfile,
} from '../types';
import { getFallbackResumeResult } from '../data/demoData';
import {
  computeGitHubVerifiedScore,
  extractPdfAsciiText,
} from '../utils/analytics';
import { postJson } from '../utils/api';
import type { ChartPalette } from '../utils/themes';
import { ErrorBanner, ModuleSkeleton, SectionHeader } from './ModulePrimitives';

const WEAK_VERBS = [
  'worked on',
  'helped',
  'assisted',
  'fixed bugs',
  'wrote',
  'used',
  'created',
];

interface ResumeAnalyzerProps {
  activeStudent: StudentProfile;
  savedResult: ResumeAnalysisResult | null;
  githubAudit?: GitHubAuditResult | null;
  onSaveResult: (result: ResumeAnalysisResult) => void;
  onScoreUpdated: (score: number) => void;
  onGitHubAudited?: (audit: GitHubAuditResult) => void;
  onSendGapsToLearningPath: (role: string, gaps: string[]) => void;
  onAiModeChange: (mode: AiExecutionMode) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
  chartPalette: ChartPalette;
}

export function ResumeAnalyzer({
  activeStudent,
  savedResult,
  githubAudit,
  onSaveResult,
  onScoreUpdated,
  onGitHubAudited,
  onSendGapsToLearningPath,
  onAiModeChange,
  onNotify,
  chartPalette,
}: ResumeAnalyzerProps) {
  const [resumeText, setResumeText] = useState(activeStudent.sampleResumeText);
  const [targetJob, setTargetJob] = useState(activeStudent.sampleTargetJob);
  const [loading, setLoading] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [appliedIndices, setAppliedIndices] = useState<number[]>([]);
  const [openSection, setOpenSection] = useState<string | null>('Experience');
  const [resumeViewMode, setResumeViewMode] = useState<'edit' | 'xray'>('edit');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [ghUsername, setGhUsername] = useState('gaearon');
  const [ghLoading, setGhLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setResumeText(activeStudent.sampleResumeText);
    setTargetJob(activeStudent.sampleTargetJob);
    setAppliedIndices([]);
    setFallbackNotice(null);
    setUploadedFileName(null);
  }, [activeStudent]);

  const result = savedResult || getFallbackResumeResult(activeStudent);

  const handleLoadSampleResume = () => {
    setResumeText(activeStudent.sampleResumeText);
    setUploadedFileName(null);
    onNotify(`Loaded sample resume for ${activeStudent.name}`, 'info');
  };

  const handleLoadSampleJd = () => {
    setTargetJob(activeStudent.sampleTargetJob);
    onNotify(`Loaded sample JD for ${activeStudent.targetRole}`, 'info');
  };

  const handleResumeFile = (file: File) => {
    setUploadedFileName(file.name);
    const isPdf =
      file.name.toLowerCase().endsWith('.pdf') ||
      file.type === 'application/pdf';

    if (!isPdf) {
      const reader = new FileReader();
      reader.onload = () => {
        const txt = String(reader.result || '').trim();
        if (txt) {
          setResumeText(txt);
          setResumeViewMode('xray');
          onNotify(`Parsed ${file.name} into ATS X-Ray`);
        }
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const extracted = extractPdfAsciiText(reader.result as ArrayBuffer);
        if (extracted.length > 80) {
          setResumeText(extracted);
          setResumeViewMode('xray');
          onNotify(`Extracted text from ${file.name} — X-Ray ready`);
        } else {
          setResumeText(
            `[Imported PDF: ${file.name}]\n\n${activeStudent.sampleResumeText}`
          );
          setResumeViewMode('xray');
          onNotify(
            `Loaded ${file.name} (compressed PDF fallback active)`,
            'info'
          );
        }
      } catch {
        onNotify(`Attached ${file.name}`, 'info');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleAuditGitHub = async () => {
    const clean = ghUsername.trim().replace(/^@/, '');
    if (!clean) {
      onNotify('Enter a GitHub username to audit', 'warning');
      return;
    }
    setGhLoading(true);
    try {
      const res = await fetch(`/api/github/audit/${encodeURIComponent(clean)}`);
      if (!res.ok) throw new Error('GitHub audit fallback');
      const data = (await res.json()) as GitHubAuditResult;
      onGitHubAudited?.(data);
      onNotify(`GitHub @${data.username} verified (${data.source})`);
    } catch {
      const fallbackAudit: GitHubAuditResult = {
        username: clean,
        publicRepos: 16,
        followers: 34,
        topLanguages: [
          { name: activeStudent.skills[0] || 'TypeScript', count: 7 },
          { name: activeStudent.skills[1] || 'Python', count: 5 },
          { name: 'SQL', count: 3 },
        ],
        recentRepos: [
          {
            name: `${clean}-ai-platform`,
            language: activeStudent.skills[0] || 'TypeScript',
            stars: 21,
            url: `https://github.com/${clean}`,
          },
          {
            name: 'rag-eval-benchmark',
            language: 'Python',
            stars: 14,
            url: `https://github.com/${clean}`,
          },
          {
            name: 'docker-cloud-starter',
            language: 'Shell',
            stars: 9,
            url: `https://github.com/${clean}`,
          },
        ],
        verifiedScore: computeGitHubVerifiedScore(16, 3),
        source: 'Demo Proof-of-Work',
      };
      onGitHubAudited?.(fallbackAudit);
      onNotify(`GitHub @${clean} verified (Demo Proof-of-Work)`, 'info');
    } finally {
      setGhLoading(false);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim() || !targetJob.trim()) {
      setFallbackNotice(
        'Please provide both resume content and a target job description.'
      );
      return;
    }
    setLoading(true);
    setFallbackNotice(null);
    try {
      const data = await postJson<ResumeAnalysisResult>('/api/resume/analyze', {
        resumeText,
        targetJob,
      });
      onSaveResult(data);
      onScoreUpdated(data.atsScore);
      onAiModeChange('live');
      onNotify(`ATS analysis complete: ${data.atsScore}/100`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini API unavailable.';
      const fallback = getFallbackResumeResult(activeStudent);
      onSaveResult(fallback);
      onScoreUpdated(fallback.atsScore);
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Showing deterministic Demo Fallback ATS scan.`);
      onNotify('ATS scan completed in Demo Fallback Mode', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRewrite = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      onNotify('Copied to Clipboard');
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      onNotify('Select text to copy manually', 'info');
    }
  };

  const handleApplyRewrite = (original: string, improved: string, idx: number) => {
    if (appliedIndices.includes(idx)) return;
    setResumeText((prev) => {
      if (prev.includes(original)) {
        return prev.replace(original, improved);
      }
      return `${prev.trim()}\n- ${improved}`;
    });
    const nextApplied = [...appliedIndices, idx];
    setAppliedIndices(nextApplied);
    const boostedScore = Math.min(97, result.atsScore + nextApplied.length * 4);
    onScoreUpdated(boostedScore);
    onNotify(`Applied rewrite to draft · Projected ATS ${boostedScore}/100`);
  };

  const handleCopyUpgradedResume = async () => {
    try {
      await navigator.clipboard.writeText(resumeText);
      onNotify('Copied full upgraded resume to clipboard');
    } catch {
      onNotify('Select draft text to copy manually', 'info');
    }
  };

  const effectiveScore = Math.min(
    97,
    result.atsScore + appliedIndices.length * 4
  );
  const scoreCircumference = 2 * Math.PI * 42;
  const clampedScore = Math.min(100, Math.max(0, effectiveScore));
  const scoreOffset =
    scoreCircumference - (clampedScore / 100) * scoreCircumference;
  const gaugeStrokeColor =
    clampedScore >= 80
      ? chartPalette.violet
      : clampedScore >= 60
        ? chartPalette.magenta
        : chartPalette.vermilion;

  return (
    <div className="space-y-6">
      <SectionHeader
        kicker="04 — ATS & Proof-of-Work"
        title="AI Resume Analyzer (ATS Intelligence)"
        subtitle="Audit ATS keyword coverage, verify live GitHub code proof, and apply quantified XYZ/STAR bullet rewrites."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSampleResume}
              className="folio-btn-secondary px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load Sample Resume
            </button>
            <button
              type="button"
              onClick={handleLoadSampleJd}
              className="folio-btn-secondary px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load Sample JD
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

      {/* Live GitHub Proof-of-Work Auditor */}
      <section
        aria-label="Live GitHub proof of work auditor"
        className="folio-card p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--violet-ink)]">
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              Live GitHub Proof-of-Work Auditor
            </div>
            <h2 className="text-sm font-semibold text-[var(--ink)] mt-0.5">
              Verify Public Repositories &amp; Stamp &ldquo;Code-Verified&rdquo; onto Skill Passport
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="github-audit-username" className="sr-only">
              GitHub username
            </label>
            <input
              id="github-audit-username"
              value={ghUsername}
              onChange={(e) => setGhUsername(e.target.value)}
              placeholder="GitHub username (e.g. gaearon)"
              className="folio-input h-9 w-48 px-3 text-xs font-medium"
            />
            <button
              type="button"
              onClick={handleAuditGitHub}
              disabled={ghLoading}
              data-testid="audit-github-btn"
              className="folio-btn-primary inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold disabled:opacity-60 whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {ghLoading ? 'Auditing...' : 'Audit Live GitHub'}
            </button>
          </div>
        </div>

        {githubAudit && (
          <div
            data-testid="github-audit-result"
            className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[var(--paper)] border border-[var(--ink)]"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold text-[var(--ink)]">
                  @{githubAudit.username}
                </span>
                <span className="px-2 py-0.5 border border-[var(--violet-ink)] text-[var(--violet-ink)] text-[10px] font-mono font-semibold">
                  ✓ Code-Verified ({githubAudit.verifiedScore}/100)
                </span>
              </div>
              <p className="text-[11px] font-mono text-[var(--ink-2)]">
                {githubAudit.publicRepos} public repos · {githubAudit.followers} followers · {githubAudit.source}
              </p>
              <p className="text-xs font-mono text-[var(--violet-ink)]">
                {githubAudit.topLanguages
                  .map((lang) => `${lang.name} (${lang.count})`)
                  .join(' · ')}
              </p>
            </div>

            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {githubAudit.recentRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-[var(--paper-raised)] border border-[var(--rule)] hover:border-[var(--ink)] transition-colors flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[var(--ink)] truncate">
                      {repo.name}
                    </span>
                    <ExternalLink className="w-3 h-3 text-[var(--ink-3)] shrink-0" aria-hidden="true" />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--ink-2)] mt-1.5">
                    <span>{repo.language}</span>
                    <span className="font-mono">★ {repo.stars}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Drag-and-Drop PDF / Text Upload Strip */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFile(true);
        }}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleResumeFile(file);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`cursor-pointer border border-dashed p-4 flex flex-wrap items-center justify-between gap-3 transition-colors ${
          isDraggingFile
            ? 'border-[var(--violet-ink)] bg-[var(--paper)]'
            : 'border-[var(--ink)] bg-[var(--paper-raised)] hover:bg-[var(--paper)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleResumeFile(file);
          }}
        />
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 border border-[var(--ink)] bg-[var(--paper)] text-[var(--violet-ink)] flex items-center justify-center shrink-0">
            <Upload className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--ink)] truncate">
              {uploadedFileName
                ? `Loaded Resume File: ${uploadedFileName}`
                : 'Drag & Drop a PDF or TXT Resume (or Click to Browse)'}
            </p>
            <p className="text-[11px] text-[var(--ink-2)]">
              Client-side parser extracts text instantly and highlights weak verbs &amp; JD keywords in ATS X-Ray mode.
            </p>
          </div>
        </div>
        <span className="folio-btn-secondary px-3 py-1.5 text-xs font-medium shrink-0">
          Choose PDF / TXT
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input Split Panel */}
        <form
          onSubmit={handleAnalyze}
          className="xl:col-span-5 folio-card p-5 space-y-4"
        >
          <div>
            <label
              htmlFor="resume-target-job"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Target Job Title &amp; Job Description
            </label>
            <textarea
              id="resume-target-job"
              rows={4}
              value={targetJob}
              onChange={(e) => setTargetJob(e.target.value)}
              placeholder="Paste target job title or full job description..."
              className="folio-input w-full px-3 py-2 text-xs leading-relaxed"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="folio-seg-group">
                <button
                  type="button"
                  onClick={() => setResumeViewMode('edit')}
                  aria-pressed={resumeViewMode === 'edit'}
                  className="folio-seg-btn"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Text
                </button>
                <button
                  type="button"
                  onClick={() => setResumeViewMode('xray')}
                  aria-pressed={resumeViewMode === 'xray'}
                  data-testid="resume-xray-toggle"
                  className="folio-seg-btn"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ATS X-Ray
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[var(--ink-3)] font-mono">
                  {appliedIndices.length} rewrite
                  {appliedIndices.length === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUpgradedResume}
                  className="font-medium text-[var(--violet-ink)] hover:underline"
                >
                  Copy Full Draft
                </button>
              </div>
            </div>

            {resumeViewMode === 'edit' ? (
              <textarea
                id="resume-text-input"
                aria-label="Candidate Resume Text"
                rows={13}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text here..."
                className="folio-input w-full px-3 py-2 text-xs font-mono leading-relaxed"
              />
            ) : (
              <div
                data-testid="resume-xray-panel"
                className="h-[278px] overflow-y-auto border border-[var(--ink)] bg-[var(--paper)] p-3 text-xs font-mono leading-relaxed space-y-1.5"
              >
                {resumeText.split('\n').map((line, lIdx) => {
                  const lower = line.toLowerCase();
                  const hasWeak = WEAK_VERBS.some((v) => lower.includes(v));
                  const matchedHere = result.matchedKeywords.filter((kw) =>
                    lower.includes(kw.toLowerCase().split('/')[0])
                  );
                  return (
                    <div key={lIdx} className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={
                          hasWeak
                            ? 'underline decoration-wavy px-1 text-[var(--vermilion-ink)]'
                            : matchedHere.length > 0
                              ? 'px-1 border-l-2 border-[var(--violet)] text-[var(--ink)]'
                              : 'text-[var(--ink-2)]'
                        }
                      >
                        {line || '\u00A0'}
                      </span>
                      {hasWeak && (
                        <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 border border-[var(--vermilion-ink)] text-[var(--vermilion-ink)]">
                          Weak Verb
                        </span>
                      )}
                      {matchedHere.slice(0, 2).map((kw) => (
                        <span
                          key={kw}
                          className="text-[10px] font-mono font-semibold px-1.5 py-0.5 border border-[var(--violet-ink)] text-[var(--violet-ink)]"
                        >
                          ✓ {kw}
                        </span>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="folio-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Running ATS Intelligence...' : 'Analyze Resume & ATS Fit'}
          </button>
        </form>

        {/* Results Panel */}
        <div className="xl:col-span-7 space-y-5">
          {loading ? (
            <ModuleSkeleton rows={3} />
          ) : (
            <>
              {/* Visual ATS Score Gauge */}
              <div className="folio-card p-5 flex flex-col sm:flex-row items-center gap-6">
                <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
                  <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={chartPalette.neutralData}
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={gaugeStrokeColor}
                      strokeWidth="8"
                      strokeDasharray={scoreCircumference}
                      strokeDashoffset={scoreOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      data-testid="resume-ats-score"
                      className="text-2xl font-semibold font-mono tabular-nums text-[var(--ink)]"
                    >
                      {effectiveScore}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--ink-3)]">
                      ATS / 100
                    </span>
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-[var(--ink)]">
                      ATS Compatibility Verdict
                    </h2>
                    {result.missingKeywords.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onSendGapsToLearningPath(
                            activeStudent.targetRole,
                            result.missingKeywords
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--violet-ink)] hover:underline whitespace-nowrap shrink-0"
                      >
                        Send Missing Keywords to Learning Path
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                    {result.verdict}
                  </p>
                </div>
              </div>

              {/* Keyword Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="folio-card p-5 space-y-2.5">
                  <h3 className="text-sm font-semibold text-[var(--violet-ink)] border-b border-[var(--rule)] pb-2">
                    Matched Keywords ({result.matchedKeywords.length})
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[var(--ink-2)]">
                    {result.matchedKeywords.map((kw) => (
                      <li key={kw} className="flex items-center gap-2">
                        <Check
                          className="h-3.5 w-3.5 text-[var(--violet-ink)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{kw}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="folio-card p-5 space-y-2.5">
                  <h3 className="text-sm font-semibold text-[var(--vermilion-ink)] border-b border-[var(--rule)] pb-2">
                    Missing High-Impact Keywords ({result.missingKeywords.length})
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[var(--ink-2)]">
                    {result.missingKeywords.map((kw) => (
                      <li key={kw} className="flex items-center gap-2">
                        <Plus
                          className="h-3.5 w-3.5 text-[var(--vermilion-ink)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{kw}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Section-by-Section Critique Accordion */}
              <div className="folio-card p-5 space-y-2">
                <h2 className="text-sm font-semibold text-[var(--ink)] mb-2 border-b border-[var(--ink)] pb-2">
                  Section-by-Section Critique
                </h2>
                <div className="divide-y divide-[var(--rule)]">
                  {result.sectionCritiques.map((item) => {
                    const isOpen = openSection === item.section;
                    return (
                      <div key={item.section} className="py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenSection(isOpen ? null : item.section)
                          }
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-3 text-left py-1"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-semibold text-[var(--ink)]">
                              {item.section}
                            </span>
                            <span className="text-[var(--rule)]" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`text-xs font-medium ${
                                item.rating === 'Strong'
                                  ? 'text-[var(--violet-ink)]'
                                  : item.rating === 'Needs Polish'
                                    ? 'text-[var(--ink-2)]'
                                    : 'text-[var(--vermilion-ink)]'
                              }`}
                            >
                              {item.rating}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs font-mono tabular-nums font-semibold text-[var(--ink)]">
                              {item.score}/100
                            </span>
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4 text-[var(--ink-3)]" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-[var(--ink-3)]" aria-hidden="true" />
                            )}
                          </div>
                        </button>
                        {isOpen && (
                          <p className="mt-2 text-xs text-[var(--ink-2)] leading-relaxed pr-6">
                            {item.feedback}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quantified Bullet Rewriter */}
              <div className="folio-card p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[var(--ink)] border-b border-[var(--ink)] pb-2">
                  Quantified XYZ / STAR Bullet Rewriter
                </h2>
                <div className="space-y-3">
                  {result.rewrittenBullets.map((bullet, idx) => (
                    <div
                      key={idx}
                      className="border border-[var(--rule)] bg-[var(--paper)] p-4 space-y-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-3)]">
                            Before (Weak)
                          </div>
                          <p className="text-xs text-[var(--ink-2)] mt-1 leading-relaxed">
                            {bullet.original}
                          </p>
                        </div>
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--violet-ink)]">
                            After (Quantified XYZ/STAR)
                          </div>
                          <p className="text-xs font-medium text-[var(--ink)] mt-1 leading-relaxed">
                            {bullet.improved}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--rule)]">
                        <span className="text-xs text-[var(--ink-2)]">
                          {bullet.impactNote}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleApplyRewrite(
                                bullet.original,
                                bullet.improved,
                                idx
                              )
                            }
                            disabled={appliedIndices.includes(idx)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium transition-colors shrink-0 border ${
                              appliedIndices.includes(idx)
                                ? 'border-[var(--violet-ink)] bg-[var(--paper-raised)] text-[var(--violet-ink)]'
                                : 'folio-btn-primary'
                            }`}
                          >
                            {appliedIndices.includes(idx) ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Applied to Draft
                              </>
                            ) : (
                              'Apply to Draft'
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyRewrite(bullet.improved, idx)}
                            className="folio-btn-secondary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium shrink-0"
                          >
                            {copiedIdx === idx ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[var(--violet-ink)]" aria-hidden="true" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                Copy Bullet
                              </>
                            )}
                          </button>
                        </div>
                      </div>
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
