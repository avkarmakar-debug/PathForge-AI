import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  Cpu,
  MessageSquare,
  Mic,
  MicOff,
  Play,
  QrCode,
  RotateCcw,
  Send,
  Terminal,
  Volume2,
  VolumeX,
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
  AiExecutionMode,
  CodePadLanguage,
  InterviewDifficulty,
  InterviewSummary,
  InterviewTurn,
  InterviewType,
  StudentProfile,
} from '../types';
import { analyzeSpeechText } from '../utils/analytics';
import { postJson } from '../utils/api';
import type { ChartPalette } from '../utils/themes';
import { ErrorBanner, ModuleSkeleton, SectionHeader } from './ModulePrimitives';

interface InterviewAssistantProps {
  activeStudent: StudentProfile;
  autopilotFocusSkill?: string;
  onClearAutopilotFocus?: () => void;
  onOpenPassport?: () => void;
  onAiModeChange: (mode: AiExecutionMode) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
  chartPalette: ChartPalette;
}

interface ActiveQuestion {
  question: string;
  category: string;
  focusTip: string;
}

interface EvaluateResponse {
  clarityScore: number;
  technicalDepthScore: number;
  structureScore: number;
  strengths: string[];
  areasToImprove: string[];
  idealSampleAnswer: string;
  nextQuestion?: ActiveQuestion;
  summary?: InterviewSummary;
}

const TOTAL_QUESTIONS = 4;

