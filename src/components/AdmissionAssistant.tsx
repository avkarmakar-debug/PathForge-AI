import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  ExternalLink,
  Globe,
  GraduationCap,
  Languages,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AdmissionChatMessage,
  AdmissionResult,
  AdmissionVerifyResult,
  AiExecutionMode,
  CounselorLang,
  StudentProfile,
} from '../types';
import {
  getFallbackAdmissionResult,
  getFallbackAdmissionVerify,
} from '../data/demoData';
import { computeAdmissionRoiMetrics } from '../utils/analytics';
import { postJson } from '../utils/api';
import type { ChartPalette } from '../utils/themes';
import { ErrorBanner, ModuleSkeleton, SectionHeader } from './ModulePrimitives';

interface AdmissionAssistantProps {
  activeStudent: StudentProfile;
  savedResult: AdmissionResult | null;
  onSaveResult: (result: AdmissionResult) => void;
  onAiModeChange: (mode: AiExecutionMode) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
  chartPalette: ChartPalette;
}

export function AdmissionAssistant({
  activeStudent,
  savedResult,
  onSaveResult,
  onAiModeChange,
  onNotify,
  chartPalette,
}: AdmissionAssistantProps) {
  const [degreeLevel, setDegreeLevel] = useState('Graduate (M.S.)');
  const [fieldOfStudy, setFieldOfStudy] = useState(activeStudent.major);
  const [gpa, setGpa] = useState(activeStudent.gpa.toFixed(2));
  const [testScores, setTestScores] = useState('GRE 324 (167Q / 157V)');
  const [budget, setBudget] = useState('$35,000 – $55,000 / year');
  const [preferredCountries, setPreferredCountries] = useState(
    'United States, Germany, Canada'
  );
  const [extracurriculars, setExtracurriculars] = useState(
    `Applied engineering research aligned with ${activeStudent.targetRole}, summer internship, open-source contributor.`
  );

  const [tierFilter, setTierFilter] = useState<'All' | 'Reach' | 'Target' | 'Safe'>('All');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<AdmissionVerifyResult | null>(
    null
  );
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<AdmissionChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      text: `Ask me about SOP framing, scholarship timing, or visa strategy for ${activeStudent.name}'s shortlisted universities.`,
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [counselorLang, setCounselorLang] = useState<CounselorLang>('en');
  const [roiLivingCost, setRoiLivingCost] = useState(16000);
  const [roiScholarship, setRoiScholarship] = useState(8000);
  const [roiStartingSalary, setRoiStartingSalary] = useState(118000);

  const result = savedResult || getFallbackAdmissionResult(activeStudent);
  const admissionRoiData = useMemo(
    () =>
      computeAdmissionRoiMetrics(
        result.universities,
        roiLivingCost,
        roiScholarship,
        roiStartingSalary
      ),
    [result.universities, roiLivingCost, roiScholarship, roiStartingSalary]
  );

  useEffect(() => {
    setFieldOfStudy(activeStudent.major);
    setGpa(activeStudent.gpa.toFixed(2));
    setExtracurriculars(
      `Applied engineering projects in ${activeStudent.targetRole}, internship experience, technical club leadership.`
    );
    setVerifyResult(null);
    setFallbackNotice(null);
  }, [activeStudent]);

  const handleLoadStudentProfile = () => {
    setFieldOfStudy(activeStudent.major);
    setGpa(activeStudent.gpa.toFixed(2));
    setTestScores(
      activeStudent.gpa >= 3.7 ? 'GRE 326 (168Q / 158V)' : 'GRE 314 (161Q / 153V)'
    );
    setExtracurriculars(
      `Core strengths: ${activeStudent.skills.join(', ')}. Targeting ${activeStudent.targetRole}.`
    );
    setFallbackNotice(null);
    onNotify(`Loaded ${activeStudent.name}'s academic profile`, 'info');
  };

  const handleLoadDemoPreset = () => {
    setDegreeLevel('Graduate (M.S.)');
    setFieldOfStudy(activeStudent.major);
    setGpa(activeStudent.gpa.toFixed(2));
    setTestScores('GRE 324 (167Q / 157V) · IELTS 8.0');
    setBudget('$40,000 / year');
    setPreferredCountries('United States, Switzerland, Germany, Canada');
    setExtracurriculars(
      `Research assistantship, summer product engineering internship, hackathon finalist.`
    );
    onSaveResult(getFallbackAdmissionResult(activeStudent));
    onAiModeChange('fallback');
    setFallbackNotice(null);
    onNotify('Loaded demo admission shortlist', 'info');
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldOfStudy.trim() || !gpa.trim()) {
      setFallbackNotice('Please enter both GPA/score and target field of study.');
      return;
    }
    setLoading(true);
    setFallbackNotice(null);
    try {
      const data = await postJson<AdmissionResult>('/api/admissions/match', {
        degreeLevel,
        fieldOfStudy,
        gpa,
        testScores,
        budget,
        preferredCountries,
        extracurriculars,
      });
      onSaveResult(data);
      onAiModeChange('live');
      onNotify('Live Gemini university shortlist generated');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini API unavailable.';
      onSaveResult(getFallbackAdmissionResult(activeStudent));
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Switched to Demo Fallback Mode.`);
      onNotify('Using Demo Fallback Mode', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    const userMessage: AdmissionChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...chatMessages, userMessage];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const data = await postJson<{ reply: string }>('/api/admissions/chat', {
        profile: {
          name: activeStudent.name,
          gpa,
          testScores,
          fieldOfStudy,
          budget,
          preferredCountries,
        },
        universities: result.universities,
        messages: nextHistory,
        question: trimmed,
        language: counselorLang,
      });
      onAiModeChange('live');
      setChatMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply },
      ]);
    } catch {
      onAiModeChange('fallback');
      const fallbackByLang: Record<CounselorLang, string> = {
        en: `For ${activeStudent.name}'s ${gpa} GPA in ${fieldOfStudy}, focus your Statement of Purpose on measurable engineering outcomes in ${activeStudent.skills.slice(0, 3).join(', ')}. Prioritize Target programs like Georgia Tech and TUM while submitting Reach applications before December 15 for maximum fellowship consideration.`,
        hi: `${activeStudent.name} की ${gpa} GPA और ${fieldOfStudy} प्रोफ़ाइल के लिए, अपने Statement of Purpose में ${activeStudent.skills.slice(0, 3).join(', ')} से जुड़े ठोस प्रोजेक्ट परिणाम दिखाएँ। स्कॉलरशिप के लिए 15 दिसंबर से पहले आवेदन करें और बजट संतुलित रखने के लिए Target विश्वविद्यालयों को प्राथमिकता दें।`,
        es: `Para el perfil de ${activeStudent.name} (${gpa} GPA en ${fieldOfStudy}), enfoca tu Statement of Purpose en resultados medibles usando ${activeStudent.skills.slice(0, 3).join(', ')}. Prioriza universidades Target como Georgia Tech y TUM y postula antes del 15 de diciembre para optar a becas de mérito.`,
      };
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: fallbackByLang[counselorLang],
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleVerifyLive = async () => {
    setVerifying(true);
    setFallbackNotice(null);
    try {
      const verified = await postJson<AdmissionVerifyResult>(
        '/api/admissions/verify',
        {
          universities: result.universities,
          degreeLevel,
          fieldOfStudy,
        }
      );
      setVerifyResult(verified);
      onAiModeChange('live');
      onNotify('Live Google Search deadlines & scholarships verified');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Search grounding unavailable.';
      setVerifyResult(getFallbackAdmissionVerify(result.universities));
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Showing curated official portal links.`);
      onNotify('Loaded official portal links in Demo Fallback Mode', 'warning');
    } finally {
      setVerifying(false);
    }
  };

  const filteredUniversities = result.universities.filter(
    (u) => tierFilter === 'All' || u.tier === tierFilter
  );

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
        kicker="02 — Admissions & ROI"
        title="AI Admission Assistant"
        subtitle="Generate a calibrated 6-university shortlist across Reach (2), Target (2), and Safe (2) tiers with 5-year ROI modeling and multilingual counselor Q&A."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadStudentProfile}
              className="folio-btn-secondary px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load Student Profile
            </button>
            <button
              type="button"
              onClick={handleLoadDemoPreset}
              className="folio-btn-secondary px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            >
              Load Demo Preset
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
        {/* Left: Academic Profile Form */}
        <form
          onSubmit={handleAnalyze}
          className="xl:col-span-4 folio-card p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[var(--ink)] pb-3">
            <GraduationCap className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Applicant Profile
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="adm-degree"
                className="block text-xs font-medium text-[var(--ink-2)] mb-1"
              >
                Degree Level
              </label>
              <select
                id="adm-degree"
                value={degreeLevel}
                onChange={(e) => setDegreeLevel(e.target.value)}
                className="folio-input w-full px-3 py-2 text-sm"
              >
                <option value="Undergraduate (B.S.)">Undergraduate</option>
                <option value="Graduate (M.S.)">Graduate (M.S.)</option>
                <option value="Ph.D. Track">Ph.D. Track</option>
                <option value="MBA / Management">MBA</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="adm-gpa"
                className="block text-xs font-medium text-[var(--ink-2)] mb-1"
              >
                GPA / Percentage
              </label>
              <input
                id="adm-gpa"
                type="text"
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                className="folio-input w-full px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="adm-field"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Target Degree / Field
            </label>
            <input
              id="adm-field"
              type="text"
              value={fieldOfStudy}
              onChange={(e) => setFieldOfStudy(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="adm-tests"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Standardized Tests (GRE / SAT / IELTS)
            </label>
            <input
              id="adm-tests"
              type="text"
              value={testScores}
              onChange={(e) => setTestScores(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="adm-budget"
                className="block text-xs font-medium text-[var(--ink-2)] mb-1"
              >
                Max Annual Budget (USD)
              </label>
              <input
                id="adm-budget"
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="folio-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="adm-countries"
                className="block text-xs font-medium text-[var(--ink-2)] mb-1"
              >
                Preferred Countries
              </label>
              <input
                id="adm-countries"
                type="text"
                value={preferredCountries}
                onChange={(e) => setPreferredCountries(e.target.value)}
                className="folio-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="adm-extra"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Extracurricular Highlights
            </label>
            <textarea
              id="adm-extra"
              rows={3}
              value={extracurriculars}
              onChange={(e) => setExtracurriculars(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="folio-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Evaluating Programs...' : 'Match 6 Universities with AI'}
          </button>
        </form>

        {/* Right: Matched Universities + ROI + Counselor Chat */}
        <div className="xl:col-span-8 space-y-6">
          {loading ? (
            <ModuleSkeleton rows={4} />
          ) : (
            <>
              <div className="folio-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rule)] pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--ink)]">
                      Matched Programs ({result.universities.length})
                    </h2>
                    <p className="text-xs text-[var(--ink-2)] mt-1 leading-relaxed">
                      {result.summary}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                    <button
                      type="button"
                      onClick={handleVerifyLive}
                      disabled={verifying}
                      className="folio-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium disabled:opacity-60 whitespace-nowrap"
                    >
                      <Globe className="h-3.5 w-3.5 text-[var(--violet-ink)]" aria-hidden="true" />
                      {verifying
                        ? 'Searching Web...'
                        : 'Verify Deadlines via Web Search'}
                    </button>
                    <div
                      className="folio-seg-group shrink-0"
                      role="group"
                      aria-label="Filter universities by tier"
                    >
                      {(['All', 'Reach', 'Target', 'Safe'] as const).map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setTierFilter(tier)}
                          aria-pressed={tierFilter === tier}
                          className="folio-seg-btn"
                        >
                          {tier}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {verifyResult && (
                  <div className="border border-[var(--ink)] bg-[var(--paper)] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--violet-ink)]">
                        Live Grounded Verification &amp; Official Citations
                      </span>
                      <span className="font-mono text-[var(--ink-3)]">
                        {verifyResult.sources.length} sources
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-2)] leading-relaxed whitespace-pre-line">
                      {verifyResult.summary}
                    </p>
                    {verifyResult.sources.length > 0 && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
                        {verifyResult.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--violet-ink)] hover:underline"
                          >
                            <span>{src.title || src.url}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {filteredUniversities.map((uni) => {
                    const tierColor =
                      uni.tier === 'Reach'
                        ? 'text-[var(--vermilion-ink)]'
                        : uni.tier === 'Target'
                          ? 'text-[var(--violet-ink)]'
                          : 'text-[var(--ink)]';

                    return (
                      <article
                        key={`${uni.name}-${uni.program}`}
                        className="border border-[var(--rule)] bg-[var(--paper)] p-4 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className={`font-mono uppercase tracking-wider font-semibold ${tierColor}`}>
                              {uni.tier} Tier
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                              {uni.admissionProbability}% est. admit
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-base font-semibold text-[var(--ink)]">
                            {uni.name}
                          </h3>
                          <p className="text-xs text-[var(--ink-2)] mt-0.5">
                            {uni.program} · {uni.country}
                          </p>
                          <p className="mt-2.5 text-xs text-[var(--ink-2)] leading-relaxed">
                            <span className="font-semibold text-[var(--ink)]">
                              Why You Match:{' '}
                            </span>
                            {uni.rationale}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[var(--rule)] space-y-1 text-xs">
                          <div className="flex items-center justify-between text-[var(--ink-2)]">
                            <span>Deadline: {uni.deadline}</span>
                            <span className="font-mono tabular-nums text-[var(--ink)]">
                              {uni.tuitionEstimate}
                            </span>
                          </div>
                          <p className="text-[var(--violet-ink)]">
                            Scholarship: {uni.scholarshipNote}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* 5-Year Degree ROI & Break-Even Calculator */}
              <section
                aria-label="5-year degree ROI calculator"
                className="folio-card p-5 space-y-4"
              >
                <div className="border-b border-[var(--ink)] pb-3">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--violet-ink)]">
                    <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                    5-Year Degree ROI &amp; Break-Even Calculator
                  </div>
                  <h2 className="text-sm font-semibold text-[var(--ink)] mt-0.5">
                    Compare 2-Year Net Cost vs. 5-Year Post-Grad Net Gain ($k USD)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[var(--paper)] p-3.5 border border-[var(--rule)]">
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <label htmlFor="roi-living-cost" className="text-[var(--ink-2)]">
                        Annual Living Cost
                      </label>
                      <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                        ${roiLivingCost.toLocaleString()}
                      </span>
                    </div>
                    <input
                      id="roi-living-cost"
                      type="range"
                      min={8000}
                      max={30000}
                      step={1000}
                      value={roiLivingCost}
                      onChange={(e) => setRoiLivingCost(Number(e.target.value))}
                      className="w-full cursor-pointer"
                      style={{ accentColor: chartPalette.violet }}
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <label htmlFor="roi-scholarship" className="text-[var(--ink-2)]">
                        Scholarship / yr
                      </label>
                      <span className="font-mono tabular-nums font-semibold text-[var(--violet-ink)]">
                        -${roiScholarship.toLocaleString()}
                      </span>
                    </div>
                    <input
                      id="roi-scholarship"
                      type="range"
                      min={0}
                      max={30000}
                      step={1000}
                      value={roiScholarship}
                      onChange={(e) => setRoiScholarship(Number(e.target.value))}
                      className="w-full cursor-pointer"
                      style={{ accentColor: chartPalette.violet }}
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <label htmlFor="roi-salary" className="text-[var(--ink-2)]">
                        Post-Grad Salary
                      </label>
                      <span className="font-mono tabular-nums font-semibold text-[var(--ink)]">
                        ${roiStartingSalary.toLocaleString()}
                      </span>
                    </div>
                    <input
                      id="roi-salary"
                      type="range"
                      min={65000}
                      max={190000}
                      step={5000}
                      value={roiStartingSalary}
                      onChange={(e) => setRoiStartingSalary(Number(e.target.value))}
                      className="w-full cursor-pointer"
                      style={{ accentColor: chartPalette.vermilion }}
                    />
                  </div>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={admissionRoiData}
                      margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.rule} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: chartPalette.ink2 }}
                        axisLine={{ stroke: chartPalette.ink }}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: chartPalette.ink2 }}
                        axisLine={{ stroke: chartPalette.rule }}
                        unit="k"
                      />
                      <Tooltip
                        formatter={(val) => `$${val}k`}
                        contentStyle={tooltipStyle}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', color: chartPalette.ink2 }} />
                      <Bar
                        dataKey="twoYearCostK"
                        name="2-Yr Net Cost ($k)"
                        fill={chartPalette.vermilion}
                      />
                      <Bar
                        dataKey="fiveYearNetGainK"
                        name="5-Yr Net Gain ($k)"
                        fill={chartPalette.violet}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Unboxed Editorial Break-Even Telemetry */}
                <div className="border-t border-[var(--rule)] pt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs">
                  {admissionRoiData.map((item) => (
                    <div
                      key={item.fullName}
                      className="flex items-center justify-between gap-2 border-b border-[var(--rule)] pb-1.5"
                    >
                      <span className="font-medium text-[var(--ink)] truncate">
                        {item.name}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[var(--violet-ink)] shrink-0">
                        {item.breakEvenMonths} mo
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Interactive Admission Counselor Chat */}
              <section
                aria-label="Admission Counselor Chat"
                className="folio-card p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--ink)]">
                      Interactive Admission Counselor Chat
                    </h2>
                    <p className="text-xs text-[var(--ink-2)]">
                      Retains {activeStudent.name}&rsquo;s GPA, budget, and shortlisted programs in context for essay, visa, and SOP guidance.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Languages className="h-3.5 w-3.5 text-[var(--violet-ink)]" aria-hidden="true" />
                    <div
                      className="folio-seg-group"
                      role="group"
                      aria-label="Counselor chat language"
                    >
                      {(['en', 'hi', 'es'] as const).map((lng) => (
                        <button
                          key={lng}
                          type="button"
                          onClick={() => {
                            setCounselorLang(lng);
                            onNotify(
                              lng === 'hi'
                                ? 'Counselor switched to हिन्दी (Hindi)'
                                : lng === 'es'
                                  ? 'Counselor switched to Español'
                                  : 'Counselor switched to English',
                              'info'
                            );
                          }}
                          aria-pressed={counselorLang === lng}
                          data-testid={`counselor-lang-${lng}`}
                          className="folio-seg-btn uppercase font-mono"
                        >
                          {lng}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`px-3.5 py-2.5 text-sm leading-relaxed border ${
                        msg.role === 'user'
                          ? 'bg-[var(--paper)] text-[var(--ink)] ml-8 border-[var(--ink)]'
                          : 'bg-[var(--paper)] text-[var(--ink)] mr-8 border-[var(--rule)]'
                      }`}
                    >
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)] mb-1">
                        {msg.role === 'user'
                          ? activeStudent.name
                          : 'PathForge Admission Counselor'}
                      </div>
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="flex items-center gap-2">
                  <label htmlFor="adm-chat-input" className="sr-only">
                    Ask an admissions question
                  </label>
                  <input
                    id="adm-chat-input"
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about SOP framing, visa timelines, or scholarships..."
                    className="folio-input flex-1 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="folio-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {chatLoading ? 'Sending...' : 'Ask'}
                  </button>
                </form>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
