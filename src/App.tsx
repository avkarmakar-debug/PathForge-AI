import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Building2,
  Compass,
  Cpu,
  Download,
  FileCode2,
  FileJson,
  FileSearch,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import type {
  AdmissionResult,
  AgentLogEntry,
  AiExecutionMode,
  CareerRecommendationResult,
  GitHubAuditResult,
  LearningRoadmap,
  ModuleId,
  PerformancePredictionResult,
  ResumeAnalysisResult,
  StudentProfile,
  ToastItem,
  ViewPersona,
} from './types';
import {
  getFallbackRoadmap,
  INITIAL_LEARNING_ROADMAP,
  SAMPLE_STUDENTS,
} from './data/demoData';
import {
  calculateLearningProgress,
  calculateReadinessScore,
} from './utils/analytics';
import { buildSingleFileHtmlReport } from './utils/exportSnapshot';
import {
  DEFAULT_THEME_ID,
  getChartPalette,
  getThemeDefinition,
  resolveThemeId,
  THEME_STORAGE_KEY,
  type ThemeId,
} from './utils/themes';
import { AddStudentModal } from './components/AddStudentModal';
import { AdmissionAssistant } from './components/AdmissionAssistant';
import { AgentTraceDrawer } from './components/AgentTraceDrawer';
import { CareerEngine } from './components/CareerEngine';
import { CommandPalette } from './components/CommandPalette';
import { CounselorCohortView } from './components/CounselorCohortView';
import { ExportModal } from './components/ExportModal';
import { InterviewAssistant } from './components/InterviewAssistant';
import { JudgeTourOverlay } from './components/JudgeTourOverlay';
import { LearningPathGenerator } from './components/LearningPathGenerator';
import { StudentAvatar } from './components/ModulePrimitives';
import { OverviewDashboard } from './components/OverviewDashboard';
import { PerformancePrediction } from './components/PerformancePrediction';
import { ResumeAnalyzer } from './components/ResumeAnalyzer';
import { SkillPassportModal } from './components/SkillPassportModal';
import { ThemeControlPanel } from './components/ThemeControlPanel';
import { ToastStack } from './components/ToastStack';

const STORAGE_KEYS = {
  students: 'pathforge_students_v2',
  activeStudentId: 'pathforge_active_student_v2',
  roadmap: 'pathforge_roadmap_v2',
  admissions: 'pathforge_admissions_v2',
  performance: 'pathforge_performance_v2',
  resume: 'pathforge_resume_v2',
  career: 'pathforge_career_v2',
};