export function InterviewAssistant({
  activeStudent,
  autopilotFocusSkill,
  onClearAutopilotFocus,
  onOpenPassport,
  onAiModeChange,
  onNotify,
  chartPalette,
}: InterviewAssistantProps) {
  const [role, setRole] = useState(activeStudent.targetRole);
  const [difficulty, setDifficulty] =
    useState<InterviewDifficulty>('Mid-Level');
  const [interviewType, setInterviewType] = useState<InterviewType>('Mixed');

  const [sessionActive, setSessionActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<ActiveQuestion | null>(
    null
  );
  const [pendingNextQuestion, setPendingNextQuestion] =
    useState<ActiveQuestion | null>(null);
  const [latestTurn, setLatestTurn] = useState<InterviewTurn | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [summary, setSummary] = useState<InterviewSummary | null>(null);
  const [showIdealMap, setShowIdealMap] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [voiceReadAloud, setVoiceReadAloud] = useState(false);
  const [listening, setListening] = useState(false);
  const [isSimulatingVoice, setIsSimulatingVoice] = useState(false);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [showCodePad, setShowCodePad] = useState(true);
  const [codePadLang, setCodePadLang] =
    useState<CodePadLanguage>('System Design');
  const [codePadContent, setCodePadContent] = useState('');
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const simStreamRef = useRef<number | null>(null);

  const speechRecognitionAvailable =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const liveVoiceMetrics = useMemo(
    () => analyzeSpeechText(answerDraft, Math.max(8, voiceDuration)),
    [answerDraft, voiceDuration]
  );

  const stopAllVoice = () => {
    setListening(false);
    setIsSimulatingVoice(false);
    if (voiceTimerRef.current) {
      window.clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    if (simStreamRef.current) {
      window.clearInterval(simStreamRef.current);
      simStreamRef.current = null;
    }
    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setRole(activeStudent.targetRole);
  }, [activeStudent.targetRole]);

  useEffect(() => {
    return () => {
      stopAllVoice();
    };
  }, []);

  useEffect(() => {
    if (
      voiceReadAloud &&
      currentQuestion &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentQuestion.question);
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentQuestion, voiceReadAloud]);

  const handleSimulateLiveVoice = () => {
    stopAllVoice();
    const skillRef = autopilotFocusSkill || activeStudent.skills[0] || 'Redis caching';
    const sampleScript = `In my recent ${role} capstone project, we hit a major latency bottleneck where p95 response time crossed 1.2 seconds under 500 concurrent users. Um, first I profiled the critical query path and targeted ${skillRef}. Next, I added composite indexing with a 60-second TTL cache and automated load tests in CI. As a result, p95 latency dropped by 48% down to 340ms with zero dropped requests during demo week.`;
    const words = sampleScript.split(' ');
    let idx = 0;
    setAnswerDraft('');
    setIsSimulatingVoice(true);
    setVoiceDuration(1);

    voiceTimerRef.current = window.setInterval(() => {
      setVoiceDuration((d) => d + 1);
    }, 1000);

    simStreamRef.current = window.setInterval(() => {
      idx += 2;
      setAnswerDraft(words.slice(0, idx).join(' '));
      if (idx >= words.length) {
        stopAllVoice();
        onNotify('Voice transcript captured with live WPM & filler metrics');
      }
    }, 95);
  };

  const toggleDictation = () => {
    if (listening || isSimulatingVoice) {
      stopAllVoice();
      onNotify('Voice capture stopped', 'info');
      return;
    }
    if (!speechRecognitionAvailable) {
      onNotify(
        'Browser mic unavailable — launching Live Voice Simulation',
        'info'
      );
      handleSimulateLiveVoice();
      return;
    }
    try {
      const Win = window as unknown as {
        SpeechRecognition?: new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
          onerror: (() => void) | null;
          onend: (() => void) | null;
          start: () => void;
          stop: () => void;
        };
        webkitSpeechRecognition?: new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
          onerror: (() => void) | null;
          onend: (() => void) | null;
          start: () => void;
          stop: () => void;
        };
      };
      const SpeechCtor = Win.SpeechRecognition || Win.webkitSpeechRecognition;
      if (!SpeechCtor) {
        handleSimulateLiveVoice();
        return;
      }
      const rec = new SpeechCtor();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        const transcript = event.results[lastIdx]?.[0]?.transcript || '';
        if (transcript) {
          setAnswerDraft((prev) =>
            prev ? `${prev.trim()} ${transcript}` : transcript
          );
        }
      };
      rec.onerror = () => {
        stopAllVoice();
        onNotify(
          'Mic permission blocked — use "Simulate Live Voice" for stage demos',
          'warning'
        );
      };
      rec.onend = () => stopAllVoice();
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
      setVoiceDuration(1);
      voiceTimerRef.current = window.setInterval(() => {
        setVoiceDuration((d) => d + 1);
      }, 1000);
      onNotify('Listening... speak your interview answer', 'info');
    } catch {
      handleSimulateLiveVoice();
    }
  };

  const buildFallbackQuestion = (qNum: number): ActiveQuestion => {
    const autopilotLead: ActiveQuestion | null = autopilotFocusSkill
      ? {
          question: `[Autopilot Focus: ${autopilotFocusSkill}] Walk through how you would apply ${autopilotFocusSkill} to resolve a high-scale production bottleneck as a ${role}.`,
          category: 'Autopilot Gap Drill',
          focusTip: `Highlight concrete trade-offs, failure modes, and measurable metrics for ${autopilotFocusSkill}.`,
        }
      : null;

    const bank: ActiveQuestion[] = [
      autopilotLead || {
        question: `Tell me about a high-stakes project in ${activeStudent.major} where you had to diagnose a bottleneck or failure and deliver a measurable improvement.`,
        category: 'Behavioral STAR',
        focusTip:
          'Use Situation, Task, Action, and concrete before/after metrics.',
      },
      {
        question: `How would you architect a scalable, observable workflow for a ${role} production problem using ${activeStudent.skills.slice(0, 2).join(' and ')}?`,
        category: 'Technical Architecture',
        focusTip:
          'Cover API/system boundaries, failure handling, and latency/throughput targets.',
      },
      {
        question: `Describe a technical tradeoff you made recently between speed of delivery and long-term maintainability.`,
        category: 'Engineering Judgment',
        focusTip:
          'Highlight constraints, alternatives considered, and how you mitigated risk.',
      },
      {
        question: `What telemetry, automated testing, and validation checks would you put in place before shipping a critical ${role} update?`,
        category: 'Reliability & Testing',
        focusTip:
          'Focus on regression checks, alerting thresholds, and rollback criteria.',
      },
    ];
    return bank[(qNum - 1) % bank.length];
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role.trim()) {
      setFallbackNotice('Please specify a target role.');
      return;
    }
    stopAllVoice();
    setLoading(true);
    setFallbackNotice(null);
    setTurns([]);
    setLatestTurn(null);
    setPendingNextQuestion(null);
    setSummary(null);
    setAnswerDraft('');
    setVoiceDuration(0);
    setShowIdealMap({});

    try {
      const first = await postJson<ActiveQuestion>('/api/interview/start', {
        role: autopilotFocusSkill
          ? `${role} (Focus Q1 on ${autopilotFocusSkill})`
          : role,
        difficulty,
        interviewType,
        totalQuestions: TOTAL_QUESTIONS,
      });
      setCurrentQuestion(
        autopilotFocusSkill
          ? {
              ...first,
              question: `[Autopilot Focus: ${autopilotFocusSkill}] ${first.question}`,
            }
          : first
      );
      setSessionActive(true);
      onAiModeChange('live');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini API unavailable.';
      setCurrentQuestion(buildFallbackQuestion(1));
      setSessionActive(true);
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Running session in Demo Fallback Mode.`);
      onNotify('Mock session started in Demo Fallback Mode', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleInsertSampleAnswer = () => {
    const qNum = turns.length + 1;
    const samples = [
      `In my recent ${activeStudent.major} project, our pipeline latency exceeded target SLAs under concurrent load. I profiled the hot path, introduced indexed queries and caching using ${activeStudent.skills[0] || 'Python'}, and verified the fix with load tests—cutting p95 latency by 42% while keeping error rates below 0.1%.`,
      `I would structure the ${role} architecture with clear interface contracts, stateless worker scaling, and strict schema validation. For observability, I would emit structured logs and track p95 latency, saturation, and automated regression checks in CI before every deploy.`,
      `When facing a tight milestone deadline, I scoped a modular MVP with clean abstractions rather than over-engineering premature distributed layers, documented the scaling boundary, and scheduled targeted refactoring right after launch.`,
      `Before shipping, I enforce unit tests for core business logic, integration tests against realistic payloads, canary rollout monitoring, and deterministic fallback handlers so upstream outages never break the user experience.`,
    ];
    setAnswerDraft(samples[(qNum - 1) % samples.length]);
    onNotify('Inserted sample candidate response', 'info');
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !answerDraft.trim()) return;
    setLoading(true);
    setFallbackNotice(null);
    const questionNumber = turns.length + 1;

    try {
      const evalData = await postJson<EvaluateResponse>(
        '/api/interview/evaluate',
        {
          role,
          difficulty,
          interviewType,
          questionNumber,
          totalQuestions: TOTAL_QUESTIONS,
          currentQuestion: currentQuestion.question,
          answer: answerDraft.trim(),
          codePadLang,
          codePadContent: codePadContent.trim(),
          previousTurns: turns.map((t) => ({
            question: t.question,
            answer: t.answer,
          })),
        }
      );

      const capturedVoice = analyzeSpeechText(
        answerDraft,
        Math.max(8, voiceDuration)
      );

      const recordedTurn: InterviewTurn = {
        questionNumber,
        question: currentQuestion.question,
        category: currentQuestion.category,
        answer: answerDraft.trim(),
        clarityScore: Math.min(10, Math.max(0, evalData.clarityScore)),
        technicalDepthScore: Math.min(
          10,
          Math.max(0, evalData.technicalDepthScore)
        ),
        structureScore: Math.min(10, Math.max(0, evalData.structureScore)),
        strengths: evalData.strengths,
        areasToImprove: evalData.areasToImprove,
        idealSampleAnswer: evalData.idealSampleAnswer,
        voiceMetrics: capturedVoice,
      };

      stopAllVoice();
      setTurns((prev) => [...prev, recordedTurn]);
      setLatestTurn(recordedTurn);
      setAnswerDraft('');
      setVoiceDuration(0);
      onAiModeChange('live');

      if (evalData.summary) {
        setSummary(evalData.summary);
        setCurrentQuestion(null);
        setPendingNextQuestion(null);
      } else if (evalData.nextQuestion) {
        setPendingNextQuestion(evalData.nextQuestion);
        setCurrentQuestion(null);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini API unavailable.';
      const capturedVoice = analyzeSpeechText(
        answerDraft,
        Math.max(8, voiceDuration)
      );
      const wordCount = answerDraft.trim().split(/\s+/).length;
      const baseScore = wordCount >= 35 ? 8 : wordCount >= 18 ? 7 : 5;

      const fallbackTurn: InterviewTurn = {
        questionNumber,
        question: currentQuestion.question,
        category: currentQuestion.category,
        answer: answerDraft.trim(),
        clarityScore: baseScore,
        technicalDepthScore: Math.min(10, baseScore + (wordCount > 45 ? 1 : 0)),
        structureScore: baseScore,
        strengths: [
          'Clear problem statement and direct relevance to the target role.',
          'Includes concrete technical choices rather than generic buzzwords.',
        ],
        areasToImprove: [
          'Quantify exact baseline vs. post-change metrics (latency, cost, or accuracy).',
          'Explicitly call out one alternative tradeoff you rejected and why.',
        ],
        idealSampleAnswer: `Start with the measurable constraint (Situation/Task), explain the diagnostic steps and chosen architecture in ${activeStudent.skills.slice(0, 2).join(' / ')} (Action), and close with quantified impact and lessons learned (Result).`,
        voiceMetrics: capturedVoice,
      };

      stopAllVoice();
      const nextTurns = [...turns, fallbackTurn];
      setTurns(nextTurns);
      setLatestTurn(fallbackTurn);
      setAnswerDraft('');
      setVoiceDuration(0);
      onAiModeChange('fallback');
      setFallbackNotice(`${msg} Evaluated using Demo Fallback scoring.`);

      if (questionNumber >= TOTAL_QUESTIONS) {
        const avg = Math.round(
          (nextTurns.reduce(
            (acc, t) =>
              acc + t.clarityScore + t.technicalDepthScore + t.structureScore,
            0
          ) /
            (nextTurns.length * 30)) *
            100
        );
        setSummary({
          overallReadinessScore: avg,
          hireRecommendation:
            avg >= 82 ? 'Strong Hire' : avg >= 68 ? 'Lean Hire' : 'Needs Practice',
          verdict: `${activeStudent.name} demonstrated structured engineering reasoning across ${TOTAL_QUESTIONS} rounds for ${role}. Tightening quantified impact metrics will elevate responses to bar-raiser level.`,
          topTakeaways: [
            'Lead every behavioral and system answer with a 1-sentence quantified headline result.',
            'Explicitly name edge cases, failure modes, and observability hooks in architecture questions.',
            `Review core ${[...activeStudent.skillMetrics].sort((a, b) => a.current - b.current)[0]?.skill || 'System Design'} tradeoffs before final loop.`,
          ],
        });
        setCurrentQuestion(null);
        setPendingNextQuestion(null);
      } else {
        setPendingNextQuestion(buildFallbackQuestion(questionNumber + 1));
        setCurrentQuestion(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    if (pendingNextQuestion) {
      setCurrentQuestion(pendingNextQuestion);
      setPendingNextQuestion(null);
      setLatestTurn(null);
      setVoiceDuration(0);
    }
  };

  const handleReset = () => {
    stopAllVoice();
    setSessionActive(false);
    setCurrentQuestion(null);
    setPendingNextQuestion(null);
    setLatestTurn(null);
    setTurns([]);
    setSummary(null);
    setAnswerDraft('');
    setVoiceDuration(0);
    setFallbackNotice(null);
  };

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
        kicker="07 — Live Voice & Code"
        title="AI Interview Preparation Assistant"
        subtitle="Run a structured 4-question mock interview with live voice WPM analytics, split-screen architecture pad, and turn-by-turn 0–10 rubric scoring."
        action={
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setVoiceReadAloud((v) => !v)}
              aria-pressed={voiceReadAloud}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                voiceReadAloud
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                  : 'folio-btn-secondary'
              }`}
            >
              {voiceReadAloud ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {voiceReadAloud ? 'Voice Coach On' : 'Read Aloud Off'}
            </button>
            {sessionActive && (
              <button
                type="button"
                onClick={handleReset}
                className="folio-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Session
              </button>
            )}
          </div>
        }
      />

      {fallbackNotice && (
        <ErrorBanner
          message={fallbackNotice}
          onDismiss={() => setFallbackNotice(null)}
        />
      )}

      {!sessionActive ? (
        <form
          onSubmit={handleStart}
          className="max-w-2xl folio-card p-6 space-y-5"
        >
          <div className="flex items-center gap-2 border-b border-[var(--ink)] pb-3">
            <MessageSquare className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Mock Interview Setup
            </h2>
          </div>

          {autopilotFocusSkill && (
            <div
              data-testid="autopilot-drill-banner"
              className="px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-xs font-medium text-[var(--ink)] flex items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-[var(--violet-ink)] shrink-0" aria-hidden="true" />
                Autopilot Queued Drill: Question #1 will specifically test &ldquo;{autopilotFocusSkill}&rdquo;
              </span>
              {onClearAutopilotFocus && (
                <button
                  type="button"
                  onClick={onClearAutopilotFocus}
                  className="text-[var(--violet-ink)] hover:underline font-semibold shrink-0"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="int-role"
              className="block text-xs font-medium text-[var(--ink-2)] mb-1"
            >
              Target Role
            </label>
            <input
              id="int-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="folio-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="int-difficulty"
                className="block text-xs font-medium text-[var(--ink-2)] mb-1"
              >
                Difficulty Level
              </label>
              <select
                id="int-difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as InterviewDifficulty)
                }
                className="folio-input w-full px-3 py-2 text-sm"
              >
                <option value="Junior/Intern">Junior / Intern</option>
                <option value="Mid-Level">Mid-Level</option>
                <option value="FAANG/Senior">FAANG / Senior</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="int-type"
                className="block text-xs font-medium text-[var(--ink-2)] mb-1"
              >
                Interview Mode
              </label>
              <select
                id="int-type"
                value={interviewType}
                onChange={(e) =>
                  setInterviewType(e.target.value as InterviewType)
                }
                className="folio-input w-full px-3 py-2 text-sm"
              >
                <option value="Mixed">Mixed</option>
                <option value="Technical">Technical</option>
                <option value="Behavioral STAR">Behavioral STAR</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="folio-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {loading
              ? 'Generating Question 1...'
              : 'Start 4-Question Mock Session'}
          </button>
        </form>
      ) : (
        <div className="space-y-5">
          {loading ? (
            <ModuleSkeleton rows={2} />
          ) : (
            <>
              {/* Active Question Form */}
              {currentQuestion && !summary && (
                <section
                  aria-label="Current interview question"
                  className="folio-card p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-[var(--rule)] pb-2.5">
                    <span className="font-mono font-semibold text-[var(--violet-ink)]">
                      Question {turns.length + 1} of {TOTAL_QUESTIONS}
                    </span>
                    <span className="font-mono text-[var(--ink-3)]">
                      {currentQuestion.category} · {difficulty}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold text-[var(--ink)] leading-snug">
                    {currentQuestion.question}
                  </h2>
                  <p className="text-xs text-[var(--ink-2)]">
                    Focus tip: {currentQuestion.focusTip}
                  </p>

                  {/* Live Voice Controls & Speaking Analytics Bar */}
                  <div className="border border-[var(--ink)] bg-[var(--paper)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleDictation}
                        aria-pressed={listening}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors border ${
                          listening
                            ? 'bg-[var(--vermilion)] text-[var(--paper)] border-[var(--vermilion)]'
                            : 'folio-btn-primary'
                        }`}
                      >
                        {listening ? (
                          <>
                            <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                            Stop Live Mic
                          </>
                        ) : (
                          <>
                            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                            Speak Live Answer
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleSimulateLiveVoice}
                        data-testid="simulate-live-voice-btn"
                        className="folio-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                      >
                        <Activity className="h-3.5 w-3.5 text-[var(--violet-ink)]" aria-hidden="true" />
                        Simulate Live Voice
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      {(listening || isSimulatingVoice) && (
                        <div
                          className="flex items-end gap-0.5 h-5"
                          aria-label="Live audio waveform"
                        >
                          {[12, 20, 14, 22, 10, 18, 15].map((h, i) => (
                            <span
                              key={i}
                              className="w-1 bg-[var(--violet)] animate-pulse"
                              style={{ height: `${h}px`, animationDelay: `${i * 80}ms` }}
                            />
                          ))}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                        <span
                          data-testid="voice-wpm-readout"
                          className="px-2 py-1 bg-[var(--paper-raised)] border border-[var(--rule)] text-[var(--ink-2)]"
                        >
                          Pace:{' '}
                          <strong className="text-[var(--violet-ink)]">
                            {liveVoiceMetrics.wpm} WPM
                          </strong>
                        </span>
                        <span
                          data-testid="voice-fillers-readout"
                          className="px-2 py-1 bg-[var(--paper-raised)] border border-[var(--rule)] text-[var(--ink-2)]"
                        >
                          Fillers:{' '}
                          <strong
                            className={
                              liveVoiceMetrics.fillerCount > 2
                                ? 'text-[var(--vermilion-ink)]'
                                : 'text-[var(--violet-ink)]'
                            }
                          >
                            {liveVoiceMetrics.fillerCount}
                          </strong>
                        </span>
                        <span className="hidden sm:inline px-2 py-1 bg-[var(--paper-raised)] border border-[var(--rule)] text-[var(--ink-3)]">
                          {voiceDuration}s
                        </span>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSubmitAnswer} className="space-y-3 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--ink)]">
                        Response Workspace
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCodePad((v) => !v)}
                        data-testid="toggle-code-pad-btn"
                        aria-pressed={showCodePad}
                        className="folio-seg-btn"
                      >
                        <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                        {showCodePad
                          ? 'Hide Code & Arch Scratchpad'
                          : 'Open Split-Screen Code Scratchpad'}
                      </button>
                    </div>

                    <div
                      className={`grid grid-cols-1 ${
                        showCodePad ? 'lg:grid-cols-2' : ''
                      } gap-4`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor="int-answer"
                            className="text-xs font-medium text-[var(--ink-2)]"
                          >
                            Live Transcript / Typed Candidate Response
                          </label>
                          <button
                            type="button"
                            onClick={handleInsertSampleAnswer}
                            className="text-xs font-medium text-[var(--violet-ink)] hover:underline"
                          >
                            Insert Sample Candidate Answer
                          </button>
                        </div>
                        <textarea
                          id="int-answer"
                          rows={6}
                          value={answerDraft}
                          onChange={(e) => setAnswerDraft(e.target.value)}
                          placeholder="Speak into your mic, click Simulate Live Voice, or type your structured STAR answer..."
                          className="folio-input w-full px-3.5 py-2.5 text-sm"
                        />
                      </div>

                      {showCodePad && (
                        <div
                          data-testid="interview-code-pad"
                          className="space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <label
                                htmlFor="int-code-pad"
                                className="text-xs font-medium text-[var(--ink-2)]"
                              >
                                Code / Architecture Scratchpad
                              </label>
                              <select
                                aria-label="Scratchpad language"
                                value={codePadLang}
                                onChange={(e) =>
                                  setCodePadLang(
                                    e.target.value as CodePadLanguage
                                  )
                                }
                                className="folio-input h-6 px-1.5 text-[11px] font-semibold"
                              >
                                <option value="System Design">System Design</option>
                                <option value="TypeScript">TypeScript</option>
                                <option value="Python">Python</option>
                                <option value="C++">C++</option>
                              </select>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setCodePadContent(
                                  `// ${role} High-Scale Architecture\nClient -> API Gateway (Rate Limit: 1k RPS)\n  -> Redis Cache (TTL 60s, p95 < 15ms)\n  -> Async Worker Queue (Retries + DLQ)\n  -> PostgreSQL Primary + Read Replica`
                                )
                              }
                              data-testid="insert-arch-template-btn"
                              className="folio-btn-primary px-2 py-0.5 text-[11px] font-medium"
                            >
                              Insert Arch Template
                            </button>
                          </div>
                          <textarea
                            id="int-code-pad"
                            rows={6}
                            value={codePadContent}
                            onChange={(e) => setCodePadContent(e.target.value)}
                            placeholder="Sketch system components, API contracts, or pseudocode while speaking..."
                            className="w-full border border-[var(--ink)] bg-[#121318] text-[#8FA2FF] p-3 text-xs font-mono leading-relaxed focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="submit"
                        disabled={loading || !answerDraft.trim()}
                        className="folio-btn-primary inline-flex items-center gap-2 px-5 py-2 text-sm font-medium disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Submit Answer
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {/* Just-Evaluated Turn Feedback + Next Question Button */}
              {latestTurn && pendingNextQuestion && !summary && (
                <section
                  aria-label="Latest answer evaluation"
                  className="border border-[var(--ink)] bg-[var(--paper-raised)] p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--rule)] pb-3">
                    <div>
                      <span className="text-xs font-mono font-semibold text-[var(--violet-ink)]">
                        Question {latestTurn.questionNumber} Evaluated
                      </span>
                      <h3 className="text-sm font-semibold text-[var(--ink)] mt-0.5">
                        {latestTurn.question}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="folio-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0"
                    >
                      Next Question ({latestTurn.questionNumber + 1} of{' '}
                      {TOTAL_QUESTIONS})
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-xs text-[var(--ink-3)]">Clarity</div>
                      <div className="text-xl font-semibold font-mono tabular-nums text-[var(--ink)] mt-0.5">
                        {latestTurn.clarityScore}/10
                      </div>
                    </div>
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-xs text-[var(--ink-3)]">Technical Depth</div>
                      <div className="text-xl font-semibold font-mono tabular-nums text-[var(--ink)] mt-0.5">
                        {latestTurn.technicalDepthScore}/10
                      </div>
                    </div>
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-xs text-[var(--ink-3)]">STAR Structure</div>
                      <div className="text-xl font-semibold font-mono tabular-nums text-[var(--ink)] mt-0.5">
                        {latestTurn.structureScore}/10
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="font-semibold text-[var(--violet-ink)] mb-1.5">
                        Strengths
                      </div>
                      <ul className="space-y-1 text-[var(--ink-2)] list-disc pl-4">
                        {latestTurn.strengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-[var(--vermilion-ink)] mb-1.5">
                        Areas to Improve
                      </div>
                      <ul className="space-y-1 text-[var(--ink-2)] list-disc pl-4">
                        {latestTurn.areasToImprove.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              )}

              {/* Final Interview Readiness Scorecard */}
              {summary && (
                <section
                  aria-label="Final interview readiness scorecard"
                  className="border border-[var(--ink)] bg-[var(--paper-raised)] p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--ink)] pb-4">
                    <div className="flex items-center gap-2.5">
                      <Award className="h-5 w-5 text-[var(--violet-ink)]" aria-hidden="true" />
                      <div>
                        <h2 className="text-base font-semibold text-[var(--ink)]">
                          Final Interview Readiness Scorecard
                        </h2>
                        <p className="text-xs text-[var(--ink-2)]">
                          {role} · {difficulty} · {interviewType}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`text-sm font-semibold ${
                          summary.hireRecommendation === 'Strong Hire'
                            ? 'text-[var(--violet-ink)]'
                            : summary.hireRecommendation === 'Lean Hire'
                              ? 'text-[var(--ink)]'
                              : 'text-[var(--vermilion-ink)]'
                        }`}
                      >
                        {summary.hireRecommendation}
                      </span>
                      <span className="text-3xl font-semibold font-mono tabular-nums text-[var(--violet-ink)]">
                        {summary.overallReadinessScore}
                        <span className="text-base font-normal text-[var(--ink-3)]">
                          /100
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-[11px] text-[var(--ink-3)]">Avg Clarity</div>
                      <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink)] mt-0.5">
                        {(
                          turns.reduce((a, t) => a + t.clarityScore, 0) /
                          Math.max(1, turns.length)
                        ).toFixed(1)}
                        /10
                      </div>
                    </div>
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-[11px] text-[var(--ink-3)]">Tech Depth</div>
                      <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink)] mt-0.5">
                        {(
                          turns.reduce((a, t) => a + t.technicalDepthScore, 0) /
                          Math.max(1, turns.length)
                        ).toFixed(1)}
                        /10
                      </div>
                    </div>
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-[11px] text-[var(--ink-3)]">STAR Method</div>
                      <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink)] mt-0.5">
                        {(
                          turns.reduce((a, t) => a + t.structureScore, 0) /
                          Math.max(1, turns.length)
                        ).toFixed(1)}
                        /10
                      </div>
                    </div>
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-[11px] text-[var(--ink-3)]">Avg Pace</div>
                      <div className="text-lg font-semibold font-mono tabular-nums text-[var(--violet-ink)] mt-0.5">
                        {Math.round(
                          turns.reduce(
                            (a, t) => a + (t.voiceMetrics?.wpm || 135),
                            0
                          ) / Math.max(1, turns.length)
                        )}{' '}
                        WPM
                      </div>
                    </div>
                    <div className="bg-[var(--paper)] border border-[var(--rule)] p-3">
                      <div className="text-[11px] text-[var(--ink-3)]">Total Fillers</div>
                      <div className="text-lg font-semibold font-mono tabular-nums text-[var(--vermilion-ink)] mt-0.5">
                        {turns.reduce(
                          (a, t) => a + (t.voiceMetrics?.fillerCount || 0),
                          0
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                    {summary.verdict}
                  </p>

                  <div className="bg-[var(--paper)] border border-[var(--rule)] p-4">
                    <h3 className="text-xs font-semibold text-[var(--violet-ink)] mb-2">
                      Top 3 Focus Takeaways
                    </h3>
                    <ul className="space-y-1.5 text-xs text-[var(--ink-2)] list-disc pl-4">
                      {summary.topTakeaways.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  {onOpenPassport && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={onOpenPassport}
                        className="folio-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
                      >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        Mint Verified Skill Passport
                      </button>
                    </div>
                  )}
                </section>
              )}

              {/* Evaluated Turns Rubric Progression Chart + History */}
              {turns.length > 0 && (
                <div className="space-y-4">
                  <div className="folio-card p-5">
                    <div className="flex items-center justify-between mb-3 border-b border-[var(--rule)] pb-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--ink)]">
                          Turn-by-Turn Rubric Progression (0–10)
                        </h3>
                        <p className="text-xs text-[var(--ink-2)]">
                          Live comparison of Clarity, Technical Depth, and STAR Structure across rounds
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[var(--ink-3)]">
                        {turns.length}/{TOTAL_QUESTIONS} rounds
                      </span>
                    </div>
                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={turns.map((t) => ({
                            round: `Q${t.questionNumber}`,
                            Clarity: t.clarityScore,
                            Depth: t.technicalDepthScore,
                            STAR: t.structureScore,
                          }))}
                          margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.rule} />
                          <XAxis
                            dataKey="round"
                            tick={{ fontSize: 12, fill: chartPalette.ink2 }}
                            axisLine={{ stroke: chartPalette.ink }}
                          />
                          <YAxis
                            domain={[0, 10]}
                            tick={{ fontSize: 12, fill: chartPalette.ink2 }}
                            axisLine={{ stroke: chartPalette.rule }}
                          />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend wrapperStyle={{ fontSize: '12px', color: chartPalette.ink2 }} />
                          <Bar dataKey="Clarity" fill={chartPalette.violet} />
                          <Bar dataKey="Depth" fill={chartPalette.vermilion} />
                          <Bar dataKey="STAR" fill={chartPalette.magenta} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-[var(--ink)]">
                    Session Transcript &amp; Rubrics ({turns.length}/
                    {TOTAL_QUESTIONS})
                  </h3>
                  {[...turns].reverse().map((turn) => {
                    const showIdeal = Boolean(showIdealMap[turn.questionNumber]);
                    return (
                      <article
                        key={turn.questionNumber}
                        className="folio-card p-5 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--ink-3)]">
                            Q{turn.questionNumber} · {turn.category}
                          </span>
                          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-[var(--ink-2)]">
                            <span>
                              Clarity: <strong>{turn.clarityScore}/10</strong>
                            </span>
                            <span>
                              Depth:{' '}
                              <strong>{turn.technicalDepthScore}/10</strong>
                            </span>
                            <span>
                              Structure: <strong>{turn.structureScore}/10</strong>
                            </span>
                          </div>
                        </div>

                        <p className="text-sm font-semibold text-[var(--ink)]">
                          {turn.question}
                        </p>
                        <p className="text-xs text-[var(--ink-2)] bg-[var(--paper)] border border-[var(--rule)] p-3">
                          {turn.answer}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setShowIdealMap((prev) => ({
                              ...prev,
                              [turn.questionNumber]: !showIdeal,
                            }))
                          }
                          aria-expanded={showIdeal}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--violet-ink)] hover:underline"
                        >
                          {showIdeal ? (
                            <>
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                              Hide Ideal Sample Answer
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                              View Ideal Sample Answer
                            </>
                          )}
                        </button>

                        {showIdeal && (
                          <div className="border border-[var(--ink)] bg-[var(--paper)] p-3 text-xs text-[var(--ink)] leading-relaxed">
                            {turn.idealSampleAnswer}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