interface NavItem {
  id: ModuleId;
  folio: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', folio: '01', label: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'admissions', folio: '02', label: 'AI Admission Assistant', icon: GraduationCap },
  { id: 'performance', folio: '03', label: 'Performance Prediction', icon: Activity },
  { id: 'resume', folio: '04', label: 'AI Resume Analyzer', icon: FileSearch },
  { id: 'career', folio: '05', label: 'Career Engine', icon: Compass },
  { id: 'learning', folio: '06', label: 'Learning Path', icon: BookOpen },
  { id: 'interview', folio: '07', label: 'Mock Interview Coach', icon: MessageSquare },
];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      return resolveThemeId(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return DEFAULT_THEME_ID;
    }
  });
  const [themePanelOpen, setThemePanelOpen] = useState(false);

  const [students, setStudents] = useState<StudentProfile[]>(() => {
    const loaded = readJsonStorage<StudentProfile[]>(
      STORAGE_KEYS.students,
      SAMPLE_STUDENTS
    );
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : SAMPLE_STUDENTS;
  });

  const [activeStudentId, setActiveStudentId] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_KEYS.activeStudentId) ||
        SAMPLE_STUDENTS[0].id
      );
    } catch {
      return SAMPLE_STUDENTS[0].id;
    }
  });

  const [roadmap, setRoadmap] = useState<LearningRoadmap>(() =>
    readJsonStorage<LearningRoadmap>(
      STORAGE_KEYS.roadmap,
      INITIAL_LEARNING_ROADMAP
    )
  );

  const [admissionByStudent, setAdmissionByStudent] = useState<
    Record<string, AdmissionResult>
  >(() => readJsonStorage(STORAGE_KEYS.admissions, {}));

  const [performanceByStudent, setPerformanceByStudent] = useState<
    Record<string, PerformancePredictionResult>
  >(() => readJsonStorage(STORAGE_KEYS.performance, {}));

  const [resumeByStudent, setResumeByStudent] = useState<
    Record<string, ResumeAnalysisResult>
  >(() => readJsonStorage(STORAGE_KEYS.resume, {}));

  const [careerByStudent, setCareerByStudent] = useState<
    Record<string, CareerRecommendationResult>
  >(() => readJsonStorage(STORAGE_KEYS.career, {}));

  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [viewPersona, setViewPersona] = useState<ViewPersona>('student');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [showAgentDrawer, setShowAgentDrawer] = useState(false);
  const [judgeTourStep, setJudgeTourStep] = useState<number | null>(null);
  const [ghAuditByStudent, setGhAuditByStudent] = useState<
    Record<string, GitHubAuditResult>
  >({});
  const [autopilotRunning, setAutopilotRunning] = useState(false);
  const [autopilotFocusSkill, setAutopilotFocusSkill] = useState<
    string | undefined
  >(undefined);
  const [intervenedStudents, setIntervenedStudents] = useState<
    Record<string, boolean>
  >({});
  const [agentLogs, setAgentLogs] = useState<AgentLogEntry[]>([
    {
      id: 'init-1',
      timestamp: 'Just now',
      agent: 'Readiness Agent',
      title: 'Portfolio & Academic Telemetry Synced',
      detail:
        'All 7 PathForge modules initialized with baseline GPA, ATS, and skill gap vectors.',
      targetModule: 'overview',
    },
  ]);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportModalState, setExportModalState] = useState<{
    open: boolean;
    title: string;
    filename: string;
    mimeType: string;
    content: string;
    mode: 'html' | 'json';
  } | null>(null);

  const [aiMode, setAiMode] = useState<AiExecutionMode>('live');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [importedGaps, setImportedGaps] = useState<{
    role: string;
    gaps: string[];
  } | null>(null);

  const activeStudent =
    students.find((s) => s.id === activeStudentId) || students[0];
  const chartPalette = getChartPalette(themeId);
  const activeThemeDef = getThemeDefinition(themeId);

  const notify = useCallback(
    (message: string, tone: 'success' | 'info' | 'warning' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  // Sync theme attribute, meta tag, and localStorage
  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', activeThemeDef.palette.band);
    }
    try {
      if (themeId === DEFAULT_THEME_ID) {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, themeId);
      }
    } catch {
      // Ignore
    }
  }, [themeId, activeThemeDef.palette.band]);

  // Probe server health on boot to reflect Live Gemini API vs Demo Fallback Mode
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.geminiConfigured === false) {
          setAiMode('fallback');
        }
      })
      .catch(() => {
        // Keep default
      });
  }, []);

  // Global Cmd+K / Ctrl+K command palette shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
    } catch {
      // Ignore
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activeStudentId, activeStudent.id);
    } catch {
      // Ignore
    }
  }, [activeStudent.id]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.roadmap, JSON.stringify(roadmap));
    } catch {
      // Ignore
    }
  }, [roadmap]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.admissions,
        JSON.stringify(admissionByStudent)
      );
      localStorage.setItem(
        STORAGE_KEYS.performance,
        JSON.stringify(performanceByStudent)
      );
      localStorage.setItem(
        STORAGE_KEYS.resume,
        JSON.stringify(resumeByStudent)
      );
      localStorage.setItem(
        STORAGE_KEYS.career,
        JSON.stringify(careerByStudent)
      );
    } catch {
      // Ignore
    }
  }, [
    admissionByStudent,
    performanceByStudent,
    resumeByStudent,
    careerByStudent,
  ]);

  const learningProgress = calculateLearningProgress(roadmap);
  const readinessScore = calculateReadinessScore(
    activeStudent,
    activeStudent.resumeScore,
    learningProgress.percentage
  );

  const pushAgentLog = useCallback(
    (
      agent: AgentLogEntry['agent'],
      title: string,
      detail: string,
      targetModule?: ModuleId
    ) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setAgentLogs((prev) => [
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp,
          agent,
          title,
          detail,
          targetModule,
        },
        ...prev,
      ]);
    },
    []
  );

  const goToJudgeStep = useCallback((step: number | null) => {
    setJudgeTourStep(step);
    if (step === 1) {
      setShowPassportModal(false);
      setViewPersona('counselor');
    } else if (step === 2) {
      setShowPassportModal(false);
      setViewPersona('student');
      setActiveModule('overview');
    } else if (step === 3) {
      setShowPassportModal(false);
      setViewPersona('student');
      setActiveModule('interview');
    } else if (step === 4) {
      setViewPersona('student');
      setShowPassportModal(true);
    }
  }, []);

  const handleRunAutopilot = async () => {
    if (autopilotRunning) return;
    setAutopilotRunning(true);
    setShowAgentDrawer(true);

    const weakestSkills = [...activeStudent.skillMetrics]
      .sort((a, b) => a.current - b.current)
      .slice(0, 2);
    const primaryGap = weakestSkills[0]?.skill || 'System Design';
    const primaryGapScore = weakestSkills[0]?.current ?? 45;

    pushAgentLog(
      'Diagnostic Agent',
      `Scanned ${activeStudent.name}'s Telemetry`,
      `Detected top bottleneck: "${primaryGap}" (${primaryGapScore}% proficiency) and ATS score ${activeStudent.resumeScore}/100.`,
      'resume'
    );

    await new Promise((r) => setTimeout(r, 420));

    const gapList = Array.from(
      new Set([
        primaryGap,
        ...weakestSkills.map((s) => s.skill),
        ...(resumeByStudent[activeStudent.id]?.missingKeywords.slice(0, 2) || []),
      ])
    );
    const updatedRoadmap = getFallbackRoadmap(
      activeStudent.targetRole,
      gapList,
      8
    );
    setRoadmap(updatedRoadmap);
    setImportedGaps({ role: activeStudent.targetRole, gaps: gapList });

    pushAgentLog(
      'Curriculum Agent',
      `Injected "${primaryGap}" Sprint into Roadmap`,
      `Re-prioritized Week 1–2 milestones and mini-projects for ${activeStudent.targetRole} to close the gap fastest.`,
      'learning'
    );

    await new Promise((r) => setTimeout(r, 420));

    setAutopilotFocusSkill(primaryGap);
    pushAgentLog(
      'Interview Agent',
      `Queued Custom Mock Question on ${primaryGap}`,
      `Pre-loaded a targeted drill in Mock Interview Coach so ${activeStudent.name.split(' ')[0]} can defend ${primaryGap} live.`,
      'interview'
    );

    await new Promise((r) => setTimeout(r, 360));

    const projectedBoost = Math.min(98, readinessScore + 11);
    pushAgentLog(
      'Readiness Agent',
      `Projected Readiness Lift: ${readinessScore}% → ${projectedBoost}%`,
      `Completing Week 1–2 + 1 verified voice mock interview unlocks top-tier ${activeStudent.targetRole} roles.`,
      'overview'
    );

    setAutopilotRunning(false);
    notify('Closed-Loop Autopilot completed across 4 agents');
  };

  const handleCopyText = async (text: string, toastMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    notify(toastMessage);
  };

  const handleAddStudent = (newStudent: StudentProfile) => {
    setStudents((prev) => [...prev, newStudent]);
    setActiveStudentId(newStudent.id);
    notify('Student Added');
  };

  const handleUpdateResumeScore = (score: number) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === activeStudent.id
          ? { ...student, resumeScore: score }
          : student
      )
    );
  };

  const handleUpdatePredictedGpa = (predictedGpa: number) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === activeStudent.id
          ? { ...student, predictedGpa }
          : student
      )
    );
  };

  const handleSendGapsToLearningPath = (role: string, gaps: string[]) => {
    setImportedGaps({ role, gaps });
    setViewPersona('student');
    setActiveModule('learning');
    notify('Gaps Imported to Learning Path');
  };

  const handleFixProfileGaps = () => {
    const gaps = activeStudent.skillMetrics
      .filter((s) => s.target - s.current >= 10)
      .map((s) => s.skill);
    handleSendGapsToLearningPath(
      activeStudent.targetRole,
      gaps.length > 0 ? gaps : activeStudent.skills.slice(0, 3)
    );
  };

  const handleResetDemoData = () => {
    Object.values(STORAGE_KEYS).forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore
      }
    });
    setStudents(SAMPLE_STUDENTS);
    setActiveStudentId(SAMPLE_STUDENTS[0].id);
    setRoadmap(INITIAL_LEARNING_ROADMAP);
    setAdmissionByStudent({});
    setPerformanceByStudent({});
    setResumeByStudent({});
    setCareerByStudent({});
    setImportedGaps(null);
    setAutopilotFocusSkill(undefined);
    setIntervenedStudents({});
    notify('Demo data restored to defaults', 'info');
  };

  const handleOpenHtmlExport = () => {
    setExportMenuOpen(false);
    const html = buildSingleFileHtmlReport(activeStudent, roadmap);
    setExportModalState({
      open: true,
      title: 'Export Single-File HTML Report',
      filename: `pathforge-${activeStudent.id}-report.html`,
      mimeType: 'text/html',
      content: html,
      mode: 'html',
    });
  };

  const handleOpenJsonExport = () => {
    setExportMenuOpen(false);
    const backup = {
      exportedAt: new Date().toISOString(),
      activeStudentId: activeStudent.id,
      students,
      roadmap,
      admissionByStudent,
      performanceByStudent,
      resumeByStudent,
      careerByStudent,
    };
    setExportModalState({
      open: true,
      title: 'Export JSON Workspace Backup',
      filename: `pathforge-backup-${new Date().toISOString().slice(0, 10)}.json`,
      mimeType: 'application/json',
      content: JSON.stringify(backup, null, 2),
      mode: 'json',
    });
  };

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeModule) || NAV_ITEMS[0];
  const currentFolio = viewPersona === 'counselor' ? '00' : currentNav.folio;

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      {/* Folio Top Masthead Band (40px) */}
      <div className="sticky top-0 z-30 h-10 bg-[var(--band)] text-[var(--white)] border-b border-[var(--band-rule)] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <span className="font-mono text-[11px] font-medium tracking-wider tabular-nums shrink-0">
            {currentFolio}
          </span>
          <div className="inline-flex items-center whitespace-nowrap text-xs leading-none">
            <span className="font-semibold tracking-tight">pathforge</span>
            <span
              className="inline-block w-px h-3 mx-2 bg-current opacity-85"
              aria-hidden="true"
            />
            <span className="hidden sm:inline font-normal opacity-95">
              Education &amp; Career Intelligence
            </span>
          </div>
          <span className="hidden md:inline font-mono text-[11px] opacity-85 truncate">
            {viewPersona === 'counselor'
              ? 'Dean Cohort View'
              : currentNav.label}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            data-testid="ai-mode-status"
            className="hidden lg:inline font-mono text-[11px] opacity-90 whitespace-nowrap"
          >
            {aiMode === 'live' ? 'Live Gemini API' : 'Demo Fallback Mode'}
          </span>
          <span
            className="hidden lg:block w-px h-4"
            style={{ backgroundColor: 'var(--band-hairline)' }}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => setThemePanelOpen(true)}
            aria-expanded={themePanelOpen}
            data-testid="theme-panel-btn"
            className="folio-band-btn"
          >
            <span className="folio-band-glyph" aria-hidden="true" />
            <span>Themes</span>
            <span className="hidden sm:inline font-mono opacity-80">
              · {activeThemeDef.name}
            </span>
          </button>
        </div>
      </div>

      {/* Main Split Shell */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          aria-label="Primary module navigation"
          className={`hidden lg:flex lg:sticky lg:top-10 lg:h-[calc(100vh-40px)] flex-col border-r border-[var(--ink)] bg-[var(--paper-raised)] transition-all duration-200 shrink-0 ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
          }`}
        >
          <div className="h-12 flex items-center justify-between px-4 border-b border-[var(--rule)]">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2 min-w-0">
                <div className="h-6 w-6 bg-[var(--ink)] text-[var(--paper)] flex items-center justify-center shrink-0">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <span className="font-display text-sm font-semibold tracking-tight text-[var(--ink)] whitespace-nowrap">
                  PathForge AI
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 text-[var(--ink-2)] hover:bg-[var(--paper)] hover:text-[var(--ink)] transition-colors mx-auto lg:mx-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {viewPersona === 'counselor' ? (
              <button
                type="button"
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium bg-[var(--ink)] text-[var(--paper)] whitespace-nowrap"
              >
                <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!sidebarCollapsed && (
                  <span className="truncate">Cohort Early-Warning</span>
                )}
              </button>
            ) : (
              NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveModule(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap border ${
                      isActive
                        ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                        : 'text-[var(--ink-2)] border-transparent hover:border-[var(--rule)] hover:bg-[var(--paper)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {!sidebarCollapsed && (
                      <>
                        <span className="truncate flex-1 text-left">
                          {item.label}
                        </span>
                        <span className="font-mono text-[10px] opacity-70">
                          {item.folio}
                        </span>
                      </>
                    )}
                  </button>
                );
              })
            )}

            {!sidebarCollapsed && viewPersona === 'student' && (
              <div className="pt-3 mt-3 border-t border-[var(--rule)]">
                <button
                  type="button"
                  onClick={() => setShowPassportModal(true)}
                  data-testid="sidebar-passport-btn"
                  className="folio-btn-secondary w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold whitespace-nowrap"
                >
                  <QrCode className="h-3.5 w-3.5 text-[var(--violet-ink)] shrink-0" aria-hidden="true" />
                  <span>Verified Skill Passport</span>
                </button>
              </div>
            )}
          </nav>

          {/* Active Student Mini-Card pinned at bottom */}
          <div className="p-3 border-t border-[var(--rule)]">
            {sidebarCollapsed ? (
              <div className="flex justify-center">
                <StudentAvatar
                  name={activeStudent.name}
                  avatarUrl={activeStudent.avatarUrl}
                  size="sm"
                />
              </div>
            ) : (
              <div className="bg-[var(--paper)] border border-[var(--rule)] p-3 flex items-center gap-2.5">
                <StudentAvatar
                  name={activeStudent.name}
                  avatarUrl={activeStudent.avatarUrl}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-[var(--ink)] truncate">
                      {activeStudent.name}
                    </p>
                    <span className="text-[11px] font-mono tabular-nums font-semibold text-[var(--violet-ink)] shrink-0">
                      {activeStudent.gpa.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-2)] truncate">
                    {activeStudent.targetRole}
                  </p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile Drawer Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div
              className="fixed inset-0"
              style={{ backgroundColor: 'var(--scrim)' }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-50 w-72 max-w-[85vw] bg-[var(--paper-raised)] border-r border-[var(--ink)] flex flex-col h-full">
              <div className="h-12 flex items-center justify-between px-4 border-b border-[var(--ink)]">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 bg-[var(--ink)] text-[var(--paper)] flex items-center justify-center">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <span className="font-display text-sm font-semibold tracking-tight text-[var(--ink)]">
                    PathForge AI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-[var(--ink-2)] hover:bg-[var(--paper)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {viewPersona === 'counselor' ? (
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium bg-[var(--ink)] text-[var(--paper)]"
                  >
                    <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Cohort Early-Warning</span>
                  </button>
                ) : (
                  NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveModule(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors border ${
                          isActive
                            ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                            : 'text-[var(--ink-2)] border-transparent hover:bg-[var(--paper)]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="flex-1 text-left">{item.label}</span>
                        <span className="font-mono text-[11px] opacity-70">
                          {item.folio}
                        </span>
                      </button>
                    );
                  })
                )}
                {viewPersona === 'student' && (
                  <div className="pt-3 mt-3 border-t border-[var(--rule)]">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setShowPassportModal(true);
                      }}
                      className="folio-btn-secondary w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold"
                    >
                      <QrCode className="h-4 w-4 text-[var(--violet-ink)] shrink-0" aria-hidden="true" />
                      <span>Verified Skill Passport</span>
                    </button>
                  </div>
                )}
              </nav>
              <div className="p-3 border-t border-[var(--rule)]">
                <div className="bg-[var(--paper)] border border-[var(--rule)] p-3 flex items-center gap-2.5">
                  <StudentAvatar
                    name={activeStudent.name}
                    avatarUrl={activeStudent.avatarUrl}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-semibold text-[var(--ink)] truncate">
                        {activeStudent.name}
                      </p>
                      <span className="text-[11px] font-mono tabular-nums font-semibold text-[var(--violet-ink)] shrink-0">
                        {activeStudent.gpa.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--ink-2)] truncate">
                      {activeStudent.targetRole}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Workspace Sub-Header Bar */}
          <header className="h-12 bg-[var(--paper-raised)] border-b border-[var(--rule)] px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-1.5 text-[var(--ink)] hover:bg-[var(--paper)] border border-[var(--rule)]"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2 text-xs min-w-0">
                <span className="font-mono text-[var(--ink-3)] hidden sm:inline whitespace-nowrap uppercase tracking-wider">
                  {viewPersona === 'counselor' ? 'Institution' : 'Workspace'}
                </span>
                <span className="text-[var(--rule)] hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-[var(--ink)] truncate">
                  {viewPersona === 'counselor'
                    ? 'Dean Cohort View'
                    : currentNav.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Judge Spotlight Tour Trigger */}
              <button
                type="button"
                onClick={() => goToJudgeStep(1)}
                data-testid="judge-tour-btn"
                title="Launch 4-Step Judge Spotlight Tour"
                className="hidden sm:inline-flex items-center gap-1.5 h-[30px] border border-[var(--ink)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper-raised)] transition-colors whitespace-nowrap shrink-0"
              >
                <Trophy className="h-3.5 w-3.5 text-[var(--vermilion-ink)]" aria-hidden="true" />
                <span className="hidden xl:inline">Judge Tour</span>
              </button>

              {/* Student / Dean Segmented Switcher */}
              <div
                className="folio-seg-group shrink-0"
                role="group"
                aria-label="Workspace view persona"
              >
                <button
                  type="button"
                  onClick={() => setViewPersona('student')}
                  aria-pressed={viewPersona === 'student'}
                  data-testid="persona-student-btn"
                  className="folio-seg-btn"
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setViewPersona('counselor')}
                  aria-pressed={viewPersona === 'counselor'}
                  data-testid="persona-dean-btn"
                  className="folio-seg-btn"
                >
                  <Building2 className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Dean</span>
                </button>
              </div>

              {/* Agent Trace Drawer Trigger */}
              <button
                type="button"
                onClick={() => setShowAgentDrawer(true)}
                data-testid="header-agents-btn"
                title="Open Multi-Agent Autopilot Trace"
                className="inline-flex items-center gap-1.5 h-[30px] border border-[var(--ink)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper-raised)] transition-colors whitespace-nowrap shrink-0"
              >
                <Cpu className="h-3.5 w-3.5 text-[var(--violet-ink)]" aria-hidden="true" />
                <span className="hidden xl:inline">Agents</span>
                <span
                  data-testid="agents-log-count"
                  className="font-mono tabular-nums font-semibold"
                >
                  {agentLogs.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                aria-label="Open command palette"
                className="hidden lg:inline-flex items-center gap-1.5 h-[30px] border border-[var(--rule)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="h-3.5 w-3.5 text-[var(--ink-3)]" aria-hidden="true" />
                <span className="hidden xl:inline">Quick Jump</span>
                <kbd className="text-[10px] font-mono text-[var(--ink-3)]">⌘K</kbd>
              </button>

              {viewPersona === 'student' && (
                <>
                  <label htmlFor="header-student-select" className="sr-only">
                    Active student profile
                  </label>
                  <select
                    id="header-student-select"
                    value={activeStudent.id}
                    onChange={(e) => setActiveStudentId(e.target.value)}
                    className="folio-input h-[30px] px-1.5 sm:px-2.5 text-xs font-medium max-w-[132px] sm:max-w-[165px]"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setAddModalOpen(true)}
                    className="hidden sm:inline-flex items-center gap-1 h-[30px] border border-[var(--ink)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper-raised)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden md:inline">Add Student</span>
                  </button>
                </>
              )}

              {/* Export / Download Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setExportMenuOpen((o) => !o)}
                  aria-expanded={exportMenuOpen}
                  className="inline-flex items-center gap-1.5 h-[30px] border border-[var(--ink)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper-raised)] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Export</span>
                </button>

                {exportMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-56 border border-[var(--ink)] bg-[var(--paper-raised)] shadow-lg py-1 z-30">
                    <button
                      type="button"
                      onClick={handleOpenHtmlExport}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper)]"
                    >
                      <FileCode2 className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
                      Export Single-File HTML
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenJsonExport}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper)]"
                    >
                      <FileJson className="h-4 w-4 text-[var(--violet-ink)]" aria-hidden="true" />
                      Export JSON Backup
                    </button>
                    <div className="my-1 border-t border-[var(--rule)]" />
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        handleResetDemoData();
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[var(--vermilion-ink)] hover:bg-[var(--paper)]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Reset Demo Data
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Active Module Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
            {viewPersona === 'counselor' ? (
              <CounselorCohortView
                students={students}
                learningProgressPct={learningProgress.percentage}
                intervenedStudents={intervenedStudents}
                onInspectStudent={(studentId) => {
                  setActiveStudentId(studentId);
                  setViewPersona('student');
                  setActiveModule('performance');
                }}
                onSendIntervention={(student) => {
                  setIntervenedStudents((prev) => ({
                    ...prev,
                    [student.id]: true,
                  }));
                  pushAgentLog(
                    'Counselor Agent',
                    `Intervention Sent to ${student.name}`,
                    `Assigned 4-week GPA recovery plan and advisor check-in for ${student.targetRole}.`,
                    'performance'
                  );
                  notify(`AI Intervention dispatched to ${student.name}`);
                }}
                onBatchDispatch={(flagged) => {
                  const nextMap: Record<string, boolean> = {
                    ...intervenedStudents,
                  };
                  flagged.forEach((stu) => {
                    nextMap[stu.id] = true;
                  });
                  setIntervenedStudents(nextMap);
                  pushAgentLog(
                    'Counselor Agent',
                    `Batch Dispatched ${flagged.length} Intervention Plans`,
                    'Sent personalized 4-week study schedules and advisor booking links to all flagged students.',
                    'performance'
                  );
                  notify(
                    `Dispatched AI interventions to ${flagged.length} at-risk students`
                  );
                }}
              />
            ) : (
              <>
                {activeModule === 'overview' && (
                  <OverviewDashboard
                    students={students}
                    activeStudent={activeStudent}
                    onSelectStudent={setActiveStudentId}
                    onOpenAddModal={() => setAddModalOpen(true)}
                    resumeScore={activeStudent.resumeScore}
                    learningProgressPct={learningProgress.percentage}
                    onNavigateModule={setActiveModule}
                    onFixSkillGaps={handleFixProfileGaps}
                    autopilotRunning={autopilotRunning}
                    onRunAutopilot={handleRunAutopilot}
                    onOpenPassport={() => setShowPassportModal(true)}
                    chartPalette={chartPalette}
                  />
                )}

                {activeModule === 'admissions' && (
                  <AdmissionAssistant
                    activeStudent={activeStudent}
                    savedResult={admissionByStudent[activeStudent.id] || null}
                    onSaveResult={(res) =>
                      setAdmissionByStudent((prev) => ({
                        ...prev,
                        [activeStudent.id]: res,
                      }))
                    }
                    onAiModeChange={setAiMode}
                    onNotify={notify}
                    chartPalette={chartPalette}
                  />
                )}

                {activeModule === 'performance' && (
                  <PerformancePrediction
                    activeStudent={activeStudent}
                    savedResult={performanceByStudent[activeStudent.id] || null}
                    onSaveResult={(res) =>
                      setPerformanceByStudent((prev) => ({
                        ...prev,
                        [activeStudent.id]: res,
                      }))
                    }
                    onPredictedGpaSync={handleUpdatePredictedGpa}
                    onAiModeChange={setAiMode}
                    onNotify={notify}
                    chartPalette={chartPalette}
                  />
                )}

                {activeModule === 'resume' && (
                  <ResumeAnalyzer
                    activeStudent={activeStudent}
                    savedResult={resumeByStudent[activeStudent.id] || null}
                    githubAudit={ghAuditByStudent[activeStudent.id] || null}
                    onSaveResult={(res) =>
                      setResumeByStudent((prev) => ({
                        ...prev,
                        [activeStudent.id]: res,
                      }))
                    }
                    onScoreUpdated={handleUpdateResumeScore}
                    onGitHubAudited={(audit) => {
                      setGhAuditByStudent((prev) => ({
                        ...prev,
                        [activeStudent.id]: audit,
                      }));
                      pushAgentLog(
                        'Diagnostic Agent',
                        `GitHub Verified: @${audit.username} (${audit.verifiedScore}/100)`,
                        `Audited ${audit.publicRepos} public repos (${audit.topLanguages.map((l) => l.name).join(', ')}) via ${audit.source} and stamped Code-Verified badge onto Skill Passport.`,
                        'resume'
                      );
                    }}
                    onSendGapsToLearningPath={handleSendGapsToLearningPath}
                    onAiModeChange={setAiMode}
                    onNotify={notify}
                    chartPalette={chartPalette}
                  />
                )}

                {activeModule === 'career' && (
                  <CareerEngine
                    activeStudent={activeStudent}
                    savedResult={careerByStudent[activeStudent.id] || null}
                    onSaveResult={(res) =>
                      setCareerByStudent((prev) => ({
                        ...prev,
                        [activeStudent.id]: res,
                      }))
                    }
                    onBuildLearningPath={handleSendGapsToLearningPath}
                    onAiModeChange={setAiMode}
                    onNotify={notify}
                    chartPalette={chartPalette}
                  />
                )}

                {activeModule === 'learning' && (
                  <LearningPathGenerator
                    activeStudent={activeStudent}
                    roadmap={roadmap}
                    onUpdateRoadmap={setRoadmap}
                    importedGaps={importedGaps}
                    onOpenPassport={() => setShowPassportModal(true)}
                    onAiModeChange={setAiMode}
                    onNotify={notify}
                  />
                )}

                {activeModule === 'interview' && (
                  <InterviewAssistant
                    activeStudent={activeStudent}
                    autopilotFocusSkill={autopilotFocusSkill}
                    onClearAutopilotFocus={() => setAutopilotFocusSkill(undefined)}
                    onOpenPassport={() => setShowPassportModal(true)}
                    onAiModeChange={setAiMode}
                    onNotify={notify}
                    chartPalette={chartPalette}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <ThemeControlPanel
        open={themePanelOpen}
        activeThemeId={themeId}
        onSelectTheme={(id) => {
          setThemeId(id);
          notify(`Theme switched to ${getThemeDefinition(id).name}`, 'info');
        }}
        onResetTheme={() => {
          setThemeId(DEFAULT_THEME_ID);
          notify('Theme reset to Lavender Press', 'info');
        }}
        onClose={() => setThemePanelOpen(false)}
      />

      <AddStudentModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddStudent={handleAddStudent}
      />

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        students={students}
        activeStudentId={activeStudent.id}
        onSelectModule={(mod) => {
          setViewPersona('student');
          setActiveModule(mod);
        }}
        onSelectStudent={setActiveStudentId}
        onOpenAddStudent={() => setAddModalOpen(true)}
        onExportHtml={handleOpenHtmlExport}
        onFixSkillGaps={handleFixProfileGaps}
      />

      <AgentTraceDrawer
        open={showAgentDrawer}
        onClose={() => setShowAgentDrawer(false)}
        activeStudent={activeStudent}
        agentLogs={agentLogs}
        autopilotRunning={autopilotRunning}
        onRunAutopilot={handleRunAutopilot}
        onInspectModule={(mod) => {
          setViewPersona('student');
          setActiveModule(mod);
          setShowAgentDrawer(false);
        }}
      />

      <SkillPassportModal
        open={showPassportModal}
        onClose={() => setShowPassportModal(false)}
        student={activeStudent}
        readinessScore={readinessScore}
        roadmapProgressPct={learningProgress.percentage}
        githubAudit={ghAuditByStudent[activeStudent.id] || null}
        onCopyVerificationLink={(url) =>
          handleCopyText(url, 'Verification link copied to clipboard')
        }
        onExportHtml={() => {
          setShowPassportModal(false);
          handleOpenHtmlExport();
        }}
      />

      {exportModalState && (
        <ExportModal
          open={exportModalState.open}
          onClose={() => setExportModalState(null)}
          title={exportModalState.title}
          filename={exportModalState.filename}
          mimeType={exportModalState.mimeType}
          content={exportModalState.content}
          mode={exportModalState.mode}
          onCopied={() => notify('Copied to Clipboard')}
          onDownloaded={() => notify('Backup Exported')}
        />
      )}

      <JudgeTourOverlay
        step={judgeTourStep}
        onSelectStep={goToJudgeStep}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
    </div>
  );
}
