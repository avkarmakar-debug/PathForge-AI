import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Compass,
  LayoutDashboard,
  GraduationCap,
  TrendingUp,
  FileSearch,
  Briefcase,
  Map,
  MessageSquareCode,
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  Code2,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  ArrowRight,
  Send,
  Sliders,
  Key,
  Menu,
  X,
  BookOpen,
  Video,
  FileText,
  GitBranch,
  Award,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Radar as RadarIcon,
  UserPlus,
  Database,
  Play,
  RefreshCw,
  ShieldCheck,
  Clock,
  DollarSign,
  Globe,
  Lightbulb,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Activity,
  Users,
  Building2,
  Upload,
  Eye,
  Edit3,
  QrCode,
  Zap,
  Cpu,
  Share2,
  Layers,
  Terminal,
  Languages,
  Focus,
  Calculator,
  Trophy,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis as RadialAngleAxis,
} from 'recharts';

// ============================================================================
// 1. TYPE DEFINITIONS
// ============================================================================

type ModuleId =
  | 'overview'
  | 'admission'
  | 'performance'
  | 'resume'
  | 'career'
  | 'roadmap'
  | 'interview';

type ViewPersona = 'student' | 'counselor';
type CounselorLang = 'en' | 'hi' | 'es';

interface GitHubAuditResult {
  username: string;
  avatarUrl?: string;
  publicRepos: number;
  followers: number;
  topLanguages: { name: string; count: number }[];
  recentRepos: { name: string; language: string; stars: number; url: string }[];
  verifiedScore: number;
  source: 'Live GitHub API' | 'Demo Proof-of-Work';
}

interface SkillItem {
  name: string;
  level: number;
  benchmark: number;
}

interface StudentProfile {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  major: string;
  semester: number;
  gpa: number;
  attendance: number;
  targetRole: string;
  skills: SkillItem[];
  semesterGpas: number[];
  semesterAttendance: number[];
  assignmentAvg: number;
  midtermAvg: number;
  studyHours: number;
  backlogs: number;
  interests: string[];
  workStyle: 'Remote' | 'Hybrid' | 'High-Growth Startup' | 'Enterprise R&D';
  testScores: string;
  budgetUsd: number;
  preferredCountries: string;
  targetDegree: string;
  extracurriculars: string;
}

interface AdmissionProgram {
  tier: 'Reach' | 'Target' | 'Safe';
  universityName: string;
  programTitle: string;
  country: string;
  admissionProbability: number;
  estimatedTuition: string;
  deadline: string;
  scholarship: string;
  whyYouMatch: string;
}

interface AdmissionChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface PerformanceForecast {
  predictedGPA: number;
  riskLevel: 'Low' | 'Moderate' | 'High';
  confidenceScore: number;
  atRiskSubjects: {
    subject: string;
    riskReason: string;
    currentProjectedGrade: string;
  }[];
  primaryDrivers: {
    factor: string;
    impact: 'Positive' | 'Negative';
    detail: string;
  }[];
  fourWeekInterventionPlan: {
    week: number;
    focusGoal: string;
    dailyHabit: string;
    measurableTarget: string;
  }[];
}

interface ResumeAnalysis {
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  sectionCritiques: {
    section: 'Summary' | 'Experience' | 'Projects' | 'Skills';
    score: number;
    feedback: string;
  }[];
  bulletRewrites: {
    before: string;
    after: string;
    impactNote: string;
  }[];
}

interface CareerPath {
  id: string;
  roleTitle: string;
  matchPercentage: number;
  salaryRange: string;
  baseSalaryMidUsd: number;
  marketDemand: 'Surging' | 'High' | 'Stable';
  timeToReadiness: string;
  dayInTheLife: string;
  matchedSkills: string[];
  skillGaps: string[];
}

interface RoadmapWeek {
  weekNumber: number;
  milestoneTitle: string;
  coreTopics: string[];
  handsOnMiniProject: {
    title: string;
    deliverable: string;
  };
  recommendedResources: {
    title: string;
    type: 'Course' | 'Docs' | 'Video' | 'Repo';
  }[];
}

interface VoiceMetrics {
  wpm: number;
  fillerCount: number;
  durationSec: number;
}

interface InterviewEvaluation {
  clarity: number;
  technicalDepth: number;
  structureStar: number;
  strengths: string[];
  areasToImprove: string[];
  idealSampleAnswer: string;
}

interface InterviewQA {
  questionNumber: number;
  question: string;
  userAnswer: string;
  voiceMetrics?: VoiceMetrics;
  evaluation: InterviewEvaluation | null;
}

interface AgentLogEntry {
  id: string;
  timestamp: string;
  agent: 'Diagnostic Agent' | 'Curriculum Agent' | 'Interview Agent' | 'Readiness Agent' | 'Counselor Agent';
  title: string;
  detail: string;
  targetModule?: ModuleId;
}

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

// ============================================================================
// 2. PRE-LOADED DEMO DATA & STUDENT PERSONAS
// ============================================================================

const INITIAL_STUDENTS: StudentProfile[] = [
  {
    id: 'stu-aarav',
    name: 'Aarav Sharma',
    initials: 'AS',
    avatarColor: 'bg-indigo-600',
    major: 'B.Tech Computer Science',
    semester: 6,
    gpa: 3.82,
    attendance: 91,
    targetRole: 'Full-Stack AI Engineer',
    skills: [
      { name: 'React', level: 85, benchmark: 85 },
      { name: 'TypeScript', level: 80, benchmark: 85 },
      { name: 'Python', level: 78, benchmark: 85 },
      { name: 'System Design', level: 45, benchmark: 80 },
      { name: 'Docker/Cloud', level: 40, benchmark: 78 },
      { name: 'SQL', level: 75, benchmark: 80 },
    ],
    semesterGpas: [3.5, 3.6, 3.7, 3.75, 3.82],
    semesterAttendance: [86, 88, 89, 90, 91],
    assignmentAvg: 92,
    midtermAvg: 88,
    studyHours: 22,
    backlogs: 0,
    interests: ['LLM Applications', 'Distributed Systems', 'Developer Tools'],
    workStyle: 'High-Growth Startup',
    testScores: 'GRE 324 (Q167/V157), IELTS 8.0',
    budgetUsd: 45000,
    preferredCountries: 'USA, Germany, Canada',
    targetDegree: 'M.S. in Computer Science / AI',
    extracurriculars: 'Google Developer Student Club Lead, 2x National Hackathon Winner, Open-source contributor to LangChain ecosystem.',
  },
  {
    id: 'stu-maya',
    name: 'Maya Lin',
    initials: 'ML',
    avatarColor: 'bg-emerald-600',
    major: 'B.S. Data Science & Economics',
    semester: 5,
    gpa: 3.55,
    attendance: 84,
    targetRole: 'Machine Learning Product Analyst',
    skills: [
      { name: 'Python/Pandas', level: 88, benchmark: 85 },
      { name: 'SQL', level: 85, benchmark: 88 },
      { name: 'Statistics', level: 82, benchmark: 85 },
      { name: 'Tableau', level: 75, benchmark: 80 },
      { name: 'MLOps', level: 35, benchmark: 75 },
      { name: 'A/B Testing', level: 50, benchmark: 85 },
    ],
    semesterGpas: [3.3, 3.4, 3.45, 3.55],
    semesterAttendance: [80, 82, 83, 84],
    assignmentAvg: 86,
    midtermAvg: 81,
    studyHours: 18,
    backlogs: 0,
    interests: ['Product Experimentation', 'Causal Inference', 'FinTech Analytics'],
    workStyle: 'Hybrid',
    testScores: 'GRE 318 (Q163/V155), TOEFL 108',
    budgetUsd: 50000,
    preferredCountries: 'USA, UK, Singapore',
    targetDegree: 'M.S. in Data Science / Business Analytics',
    extracurriculars: 'Undergraduate Research Assistant in Behavioral Economics, Women in Data Science Campus Organizer, FinTech Case Competition Finalist.',
  },
  {
    id: 'stu-liam',
    name: "Liam O'Connor",
    initials: 'LO',
    avatarColor: 'bg-amber-600',
    major: 'B.Eng Robotics & Embedded Systems',
    semester: 7,
    gpa: 3.18,
    attendance: 72,
    targetRole: 'Embedded Firmware Engineer',
    skills: [
      { name: 'C/C++', level: 82, benchmark: 90 },
      { name: 'Microcontrollers', level: 80, benchmark: 85 },
      { name: 'RTOS', level: 50, benchmark: 82 },
      { name: 'Linux Kernel', level: 42, benchmark: 78 },
      { name: 'PCB Design', level: 68, benchmark: 75 },
      { name: 'Python', level: 65, benchmark: 70 },
    ],
    semesterGpas: [3.6, 3.5, 3.35, 3.25, 3.18],
    semesterAttendance: [88, 84, 79, 75, 72],
    assignmentAvg: 71,
    midtermAvg: 68,
    studyHours: 11,
    backlogs: 1,
    interests: ['Autonomous Drones', 'Edge AI Firmware', 'Low-Power IoT'],
    workStyle: 'Enterprise R&D',
    testScores: 'GRE 310 (Q160/V150), IELTS 7.5',
    budgetUsd: 35000,
    preferredCountries: 'Germany, Netherlands, UK',
    targetDegree: 'M.Sc. in Embedded Systems / Robotics',
    extracurriculars: 'Formula Student Electric Telemetry Lead, Autonomous Rover Club Hardware Maintainer.',
  },
];

const SAMPLE_RESUMES: Record<string, string> = {
  'stu-aarav': `AARAV SHARMA
B.Tech Computer Science (Expected 2027) | GPA: 3.82/4.0 | github.com/aaravsharma

SUMMARY
Computer Science undergraduate focused on full-stack web apps and applied AI workflows. Experienced with React, TypeScript, and Python backend services.

EXPERIENCE
Software Engineering Intern — NovaStack Labs (May 2026 – Aug 2026)
- Worked on the customer analytics dashboard using React and TypeScript.
- Helped integrate an LLM search bar using Python FastAPI and PostgreSQL.
- Fixed bugs in the REST API and wrote unit tests for core endpoints.

PROJECTS
CampusGPT Assistant (React, Python, SQL)
- Built a chatbot for university students to search course syllabi and exam dates.
- Used vector embeddings to improve search relevance across PDF documents.

CodePulse Issue Tracker (TypeScript, Node.js, PostgreSQL)
- Created a kanban board with real-time updates and role-based access control.

SKILLS
Languages: TypeScript, JavaScript, Python, SQL, C++
Frameworks: React, Next.js, FastAPI, Express, Tailwind CSS
Tools: Git, PostgreSQL, Postman, Basic Docker`,

  'stu-maya': `MAYA LIN
B.S. Data Science & Economics (Expected 2027) | GPA: 3.55/4.0 | linkedin.com/in/mayalin

SUMMARY
Analytical Data Science and Economics student passionate about translating user behavior data into product decisions using Python, SQL, and Tableau.

EXPERIENCE
Data Analytics Intern — FinPulse Payments (Jun 2026 – Aug 2026)
- Created weekly Tableau dashboards tracking merchant retention and checkout drop-off.
- Wrote SQL queries to pull transaction datasets for the product management team.
- Assisted senior analysts with a pricing experiment review.

PROJECTS
ChurnSight Predictor (Python, Pandas, Scikit-Learn)
- Trained a gradient boosted classifier on 50,000 telecom records to flag high-risk churn cohorts.
- Built visual feature importance summaries for non-technical stakeholders.

SKILLS
Languages: Python (Pandas, NumPy, Scikit-Learn), SQL, R
BI & Stats: Tableau, Hypothesis Testing, Regression Modeling, Excel`,

  'stu-liam': `LIAM O'CONNOR
B.Eng Robotics & Embedded Systems (Expected 2027) | GPA: 3.18/4.0 | github.com/liam-embedded

SUMMARY
Robotics and Embedded Systems engineering student with hands-on experience in C/C++, STM32 microcontrollers, and sensor telemetry hardware.

EXPERIENCE
Firmware Intern — AeroSense Robotics (May 2026 – Jul 2026)
- Wrote C drivers for IMU and barometer sensors over SPI and I2C buses.
- Debugged UART communication timing issues using an oscilloscope and logic analyzer.
- Helped test battery management boards during field trials.

PROJECTS
Autonomous Quadcopter Flight Telemetry (C++, STM32, KiCad)
- Designed a 4-layer telemetry PCB and wrote firmware to stream sensor packets at 100Hz.

SKILLS
Languages: C, C++, Python
Hardware & Tools: STM32, ESP32, SPI/I2C/CAN, KiCad PCB Design, FreeRTOS basics, Oscilloscope`,
};

const SAMPLE_JDS: Record<string, { title: string; jd: string }> = {
  'stu-aarav': {
    title: 'Full-Stack AI Engineer',
    jd: `We are seeking a Full-Stack AI Engineer to design and ship production LLM-powered web applications.
Requirements:
- Strong proficiency in React, TypeScript, and Python (FastAPI or similar).
- Hands-on experience with RAG pipelines, prompt evaluation, and structured LLM outputs.
- Familiarity with Docker, CI/CD pipelines, Kubernetes or AWS/GCP cloud deployment.
- Understanding of distributed system design, Redis caching, and PostgreSQL performance tuning.
- Track record of shipping measurable latency or conversion improvements.`,
  },
  'stu-maya': {
    title: 'Machine Learning Product Analyst',
    jd: `Join our Growth & ML Product team to measure, experiment, and optimize recommendation models.
Requirements:
- Expert SQL and Python (Pandas, Statsmodels, Scikit-Learn) for large-scale funnel analysis.
- Deep knowledge of A/B testing, power analysis, CUPED, and causal inference.
- Experience monitoring ML model drift and collaborating with MLOps pipelines (MLflow, Airflow, dbt).
- Strong storytelling with Tableau or Looker to influence executive roadmap decisions.`,
  },
  'stu-liam': {
    title: 'Embedded Firmware Engineer',
    jd: `Build reliable real-time firmware for next-generation autonomous robotics platforms.
Requirements:
- Strong modern C and C++17/20 for bare-metal and FreeRTOS / Zephyr RTOS targets.
- Experience with Embedded Linux kernel modules, device trees, and Yocto builds.
- Proficiency in CAN-FD, SPI, I2C, DMA, and hardware-in-the-loop automated testing.
- Strong debugging skills with JTAG/SWD, logic analyzers, and power profiling.`,
  },
};

const WEAK_VERBS = ['worked on', 'helped', 'assisted', 'fixed bugs', 'wrote', 'used', 'created'];

// ============================================================================
// 3. GEMINI API LAYER + DETERMINISTIC FALLBACK GENERATORS
// ============================================================================

const STORAGE_PREFIX = 'pathforge_';

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe or quota exceeded
  }
}

async function callGeminiStructured<T>(
  apiKey: string,
  prompt: string,
  responseSchema: Record<string, unknown>,
  fallbackFn: () => T
): Promise<{ data: T; live: boolean }> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    await new Promise((r) => setTimeout(r, 600));
    return { data: fallbackFn(), live: false };
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        trimmedKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema,
            temperature: 0.4,
          },
        }),
      }
    );

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini payload');
    return { data: JSON.parse(text) as T, live: true };
  } catch {
    await new Promise((r) => setTimeout(r, 450));
    return { data: fallbackFn(), live: false };
  }
}

async function callGeminiChat(
  apiKey: string,
  systemContext: string,
  userMessage: string,
  fallbackReply: string
): Promise<{ text: string; live: boolean }> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    await new Promise((r) => setTimeout(r, 450));
    return { text: fallbackReply, live: false };
  }
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        trimmedKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemContext }] },
          contents: [{ role: 'user', parts: [{ text: userMessage }] }],
          generationConfig: { temperature: 0.5 },
        }),
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty chat response');
    return { text, live: true };
  } catch {
    await new Promise((r) => setTimeout(r, 380));
    return { text: fallbackReply, live: false };
  }
}

function parseTuitionNumber(tuitionStr: string): number {
  const cleaned = tuitionStr.replace(/,/g, '');
  const m = cleaned.match(/\d+/);
  return m ? parseInt(m[0], 10) : 25000;
}

async function fetchGitHubAudit(username: string): Promise<GitHubAuditResult> {
  const clean = username.trim().replace(/^@/, '');
  if (!clean) {
    return {
      username: 'aarav-dev',
      publicRepos: 18,
      followers: 42,
      topLanguages: [
        { name: 'TypeScript', count: 8 },
        { name: 'Python', count: 6 },
        { name: 'SQL', count: 3 },
      ],
      recentRepos: [
        { name: 'campus-rag-assistant', language: 'TypeScript', stars: 24, url: 'https://github.com' },
        { name: 'fastapi-vector-bench', language: 'Python', stars: 15, url: 'https://github.com' },
        { name: 'distributed-kv-store', language: 'TypeScript', stars: 11, url: 'https://github.com' },
      ],
      verifiedScore: 89,
      source: 'Demo Proof-of-Work',
    };
  }
  try {
    const [uRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`),
      fetch(`https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=8`),
    ]);
    if (!uRes.ok || !rRes.ok) throw new Error('GitHub API limit');
    const user = await uRes.json();
    const repos: any[] = await rRes.json();
    const langCounts: Record<string, number> = {};
    repos.forEach((r) => {
      if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
    });
    const topLanguages = Object.entries(langCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({ name, count }));
    const recentRepos = repos.slice(0, 3).map((r) => ({
      name: r.name || 'repo',
      language: r.language || 'Code',
      stars: Number(r.stargazers_count || 0),
      url: r.html_url || `https://github.com/${clean}`,
    }));
    const score = Math.min(98, Math.max(68, 70 + Math.min(20, Number(user.public_repos || 0)) + Math.min(8, topLanguages.length * 2)));
    return {
      username: user.login || clean,
      avatarUrl: user.avatar_url,
      publicRepos: Number(user.public_repos || repos.length),
      followers: Number(user.followers || 0),
      topLanguages: topLanguages.length ? topLanguages : [{ name: 'Multi-Language', count: 1 }],
      recentRepos,
      verifiedScore: score,
      source: 'Live GitHub API',
    };
  } catch {
    return {
      username: clean,
      publicRepos: 14,
      followers: 29,
      topLanguages: [
        { name: 'TypeScript', count: 6 },
        { name: 'Python', count: 5 },
        { name: 'C++', count: 2 },
      ],
      recentRepos: [
        { name: `${clean}-ai-platform`, language: 'TypeScript', stars: 19, url: `https://github.com/${clean}` },
        { name: 'ml-eval-harness', language: 'Python', stars: 12, url: `https://github.com/${clean}` },
        { name: 'cloud-docker-starter', language: 'Shell', stars: 7, url: `https://github.com/${clean}` },
      ],
      verifiedScore: 86,
      source: 'Demo Proof-of-Work',
    };
  }
}

// --- Deterministic High-Realism Fallbacks ---

function buildFallbackAdmissions(student: StudentProfile, budget: number, field: string): AdmissionProgram[] {
  const gpaBoost = student.gpa >= 3.7 ? 8 : student.gpa >= 3.4 ? 0 : -10;
  const fieldLabel = field || student.targetDegree;
  return [
    {
      tier: 'Reach',
      universityName: 'ETH Zurich',
      programTitle: fieldLabel,
      country: 'Switzerland',
      admissionProbability: Math.max(12, Math.min(42, 24 + gpaBoost)),
      estimatedTuition: '$1,800 / yr',
      deadline: 'Dec 15, 2026',
      scholarship: 'Excellence Scholarship & Opportunity Programme (ESOP)',
      whyYouMatch: `Strong quantitative foundation (${student.gpa.toFixed(2)} GPA) and applied project depth align with ETH's research-heavy curriculum.`,
    },
    {
      tier: 'Reach',
      universityName: 'Carnegie Mellon University',
      programTitle: fieldLabel,
      country: 'USA',
      admissionProbability: Math.max(10, Math.min(38, 20 + gpaBoost)),
      estimatedTuition: '$54,000 / yr',
      deadline: 'Dec 10, 2026',
      scholarship: 'Graduate Research Assistantship (GRA) & Merit Fellowship',
      whyYouMatch: `Leadership in ${student.extracurriculars.split(',')[0] || 'technical projects'} stands out for CMU's applied engineering cohorts.`,
    },
    {
      tier: 'Target',
      universityName: 'Technical University of Munich (TUM)',
      programTitle: fieldLabel,
      country: 'Germany',
      admissionProbability: Math.max(40, Math.min(78, 62 + gpaBoost)),
      estimatedTuition: '$6,500 / yr',
      deadline: 'May 31, 2027',
      scholarship: 'DAAD Study Scholarship & Deutschlandstipendium',
      whyYouMatch: `Well within your $${budget.toLocaleString()} annual budget with strong industry ties in ${student.targetRole}.`,
    },
    {
      tier: 'Target',
      universityName: 'University of Toronto',
      programTitle: fieldLabel,
      country: 'Canada',
      admissionProbability: Math.max(38, Math.min(74, 56 + gpaBoost)),
      estimatedTuition: '$38,500 / yr',
      deadline: 'Jan 15, 2027',
      scholarship: 'Vector Scholarship in AI / Ontario Graduate Scholarship',
      whyYouMatch: `Your profile (${student.major}) directly matches UofT's applied capstone track and co-op placement network.`,
    },
    {
      tier: 'Safe',
      universityName: 'Arizona State University',
      programTitle: fieldLabel,
      country: 'USA',
      admissionProbability: Math.max(72, Math.min(95, 86 + Math.floor(gpaBoost / 2))),
      estimatedTuition: '$31,200 / yr',
      deadline: 'Mar 01, 2027',
      scholarship: 'Fulton Engineering Merit Award ($8,000/yr)',
      whyYouMatch: `High admission certainty, flexible specialization electives, and strong ROI for ${student.targetRole} placements.`,
    },
    {
      tier: 'Safe',
      universityName: 'RWTH Aachen University',
      programTitle: fieldLabel,
      country: 'Germany',
      admissionProbability: Math.max(68, Math.min(92, 82 + Math.floor(gpaBoost / 2))),
      estimatedTuition: '$800 / yr (Semester Fee)',
      deadline: 'Mar 01, 2027',
      scholarship: 'RWTH Education Fund Stipend',
      whyYouMatch: `Near-zero tuition keeps costs far below your $${budget.toLocaleString()} cap while offering top European engineering labs.`,
    },
  ];
}

function computeHeuristicGPA(
  attendance: number,
  assignments: number,
  midterms: number,
  studyHours: number,
  backlogs: number
): number {
  const raw =
    (attendance / 100) * 0.75 +
    (assignments / 100) * 1.15 +
    (midterms / 100) * 1.6 +
    Math.min(studyHours, 30) * 0.02 -
    backlogs * 0.22;
  return Number(Math.max(1.8, Math.min(4.0, raw)).toFixed(2));
}

function buildFallbackForecast(
  student: StudentProfile,
  attendance: number,
  assignments: number,
  midterms: number,
  studyHours: number,
  backlogs: number
): PerformanceForecast {
  const predictedGPA = computeHeuristicGPA(attendance, assignments, midterms, studyHours, backlogs);
  const riskLevel: 'Low' | 'Moderate' | 'High' =
    predictedGPA >= 3.5 && backlogs === 0 ? 'Low' : predictedGPA >= 3.15 ? 'Moderate' : 'High';

  const subjects =
    student.id === 'stu-maya'
      ? ['Experimental Design & Causal Inference', 'Production MLOps Systems', 'Econometric Forecasting']
      : student.id === 'stu-liam'
      ? ['Real-Time Operating Systems (RTOS)', 'Embedded Linux Kernel Dev', 'Control Systems Theory']
      : ['Distributed Systems Architecture', 'Cloud Infrastructure & DevOps', 'Advanced Algorithms'];

  return {
    predictedGPA,
    riskLevel,
    confidenceScore: Math.min(96, Math.max(76, 84 + Math.round((attendance - 70) / 4))),
    atRiskSubjects: [
      {
        subject: subjects[0],
        riskReason:
          midterms < 75
            ? `Midterm average (${midterms}%) indicates conceptual gaps before finals.`
            : `High weighting on upcoming capstone design review.`,
        currentProjectedGrade: predictedGPA >= 3.6 ? 'A-' : predictedGPA >= 3.2 ? 'B' : 'C+',
      },
      {
        subject: subjects[1],
        riskReason:
          attendance < 80
            ? `Attendance at ${attendance}% risks missing key lab walkthroughs.`
            : `Lab deliverables require consistent ${studyHours}+ hrs/week pacing.`,
        currentProjectedGrade: predictedGPA >= 3.5 ? 'B+' : predictedGPA >= 3.1 ? 'B-' : 'C',
      },
    ],
    primaryDrivers: [
      {
        factor: `Attendance Rate (${attendance}%)`,
        impact: attendance >= 85 ? 'Positive' : 'Negative',
        detail:
          attendance >= 85
            ? 'Consistent lecture participation correlates with +0.22 GPA stability.'
            : 'Falling below 80% attendance increases exam variance and missed lab credit.',
      },
      {
        factor: `Midterm Performance (${midterms}%)`,
        impact: midterms >= 80 ? 'Positive' : 'Negative',
        detail:
          midterms >= 80
            ? 'Strong midterm mastery cushions final exam weighting.'
            : 'Midterm score below 80% is the largest drag on projected GPA.',
      },
      {
        factor: `Weekly Self-Study (${studyHours} hrs/wk)`,
        impact: studyHours >= 16 ? 'Positive' : 'Negative',
        detail:
          studyHours >= 16
            ? 'Dedicated deep-work blocks support active recall and lab completion.'
            : 'Increasing focused study to 16–20 hrs/wk can lift projected GPA by +0.25.',
      },
    ],
    fourWeekInterventionPlan: [
      {
        week: 1,
        focusGoal: `Audit weak concepts in ${subjects[0]}`,
        dailyHabit: '45-min active recall flashcards + review 2 past midterm problems daily',
        measurableTarget: 'Score >= 85% on Week 1 timed diagnostic quiz',
      },
      {
        week: 2,
        focusGoal: 'Eliminate assignment backlog & lock lab credit',
        dailyHabit: 'Attend 100% of lectures and spend 60 mins on hands-on lab prep',
        measurableTarget: 'Submit all pending labs 48 hours ahead of deadline',
      },
      {
        week: 3,
        focusGoal: `Deep practice on ${subjects[1]} & office hours`,
        dailyHabit: '2 focused Pomodoro sprints (90 mins) on high-weight exam topics',
        measurableTarget: 'Resolve top 5 conceptual blockers with TA/professor',
      },
      {
        week: 4,
        focusGoal: 'Full-length timed mock exams & error log',
        dailyHabit: 'Simulate 1 timed paper every 2 days and maintain an error-correction sheet',
        measurableTarget: `Hit >= ${Math.min(95, midterms + 10)}% average on final mock set`,
      },
    ],
  };
}

function buildFallbackResumeAnalysis(
  student: StudentProfile,
  resumeText: string,
  jdText: string
): ResumeAnalysis {
  const lowerRes = resumeText.toLowerCase();
  const lowerJd = jdText.toLowerCase();

  const candidateKeywords =
    student.id === 'stu-maya'
      ? ['Python', 'SQL', 'Tableau', 'Scikit-Learn', 'A/B Testing', 'Causal Inference', 'MLOps', 'MLflow', 'dbt', 'CUPED']
      : student.id === 'stu-liam'
      ? ['C/C++', 'STM32', 'SPI', 'I2C', 'FreeRTOS', 'Zephyr RTOS', 'Linux Kernel', 'Yocto', 'CAN-FD', 'DMA']
      : ['React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'RAG', 'Docker', 'Kubernetes', 'Redis', 'System Design'];

  const matched = candidateKeywords.filter((k) => lowerRes.includes(k.toLowerCase().split('/')[0]));
  const missing = candidateKeywords.filter(
    (k) => !lowerRes.includes(k.toLowerCase().split('/')[0]) && (lowerJd.includes(k.toLowerCase().split(' ')[0]) || true)
  );

  const safeMatched = matched.length > 0 ? matched : candidateKeywords.slice(0, 4);
  const safeMissing = missing.length > 0 ? missing.slice(0, 5) : candidateKeywords.slice(5);
  const atsScore = Math.min(94, Math.max(54, Math.round(48 + (safeMatched.length / candidateKeywords.length) * 46)));

  return {
    atsScore,
    matchedKeywords: safeMatched,
    missingKeywords: safeMissing,
    sectionCritiques: [
      {
        section: 'Summary',
        score: Math.min(95, atsScore + 4),
        feedback: 'Clear role positioning, but add 1 quantified flagship outcome (e.g., latency cut or users served) in the opening line.',
      },
      {
        section: 'Experience',
        score: Math.max(55, atsScore - 6),
        feedback: 'Action verbs like "Worked on" and "Helped" dilute ownership. Replace with XYZ metrics (Accomplished X as measured by Y by doing Z).',
      },
      {
        section: 'Projects',
        score: Math.min(92, atsScore + 6),
        feedback: 'Strong technical stack alignment. Include scale metrics (dataset size, requests/sec, or accuracy delta) for each project.',
      },
      {
        section: 'Skills',
        score: Math.max(58, atsScore - 2),
        feedback: `Good core coverage, but explicitly surface missing JD keywords (${safeMissing.slice(0, 3).join(', ')}) once you build mini-projects with them.`,
      },
    ],
    bulletRewrites: [
      {
        before: 'Worked on the customer analytics dashboard using React and TypeScript.',
        after: 'Architected a modular React/TypeScript analytics dashboard serving 1,400+ weekly active users, cutting initial render latency by 38% via memoized virtualization.',
        impactNote: 'Adds scale (1,400+ WAU) + concrete performance delta (38%).',
      },
      {
        before: 'Helped integrate an LLM search bar using Python FastAPI and PostgreSQL.',
        after: 'Engineered a hybrid RAG search service (FastAPI + pgvector) across 25,000 docs, lifting top-3 retrieval precision from 64% to 89% at <420ms p95 latency.',
        impactNote: 'Replaces passive "Helped" with measurable accuracy & latency benchmarks.',
      },
      {
        before: 'Fixed bugs in the REST API and wrote unit tests for core endpoints.',
        after: 'Resolved 19 production API edge-case defects and expanded automated PyTest coverage from 42% to 88%, reducing post-release regressions by 60%.',
        impactNote: 'Quantifies engineering rigor and reliability outcome.',
      },
    ],
  };
}

function buildFallbackCareers(student: StudentProfile): CareerPath[] {
  const topSkills = student.skills.filter((s) => s.level >= 70).map((s) => s.name);
  const weakSkills = student.skills.filter((s) => s.level < 70).map((s) => s.name);

  if (student.id === 'stu-maya') {
    return [
      {
        id: 'car-1',
        roleTitle: 'Machine Learning Product Analyst',
        matchPercentage: 92,
        salaryRange: '$115k – $155k',
        baseSalaryMidUsd: 135000,
        marketDemand: 'Surging',
        timeToReadiness: '6–8 Weeks',
        dayInTheLife: 'Design randomized experiments, audit ranking model lift in SQL/Python, and present product roadmap trade-offs to PMs.',
        matchedSkills: topSkills.length ? topSkills : ['Python/Pandas', 'SQL', 'Statistics'],
        skillGaps: ['A/B Testing', 'MLOps', 'Causal Inference'],
      },
      {
        id: 'car-2',
        roleTitle: 'Applied Data Scientist (Growth)',
        matchPercentage: 87,
        salaryRange: '$125k – $170k',
        baseSalaryMidUsd: 147500,
        marketDemand: 'High',
        timeToReadiness: '8–10 Weeks',
        dayInTheLife: 'Build propensity and churn models, automate feature pipelines, and quantify revenue impact of growth launches.',
        matchedSkills: ['Python/Pandas', 'SQL', 'Statistics'],
        skillGaps: ['MLOps', 'dbt / Airflow', 'A/B Testing'],
      },
      {
        id: 'car-3',
        roleTitle: 'Analytics Engineer',
        matchPercentage: 81,
        salaryRange: '$110k – $145k',
        baseSalaryMidUsd: 127500,
        marketDemand: 'High',
        timeToReadiness: '6 Weeks',
        dayInTheLife: 'Transform raw warehouse events into clean, tested semantic models powering company-wide BI dashboards.',
        matchedSkills: ['SQL', 'Python/Pandas', 'Tableau'],
        skillGaps: ['dbt / Airflow', 'CI/CD for Data'],
      },
      {
        id: 'car-4',
        roleTitle: 'Quantitative UX Researcher',
        matchPercentage: 76,
        salaryRange: '$105k – $140k',
        baseSalaryMidUsd: 122500,
        marketDemand: 'Stable',
        timeToReadiness: '5 Weeks',
        dayInTheLife: 'Combine behavioral telemetry with survey econometrics to diagnose onboarding friction and user retention.',
        matchedSkills: ['Statistics', 'Python/Pandas', 'Tableau'],
        skillGaps: ['Causal Inference', 'A/B Testing'],
      },
    ];
  }

  if (student.id === 'stu-liam') {
    return [
      {
        id: 'car-1',
        roleTitle: 'Embedded Firmware Engineer',
        matchPercentage: 90,
        salaryRange: '$110k – $150k',
        baseSalaryMidUsd: 130000,
        marketDemand: 'High',
        timeToReadiness: '8 Weeks',
        dayInTheLife: 'Write deterministic C/C++ drivers, optimize FreeRTOS task scheduling, and validate sensor buses on hardware benches.',
        matchedSkills: topSkills.length ? topSkills : ['C/C++', 'Microcontrollers', 'PCB Design'],
        skillGaps: ['RTOS', 'Linux Kernel', 'CAN-FD & DMA'],
      },
      {
        id: 'car-2',
        roleTitle: 'Robotics Systems Engineer',
        matchPercentage: 84,
        salaryRange: '$120k – $165k',
        baseSalaryMidUsd: 142500,
        marketDemand: 'Surging',
        timeToReadiness: '10 Weeks',
        dayInTheLife: 'Integrate sensor fusion, ROS2 control loops, and real-time telemetry across autonomous mobile platforms.',
        matchedSkills: ['C/C++', 'Microcontrollers', 'Python'],
        skillGaps: ['ROS2', 'Linux Kernel', 'RTOS'],
      },
      {
        id: 'car-3',
        roleTitle: 'Edge AI Hardware-Software Engineer',
        matchPercentage: 79,
        salaryRange: '$130k – $175k',
        baseSalaryMidUsd: 152500,
        marketDemand: 'Surging',
        timeToReadiness: '12 Weeks',
        dayInTheLife: 'Quantize neural networks for microcontrollers/NPUs and profile power vs. inference latency on edge boards.',
        matchedSkills: ['C/C++', 'Python', 'Microcontrollers'],
        skillGaps: ['TFLite Micro', 'Linux Kernel', 'RTOS'],
      },
      {
        id: 'car-4',
        roleTitle: 'Hardware Validation Engineer',
        matchPercentage: 86,
        salaryRange: '$100k – $135k',
        baseSalaryMidUsd: 117500,
        marketDemand: 'Stable',
        timeToReadiness: '5 Weeks',
        dayInTheLife: 'Lead first-silicon board bring-up, write Python HIL test harnesses, and isolate signal integrity defects.',
        matchedSkills: ['PCB Design', 'Microcontrollers', 'Python'],
        skillGaps: ['CAN-FD & DMA', 'RTOS'],
      },
    ];
  }

  return [
    {
      id: 'car-1',
      roleTitle: 'Full-Stack AI Engineer',
      matchPercentage: 94,
      salaryRange: '$130k – $185k',
      baseSalaryMidUsd: 157500,
      marketDemand: 'Surging',
      timeToReadiness: '6–8 Weeks',
      dayInTheLife: 'Ship end-to-end LLM features in React/TypeScript + Python, evaluate RAG quality, and scale containerized APIs.',
      matchedSkills: topSkills.length ? topSkills : ['React', 'TypeScript', 'Python', 'SQL'],
      skillGaps: weakSkills.length ? [...weakSkills, 'LLM Evals'] : ['System Design', 'Docker/Cloud', 'LLM Evals'],
    },
    {
      id: 'car-2',
      roleTitle: 'AI Product Engineer',
      matchPercentage: 89,
      salaryRange: '$125k – $175k',
      baseSalaryMidUsd: 150000,
      marketDemand: 'Surging',
      timeToReadiness: '5–6 Weeks',
      dayInTheLife: 'Prototype agentic UX flows, craft structured prompt pipelines, and iterate rapidly with user telemetry.',
      matchedSkills: ['React', 'TypeScript', 'Python'],
      skillGaps: ['LLM Evals', 'System Design', 'Docker/Cloud'],
    },
    {
      id: 'car-3',
      roleTitle: 'Distributed Systems Engineer',
      matchPercentage: 82,
      salaryRange: '$135k – $190k',
      baseSalaryMidUsd: 162500,
      marketDemand: 'High',
      timeToReadiness: '10 Weeks',
      dayInTheLife: 'Design fault-tolerant microservices, optimize PostgreSQL/Redis throughput, and own production reliability.',
      matchedSkills: ['Python', 'SQL', 'TypeScript'],
      skillGaps: ['System Design', 'Docker/Cloud', 'Kubernetes'],
    },
    {
      id: 'car-4',
      roleTitle: 'Solutions / DevRel Engineer',
      matchPercentage: 85,
      salaryRange: '$115k – $160k',
      baseSalaryMidUsd: 137500,
      marketDemand: 'High',
      timeToReadiness: '4 Weeks',
      dayInTheLife: 'Build reference starter kits, lead live technical demos, and unblock enterprise developers integrating APIs.',
      matchedSkills: ['React', 'TypeScript', 'Python'],
      skillGaps: ['Docker/Cloud', 'LLM Evals'],
    },
  ];
}

function buildFallbackRoadmap(role: string, gaps: string[], durationWeeks: number): RoadmapWeek[] {
  const cleanGaps = gaps.length > 0 ? gaps : ['System Design', 'Docker/Cloud', 'Production Testing', 'Applied AI'];
  const templates: Omit<RoadmapWeek, 'weekNumber'>[] = [
    {
      milestoneTitle: `Foundations & Core Mental Models for ${cleanGaps[0] || role}`,
      coreTopics: [
        `Deep-dive architecture patterns in ${cleanGaps[0] || 'Core Engineering'}`,
        'Common production failure modes & trade-off analysis',
        'Setting up reproducible local dev & linting environments',
      ],
      handsOnMiniProject: {
        title: `${cleanGaps[0] || 'Core'} Diagnostic Sandbox`,
        deliverable: 'GitHub repo with benchmarked reference implementation and README architecture diagram.',
      },
      recommendedResources: [
        { title: 'Official Architecture & Best Practices Docs', type: 'Docs' },
        { title: 'Interactive Systems Fundamentals Walkthrough', type: 'Course' },
      ],
    },
    {
      milestoneTitle: `Hands-On Implementation: ${cleanGaps[1] || 'Cloud & Containers'}`,
      coreTopics: [
        `Production workflow for ${cleanGaps[1] || 'Docker & CI/CD'}`,
        'Environment secrets, multi-stage builds, and health checks',
        'Automated unit & integration testing pipelines',
      ],
      handsOnMiniProject: {
        title: 'Containerized Micro-Service Starter',
        deliverable: 'One-command reproducible container stack with GitHub Actions CI green badge.',
      },
      recommendedResources: [
        { title: 'Production Containers in 3 Hours', type: 'Video' },
        { title: 'Reference Starter Monorepo', type: 'Repo' },
      ],
    },
    {
      milestoneTitle: `Performance, Scaling & ${cleanGaps[2] || 'Observability'}`,
      coreTopics: [
        'Profiling bottlenecks, caching strategies, and latency budgets',
        `Implementing ${cleanGaps[2] || 'structured telemetry'} and error tracking`,
        'Load testing and graceful degradation patterns',
      ],
      handsOnMiniProject: {
        title: 'Latency & Throughput Benchmark Suite',
        deliverable: 'Before/after profiling report showing >=30% latency reduction under load.',
      },
      recommendedResources: [
        { title: 'Designing Data-Intensive Applications Notes', type: 'Docs' },
        { title: 'OpenTelemetry Practical Guide', type: 'Course' },
      ],
    },
    {
      milestoneTitle: `Capstone Integration & ${role} Portfolio Polish`,
      coreTopics: [
        'End-to-end integration of all gap skills into one cohesive app',
        'Writing quantifiable resume bullets & technical case study',
        'Mock technical walkthrough & architecture defense',
      ],
      handsOnMiniProject: {
        title: `Flagship ${role} Production Capstone`,
        deliverable: 'Deployed live demo URL + 2-minute Loom walkthrough + documented metrics.',
      },
      recommendedResources: [
        { title: 'System Design Interview Playbook', type: 'Repo' },
        { title: 'Portfolio Storytelling Masterclass', type: 'Video' },
      ],
    },
    {
      milestoneTitle: 'Advanced Edge Cases & Reliability Engineering',
      coreTopics: [
        'Idempotency, retries with exponential backoff, and circuit breakers',
        'Security hardening, auth boundaries, and rate limiting',
        'Schema migrations and zero-downtime rollouts',
      ],
      handsOnMiniProject: {
        title: 'Fault-Injection Chaos Test Harness',
        deliverable: 'Automated resilience test report verifying zero data loss under simulated outages.',
      },
      recommendedResources: [
        { title: 'Site Reliability Engineering Workbook', type: 'Docs' },
        { title: 'Resilient API Patterns Repo', type: 'Repo' },
      ],
    },
    {
      milestoneTitle: `Applied Evaluation & Quality Benchmarks for ${role}`,
      coreTopics: [
        'Building golden evaluation datasets and regression suites',
        'Cost vs. quality optimization trade-offs',
        'Automated PR quality gates and release checklists',
      ],
      handsOnMiniProject: {
        title: 'Automated Eval & Regression Dashboard',
        deliverable: 'CI script that scores accuracy/latency on every commit.',
      },
      recommendedResources: [
        { title: 'Evaluation-Driven Development Guide', type: 'Docs' },
        { title: 'Eval Harness Open Source Template', type: 'Repo' },
      ],
    },
    {
      milestoneTitle: 'Cross-Functional Design Review & Open Source PR',
      coreTopics: [
        'Writing crisp RFCs (Request for Comments) with trade-off tables',
        'Reading large unfamiliar codebases efficiently',
        'Submitting a clean, well-tested pull request to an active OSS repo',
      ],
      handsOnMiniProject: {
        title: 'Public RFC + Open-Source Contribution',
        deliverable: 'Merged or reviewed PR link plus 1-page architectural RFC.',
      },
      recommendedResources: [
        { title: 'How Great Engineering Teams Write RFCs', type: 'Docs' },
        { title: 'First-Time Contributor Walkthrough', type: 'Video' },
      ],
    },
    {
      milestoneTitle: 'Interview Readiness Sprint & Final Mock Defense',
      coreTopics: [
        'Timed architecture whiteboarding (45-min simulations)',
        'STAR behavioral story bank (6 conflict, impact, and failure stories)',
        'Final resume ATS re-scan and targeted outreach tracker',
      ],
      handsOnMiniProject: {
        title: 'Complete Career Launch Kit',
        deliverable: 'ATS score >= 85 resume, 6 polished STAR stories, and 3 completed mock interviews.',
      },
      recommendedResources: [
        { title: 'STAR Behavioral Interview Framework', type: 'Course' },
        { title: 'Mock System Design Breakdown', type: 'Video' },
      ],
    },
  ];

  const count = Math.max(4, Math.min(12, durationWeeks));
  const result: RoadmapWeek[] = [];
  for (let i = 0; i < count; i++) {
    const base = templates[i % templates.length];
    result.push({
      weekNumber: i + 1,
      milestoneTitle:
        i >= templates.length ? `Specialization Sprint ${i - templates.length + 1}: ${base.milestoneTitle}` : base.milestoneTitle,
      coreTopics: base.coreTopics,
      handsOnMiniProject: base.handsOnMiniProject,
      recommendedResources: base.recommendedResources,
    });
  }
  return result;
}

function getMockInterviewQuestions(role: string, mode: string, difficulty: string, focusSkill?: string): string[] {
  const customLead = focusSkill
    ? `[Autopilot Focus: ${focusSkill}] Walk through how you would apply ${focusSkill} to solve a high-scale production bottleneck as a ${role}.`
    : null;

  if (mode === 'Behavioral STAR') {
    const base = [
      `Tell me about a time you faced a tight technical deadline while working toward a ${role} project. How did you prioritize trade-offs?`,
      `Describe a disagreement you had with a teammate on an architectural or analytical decision. How did you resolve it?`,
      `Share a project where your first implementation failed in testing or production. What did you learn and change?`,
      `Tell me about a time you had to learn an unfamiliar tool or domain quickly to unblock a team goal.`,
    ];
    return customLead ? [customLead, ...base.slice(0, 3)] : base;
  }
  if (mode === 'Technical') {
    const base = [
      `[${difficulty}] Design a scalable, fault-tolerant architecture for a core ${role} feature handling 10x sudden traffic spikes. Where are the first bottlenecks?`,
      `[${difficulty}] Walk through how you would debug a silent performance regression in production when standard unit tests all pass.`,
      `[${difficulty}] Explain the key trade-offs between consistency, latency, and cost in a system you recently built for ${role} workloads.`,
      `[${difficulty}] How would you design an automated evaluation and testing strategy to catch edge-case regressions before deployment?`,
    ];
    return customLead ? [customLead, ...base.slice(0, 3)] : base;
  }
  const base = [
    `[${difficulty} Technical] Design the end-to-end architecture for a high-reliability ${role} workflow. How do you handle failures and latency budgets?`,
    `[${difficulty} Behavioral] Tell me about a high-stakes bug or analytical mistake you caught late in a project. How did you communicate and fix it?`,
    `[${difficulty} Technical] Walk through how you optimize performance and monitor quality metrics in production for a ${role} system.`,
    `[${difficulty} Behavioral] Describe a time you went beyond your assigned scope to improve a product or engineering process.`,
  ];
  return customLead ? [customLead, ...base.slice(0, 3)] : base;
}

function buildFallbackInterviewEval(
  answer: string,
  role: string,
  voice?: VoiceMetrics
): InterviewEvaluation {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const hasNumbers = /\d+%|\d+ms|\d+x|\$\d+|\d+\s*(users|hrs|weeks|ms|k)/i.test(answer);
  const fillerPenalty = voice && voice.fillerCount >= 4 ? 1 : 0;
  const clarity = Math.min(10, Math.max(5, (words > 35 ? 9 : 6) - fillerPenalty));
  const technicalDepth = Math.min(10, Math.max(5, words > 50 ? 8 : 6));
  const structureStar = Math.min(10, Math.max(5, hasNumbers ? 9 : 7));

  return {
    clarity,
    technicalDepth,
    structureStar,
    strengths: [
      'Direct opening that stays anchored to the prompt without rambling.',
      hasNumbers
        ? 'Effective use of concrete metrics to substantiate engineering impact.'
        : 'Clear logical flow connecting problem context to the chosen solution.',
      ...(voice && voice.wpm >= 110 && voice.wpm <= 165
        ? [`Confident, natural speaking pace (${voice.wpm} WPM) ideal for technical interviews.`]
        : []),
    ],
    areasToImprove: [
      hasNumbers
        ? 'Briefly mention one alternative approach you rejected and why.'
        : 'Quantify the final outcome (e.g., latency reduction %, error rate drop, or hours saved).',
      ...(voice && voice.fillerCount > 2
        ? [`Detected ${voice.fillerCount} filler words—pause briefly for 1 second instead of saying "um/like".`]
        : [`Tie the closing takeaway explicitly back to ${role} production reliability.`]),
    ],
    idealSampleAnswer: `In my recent ${role} project (Situation), we hit a p95 latency spike above 1.2s during peak load (Task). I profiled the critical path, introduced indexed caching with a strict fallback timeout, and added automated regression benchmarks in CI (Action). As a result, p95 latency dropped by 46% to 380ms with zero failed requests across a 5x load test (Result).`,
  };
}

function analyzeSpeechText(text: string, durationSec: number): VoiceMetrics {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const fillers = (text.match(/\b(um|uh|like|basically|actually|you know|sort of)\b/gi) || []).length;
  const safeSec = Math.max(5, durationSec);
  const wpm = Math.round((words.length / safeSec) * 60);
  return {
    wpm: Math.max(80, Math.min(220, wpm || 132)),
    fillerCount: fillers,
    durationSec: safeSec,
  };
}

// Deterministic SVG QR Code Generator (21x21 visual matrix)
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
    <svg viewBox={`0 0 ${size} ${size}`} className="w-28 h-28 bg-white p-1.5 rounded-xl border border-slate-200">
      {cells.map((cell, idx) => (
        <rect key={idx} x={cell.x} y={cell.y} width={1} height={1} fill="#0f172a" />
      ))}
    </svg>
  );
}

// ============================================================================
// 4. HELPER COMPONENTS (SKELETONS, GAUGES, COPY/DOWNLOAD)
// ============================================================================

function SkeletonBlock({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse py-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-20 rounded-xl bg-slate-100 border border-slate-200/70"
        />
      ))}
    </div>
  );
}

function ScoreGauge({
  value,
  max = 100,
  label,
  sublabel,
}: {
  value: number;
  max?: number;
  label: string;
  sublabel?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  const color = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#f43f5e';
  const data = [{ name: label, value: pct, fill: color }];

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-44 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="72%"
            outerRadius="100%"
            barSize={14}
            data={data}
            startAngle={210}
            endAngle={-30}
          >
            <RadialAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar
              background={{ fill: '#e2e8f0' }}
              dataKey="value"
              cornerRadius={10}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-bold text-slate-900">
            {max === 4 ? value.toFixed(2) : `${value}`}
          </span>
          <span className="text-xs font-medium text-slate-500 mt-0.5">
            {max === 4 ? '/ 4.00 GPA' : '/ 100 Score'}
          </span>
        </div>
      </div>
      <div className="text-center -mt-3">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {sublabel && <p className="text-xs text-slate-500">{sublabel}</p>}
      </div>
    </div>
  );
}

function copyTextFallback(text: string): boolean {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
}

function triggerDownload(filename: string, content: string, mime: string): void {
  try {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    // Handled via modal fallback
  }
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // --- Global App State ---
  const [students, setStudents] = useState<StudentProfile[]>(() =>
    safeReadStorage<StudentProfile[]>('students', INITIAL_STUDENTS)
  );
  const [activeStudentId, setActiveStudentId] = useState<string>(() =>
    safeReadStorage<string>('activeStudentId', INITIAL_STUDENTS[0].id)
  );
  const [viewPersona, setViewPersona] = useState<ViewPersona>('student');
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiKey, setApiKey] = useState<string>(() => {
    const envKey =
      (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) || '';
    return safeReadStorage<string>('gemini_api_key', envKey);
  });
  const [lastCallLive, setLastCallLive] = useState<boolean>(false);

  // --- Modals, Drawers & Toasts ---
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showPassportModal, setShowPassportModal] = useState(false);
  const [showAgentDrawer, setShowAgentDrawer] = useState(false);

  // --- Feature A: Live GitHub Proof-of-Work Auditor State ---
  const [ghUsername, setGhUsername] = useState('gaearon');
  const [ghLoading, setGhLoading] = useState(false);
  const [ghAuditMap, setGhAuditMap] = useState<Record<string, GitHubAuditResult>>({});

  // --- Feature B: 5-Year Degree ROI Calculator State ---
  const [roiLivingCost, setRoiLivingCost] = useState(16000);
  const [roiScholarship, setRoiScholarship] = useState(8000);
  const [roiStartingSalary, setRoiStartingSalary] = useState(118000);

  // --- Feature C: Interview Split-Screen Code/Arch Scratchpad State ---
  const [showCodePad, setShowCodePad] = useState(true);
  const [codePadLang, setCodePadLang] = useState<'TypeScript' | 'Python' | 'C++' | 'System Design'>('System Design');
  const [codePadContent, setCodePadContent] = useState('');

  // --- Feature D: Asynchronous Judge Pitch Tour State ---
  const [judgeTourStep, setJudgeTourStep] = useState<number | null>(null);

  // --- Feature E: Multilingual Counselor & ADHD Focus Mode State ---
  const [counselorLang, setCounselorLang] = useState<CounselorLang>('en');
  const [roadmapFocusMode, setRoadmapFocusMode] = useState(false);
  const [exportHtmlContent, setExportHtmlContent] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // --- Feature 2: Closed-Loop Multi-Agent Orchestrator State ---
  const [agentLogs, setAgentLogs] = useState<AgentLogEntry[]>([
    {
      id: 'ag-init-1',
      timestamp: 'Just now',
      agent: 'Diagnostic Agent',
      title: 'Initial Cohort Telemetry Synced',
      detail: 'Loaded 3 student personas. Flagged Liam O’Connor (GPA 3.18, 72% attendance) for early intervention.',
      targetModule: 'performance',
    },
  ]);
  const [autopilotRunning, setAutopilotRunning] = useState(false);
  const [autopilotFocusSkill, setAutopilotFocusSkill] = useState<string | undefined>(undefined);

  // --- Feature 3: Counselor / Dean Intervention State ---
  const [intervenedStudents, setIntervenedStudents] = useState<Record<string, boolean>>({});

  // --- Cross-Module Synced Data (Keyed by studentId) ---
  const [predictedGpaMap, setPredictedGpaMap] = useState<Record<string, number>>(() =>
    safeReadStorage<Record<string, number>>('predictedGpaMap', {
      'stu-aarav': 3.88,
      'stu-maya': 3.64,
      'stu-liam': 3.06,
    })
  );
  const [atsScoreMap, setAtsScoreMap] = useState<Record<string, number>>(() =>
    safeReadStorage<Record<string, number>>('atsScoreMap', {
      'stu-aarav': 78,
      'stu-maya': 74,
      'stu-liam': 68,
    })
  );
  const [roadmapsByStudent, setRoadmapsByStudent] = useState<Record<string, RoadmapWeek[]>>(() =>
    safeReadStorage<Record<string, RoadmapWeek[]>>('roadmapsByStudent', {
      'stu-aarav': buildFallbackRoadmap('Full-Stack AI Engineer', ['System Design', 'Docker/Cloud', 'RAG Evals'], 8),
      'stu-maya': buildFallbackRoadmap('Machine Learning Product Analyst', ['A/B Testing', 'MLOps', 'Causal Inference'], 8),
      'stu-liam': buildFallbackRoadmap('Embedded Firmware Engineer', ['RTOS', 'Linux Kernel', 'CAN-FD'], 8),
    })
  );
  const [checkedItemsMap, setCheckedItemsMap] = useState<Record<string, Record<string, boolean>>>(() =>
    safeReadStorage<Record<string, Record<string, boolean>>>('checkedItemsMap', {
      'stu-aarav': { 'w1-t0': true, 'w1-t1': true, 'w1-t2': true, 'w1-p': true, 'w2-t0': true },
      'stu-maya': { 'w1-t0': true, 'w1-t1': true, 'w1-p': true },
      'stu-liam': { 'w1-t0': true },
    })
  );
  const [importedGaps, setImportedGaps] = useState<{ role: string; gaps: string[] } | null>(null);

  // --- Persist core state ---
  useEffect(() => safeWriteStorage('students', students), [students]);
  useEffect(() => safeWriteStorage('activeStudentId', activeStudentId), [activeStudentId]);
  useEffect(() => safeWriteStorage('gemini_api_key', apiKey), [apiKey]);
  useEffect(() => safeWriteStorage('predictedGpaMap', predictedGpaMap), [predictedGpaMap]);
  useEffect(() => safeWriteStorage('atsScoreMap', atsScoreMap), [atsScoreMap]);
  useEffect(() => safeWriteStorage('roadmapsByStudent', roadmapsByStudent), [roadmapsByStudent]);
  useEffect(() => safeWriteStorage('checkedItemsMap', checkedItemsMap), [checkedItemsMap]);

  const activeStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) || students[0],
    [students, activeStudentId]
  );

  const addToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const pushAgentLog = (
    agent: AgentLogEntry['agent'],
    title: string,
    detail: string,
    targetModule?: ModuleId
  ) => {
    const now = new Date();
    const ts = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setAgentLogs((prev) => [
      { id: `ag-${Date.now()}-${Math.random()}`, timestamp: ts, agent, title, detail, targetModule },
      ...prev.slice(0, 24),
    ]);
  };

  // --- Roadmap Progress Computation ---
  const getRoadmapPctForStudent = (studentId: string) => {
    const weeks = roadmapsByStudent[studentId] || [];
    if (weeks.length === 0) return 0;
    const checked = checkedItemsMap[studentId] || {};
    let total = 0;
    let done = 0;
    weeks.forEach((w) => {
      w.coreTopics.forEach((_, idx) => {
        total += 1;
        if (checked[`w${w.weekNumber}-t${idx}`]) done += 1;
      });
      total += 1;
      if (checked[`w${w.weekNumber}-p`]) done += 1;
    });
    return total === 0 ? 0 : Math.round((done / total) * 100);
  };

  const roadmapProgressPct = useMemo(
    () => getRoadmapPctForStudent(activeStudent.id),
    [roadmapsByStudent, checkedItemsMap, activeStudent.id]
  );

  // --- Career Readiness Computation ---
  const getReadinessForStudent = (stu: StudentProfile) => {
    const avgSkill =
      stu.skills.reduce((acc, s) => acc + s.level, 0) / Math.max(1, stu.skills.length);
    const ats = atsScoreMap[stu.id] ?? 72;
    const gpaNorm = (stu.gpa / 4.0) * 100;
    const rp = getRoadmapPctForStudent(stu.id);
    return Math.round(avgSkill * 0.4 + ats * 0.3 + gpaNorm * 0.2 + rp * 0.1);
  };

  const careerReadinessScore = useMemo(
    () => getReadinessForStudent(activeStudent),
    [activeStudent, atsScoreMap, roadmapProgressPct]
  );

  // --- Module 1: Overview Chart Toggle ---
  const [skillChartMode, setSkillChartMode] = useState<'radar' | 'bar'>('radar');

  // --- Module 2: Admission Assistant State ---
  const [admGpa, setAdmGpa] = useState(String(activeStudent.gpa));
  const [admTests, setAdmTests] = useState(activeStudent.testScores);
  const [admBudget, setAdmBudget] = useState(String(activeStudent.budgetUsd));
  const [admCountries, setAdmCountries] = useState(activeStudent.preferredCountries);
  const [admField, setAdmField] = useState(activeStudent.targetDegree);
  const [admExtra, setAdmExtra] = useState(activeStudent.extracurriculars);
  const [admPrograms, setAdmPrograms] = useState<AdmissionProgram[]>(() =>
    buildFallbackAdmissions(activeStudent, activeStudent.budgetUsd, activeStudent.targetDegree)
  );
  const [admLoading, setAdmLoading] = useState(false);
  const [admChatInput, setAdmChatInput] = useState('');
  const [admChatLoading, setAdmChatLoading] = useState(false);
  const [admMessages, setAdmMessages] = useState<AdmissionChatMessage[]>([
    {
      id: 'm1',
      role: 'assistant',
      text: `Hi ${activeStudent.name.split(' ')[0]}! I've loaded your ${activeStudent.major} profile (${activeStudent.gpa.toFixed(2)} GPA). Ask me about Statement of Purpose angles, scholarship strategy, or visa timelines.`,
    },
  ]);

  // --- Module 3: Performance Prediction State ---
  const [perfAttendance, setPerfAttendance] = useState(activeStudent.attendance);
  const [perfAssignments, setPerfAssignments] = useState(activeStudent.assignmentAvg);
  const [perfMidterms, setPerfMidterms] = useState(activeStudent.midtermAvg);
  const [perfStudyHours, setPerfStudyHours] = useState(activeStudent.studyHours);
  const [perfBacklogs, setPerfBacklogs] = useState(activeStudent.backlogs);
  const [perfForecast, setPerfForecast] = useState<PerformanceForecast>(() =>
    buildFallbackForecast(
      activeStudent,
      activeStudent.attendance,
      activeStudent.assignmentAvg,
      activeStudent.midtermAvg,
      activeStudent.studyHours,
      activeStudent.backlogs
    )
  );
  const [perfLoading, setPerfLoading] = useState(false);

  const liveHeuristicGpa = useMemo(
    () =>
      computeHeuristicGPA(
        perfAttendance,
        perfAssignments,
        perfMidterms,
        perfStudyHours,
        perfBacklogs
      ),
    [perfAttendance, perfAssignments, perfMidterms, perfStudyHours, perfBacklogs]
  );

  // --- Module 4: Resume Analyzer + Drag-Drop PDF + ATS X-Ray State ---
  const [resumeText, setResumeText] = useState(
    SAMPLE_RESUMES[activeStudent.id] || SAMPLE_RESUMES['stu-aarav']
  );
  const [resumeViewMode, setResumeViewMode] = useState<'edit' | 'xray'>('edit');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [targetJobTitle, setTargetJobTitle] = useState(activeStudent.targetRole);
  const [jdText, setJdText] = useState(
    (SAMPLE_JDS[activeStudent.id] || SAMPLE_JDS['stu-aarav']).jd
  );
  const [resumeAnalysis, setResumeAnalysis] = useState<ResumeAnalysis>(() =>
    buildFallbackResumeAnalysis(
      activeStudent,
      SAMPLE_RESUMES[activeStudent.id] || SAMPLE_RESUMES['stu-aarav'],
      (SAMPLE_JDS[activeStudent.id] || SAMPLE_JDS['stu-aarav']).jd
    )
  );
  const [resumeLoading, setResumeLoading] = useState(false);
  const [openCritique, setOpenCritique] = useState<string>('Experience');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- Module 5: Career Recommendation Engine + Interactive Skill Unlock Graph ---
  const [careerMajor, setCareerMajor] = useState(activeStudent.major);
  const [careerSkillsText, setCareerSkillsText] = useState(
    activeStudent.skills.map((s) => s.name).join(', ')
  );
  const [careerInterests, setCareerInterests] = useState(activeStudent.interests.join(', '));
  const [careerWorkStyle, setCareerWorkStyle] = useState<StudentProfile['workStyle']>(
    activeStudent.workStyle
  );
  const [careerPaths, setCareerPaths] = useState<CareerPath[]>(() =>
    buildFallbackCareers(activeStudent)
  );
  const [careerLoading, setCareerLoading] = useState(false);
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>(['car-1', 'car-2']);
  const [simulatedMasteredSkills, setSimulatedMasteredSkills] = useState<string[]>([]);

  // --- Module 6: Learning Path Generator State ---
  const [lpRole, setLpRole] = useState(activeStudent.targetRole);
  const [lpGapsText, setLpGapsText] = useState(
    activeStudent.skills
      .filter((s) => s.level < 70)
      .map((s) => s.name)
      .join(', ') || 'System Design, Docker/Cloud'
  );
  const [lpWeeklyHours, setLpWeeklyHours] = useState(12);
  const [lpDuration, setLpDuration] = useState<4 | 8 | 12>(8);
  const [lpLoading, setLpLoading] = useState(false);

  // --- Module 7: Interview Prep + Live Voice Interviewer State ---
  const [intRole, setIntRole] = useState(activeStudent.targetRole);
  const [intDifficulty, setIntDifficulty] = useState<'Junior/Intern' | 'Mid-Level' | 'FAANG/Senior'>('Junior/Intern');
  const [intMode, setIntMode] = useState<'Technical' | 'Behavioral STAR' | 'Mixed'>('Mixed');
  const [intSessionActive, setIntSessionActive] = useState(false);
  const [intQuestions, setIntQuestions] = useState<InterviewQA[]>([]);
  const [intCurrentIdx, setIntCurrentIdx] = useState(0);
  const [intAnswerInput, setIntAnswerInput] = useState('');
  const [intEvaluating, setIntEvaluating] = useState(false);
  const [intShowIdeal, setIntShowIdeal] = useState(false);
  const [intCompleted, setIntCompleted] = useState(false);

  // Voice Controls State
  const [isRecording, setIsRecording] = useState(false);
  const [isSimulatingVoice, setIsSimulatingVoice] = useState(false);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const recognitionRef = useRef<any>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const simStreamRef = useRef<number | null>(null);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (voiceTimerRef.current) window.clearInterval(voiceTimerRef.current);
      if (simStreamRef.current) window.clearInterval(simStreamRef.current);
      try {
        if (recognitionRef.current) recognitionRef.current.stop();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    };
  }, []);

  // Live voice analytics computed continuously
  const liveVoiceMetrics = useMemo(
    () => analyzeSpeechText(intAnswerInput, Math.max(voiceDuration, 18)),
    [intAnswerInput, voiceDuration]
  );

  // --- Sync module inputs when switching active student ---
  const prevStudentRef = useRef(activeStudent.id);
  useEffect(() => {
    if (prevStudentRef.current === activeStudent.id) return;
    prevStudentRef.current = activeStudent.id;

    setAdmGpa(String(activeStudent.gpa));
    setAdmTests(activeStudent.testScores);
    setAdmBudget(String(activeStudent.budgetUsd));
    setAdmCountries(activeStudent.preferredCountries);
    setAdmField(activeStudent.targetDegree);
    setAdmExtra(activeStudent.extracurriculars);
    setAdmPrograms(
      buildFallbackAdmissions(activeStudent, activeStudent.budgetUsd, activeStudent.targetDegree)
    );
    setAdmMessages([
      {
        id: `m-${Date.now()}`,
        role: 'assistant',
        text: `Switched context to ${activeStudent.name} (${activeStudent.major}, ${activeStudent.gpa.toFixed(2)} GPA). How can I help with admissions or SOP strategy?`,
      },
    ]);

    setPerfAttendance(activeStudent.attendance);
    setPerfAssignments(activeStudent.assignmentAvg);
    setPerfMidterms(activeStudent.midtermAvg);
    setPerfStudyHours(activeStudent.studyHours);
    setPerfBacklogs(activeStudent.backlogs);
    setPerfForecast(
      buildFallbackForecast(
        activeStudent,
        activeStudent.attendance,
        activeStudent.assignmentAvg,
        activeStudent.midtermAvg,
        activeStudent.studyHours,
        activeStudent.backlogs
      )
    );

    const sampleRes =
      SAMPLE_RESUMES[activeStudent.id] ||
      `${activeStudent.name.toUpperCase()}\n${activeStudent.major} | GPA: ${activeStudent.gpa.toFixed(2)}\nTarget Role: ${activeStudent.targetRole}\n\nSKILLS\n${activeStudent.skills.map((s) => s.name).join(', ')}`;
    const sampleJd = SAMPLE_JDS[activeStudent.id] || {
      title: activeStudent.targetRole,
      jd: `Seeking a ${activeStudent.targetRole} with strong fundamentals in ${activeStudent.skills.map((s) => s.name).join(', ')}, cloud deployment, and measurable project impact.`,
    };
    setResumeText(sampleRes);
    setUploadedFileName(null);
    setTargetJobTitle(sampleJd.title);
    setJdText(sampleJd.jd);
    setResumeAnalysis(buildFallbackResumeAnalysis(activeStudent, sampleRes, sampleJd.jd));

    setCareerMajor(activeStudent.major);
    setCareerSkillsText(activeStudent.skills.map((s) => s.name).join(', '));
    setCareerInterests(activeStudent.interests.join(', '));
    setCareerWorkStyle(activeStudent.workStyle);
    const nextCareers = buildFallbackCareers(activeStudent);
    setCareerPaths(nextCareers);
    setSelectedCompareIds(nextCareers.slice(0, 2).map((c) => c.id));
    setSimulatedMasteredSkills([]);

    setLpRole(activeStudent.targetRole);
    const weak = activeStudent.skills.filter((s) => s.level < 70).map((s) => s.name);
    setLpGapsText(weak.length ? weak.join(', ') : 'System Design, Cloud Deployment');
    if (!roadmapsByStudent[activeStudent.id]) {
      setRoadmapsByStudent((prev) => ({
        ...prev,
        [activeStudent.id]: buildFallbackRoadmap(activeStudent.targetRole, weak, 8),
      }));
    }

    setIntRole(activeStudent.targetRole);
    setIntSessionActive(false);
    setIntCompleted(false);
    setIntQuestions([]);
    setIntAnswerInput('');
    setAutopilotFocusSkill(undefined);
  }, [activeStudent, roadmapsByStudent]);

  // --- Apply Imported Gaps to Module 6 ---
  useEffect(() => {
    if (importedGaps && activeModule === 'roadmap') {
      setLpRole(importedGaps.role);
      setLpGapsText(importedGaps.gaps.join(', '));
      setImportedGaps(null);
    }
  }, [importedGaps, activeModule]);

  // ============================================================================
  // 6. CLOSED-LOOP AUTOPILOT ORCHESTRATOR
  // ============================================================================

  const handleRunAutopilot = async () => {
    if (autopilotRunning) return;
    setAutopilotRunning(true);
    setShowAgentDrawer(true);

    const weakestSkills = [...activeStudent.skills]
      .sort((a, b) => a.level - b.level)
      .slice(0, 2)
      .map((s) => s.name);
    const primaryGap = weakestSkills[0] || resumeAnalysis.missingKeywords[0] || 'System Design';

    pushAgentLog(
      'Diagnostic Agent',
      `Scanned ${activeStudent.name}'s Telemetry`,
      `Detected top bottleneck: "${primaryGap}" (${activeStudent.skills.find((s) => s.name === primaryGap)?.level ?? 45}% proficiency) and ATS score ${atsScoreMap[activeStudent.id] ?? 74}/100.`,
      'resume'
    );

    await new Promise((r) => setTimeout(r, 550));

    const updatedRoadmap = buildFallbackRoadmap(
      activeStudent.targetRole,
      Array.from(new Set([primaryGap, ...weakestSkills, ...resumeAnalysis.missingKeywords.slice(0, 2)])),
      8
    );
    setRoadmapsByStudent((prev) => ({ ...prev, [activeStudent.id]: updatedRoadmap }));
    setLpGapsText(Array.from(new Set([primaryGap, ...weakestSkills])).join(', '));

    pushAgentLog(
      'Curriculum Agent',
      `Injected "${primaryGap}" Sprint into Roadmap`,
      `Re-prioritized Week 1–2 milestones and mini-projects for ${activeStudent.targetRole} to close the gap fastest.`,
      'roadmap'
    );

    await new Promise((r) => setTimeout(r, 550));

    setAutopilotFocusSkill(primaryGap);
    pushAgentLog(
      'Interview Agent',
      `Queued Custom Mock Question on ${primaryGap}`,
      `Pre-loaded a targeted ${intDifficulty} drill in Interview Prep so ${activeStudent.name.split(' ')[0]} can defend ${primaryGap} live.`,
      'interview'
    );

    await new Promise((r) => setTimeout(r, 450));

    const projectedBoost = Math.min(98, careerReadinessScore + 11);
    pushAgentLog(
      'Readiness Agent',
      `Projected Readiness Lift: ${careerReadinessScore}% → ${projectedBoost}%`,
      `Completing Week 1–2 + 1 verified voice mock interview unlocks top-tier ${activeStudent.targetRole} roles.`,
      'overview'
    );

    setAutopilotRunning(false);
    addToast('Closed-Loop Autopilot completed across 4 agents');
  };

  // ============================================================================
  // 7. VOICE INTERVIEW HANDLERS (WEB SPEECH API + STREAMING FALLBACK)
  // ============================================================================

  const speakQuestion = (text: string) => {
    if (!ttsEnabled) return;
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.replace(/\[.*?\]\s*/g, ''));
        utter.rate = 1.03;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // TTS blocked
    }
  };

  const stopAllVoice = () => {
    setIsRecording(false);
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

  const toggleLiveMic = () => {
    if (isRecording || isSimulatingVoice) {
      stopAllVoice();
      addToast('Voice recording stopped', 'info');
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      addToast('Browser mic API unavailable — launching Live Voice Simulation', 'warning');
      handleSimulateLiveVoice();
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      let baseText = intAnswerInput ? intAnswerInput.trim() + ' ' : '';

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setIntAnswerInput(baseText + transcript);
      };

      rec.onerror = () => {
        stopAllVoice();
        addToast('Mic permission blocked — use "Simulate Live Voice" for stage demos', 'warning');
      };

      rec.onend = () => {
        setIsRecording(false);
        if (voiceTimerRef.current) {
          window.clearInterval(voiceTimerRef.current);
          voiceTimerRef.current = null;
        }
      };

      rec.start();
      recognitionRef.current = rec;
      setIsRecording(true);
      setVoiceDuration(1);
      voiceTimerRef.current = window.setInterval(() => {
        setVoiceDuration((d) => d + 1);
      }, 1000);
      addToast('Live microphone active — speak your answer', 'info');
    } catch {
      handleSimulateLiveVoice();
    }
  };

  const handleSimulateLiveVoice = () => {
    stopAllVoice();
    const sampleScript = `In my recent ${intRole} capstone project, we hit a major latency bottleneck where p95 response time crossed 1.2 seconds under 500 concurrent users. Um, first I profiled the database query plan and noticed missing composite indexes. Next, I added a Redis caching layer with a 60-second TTL and automated load tests in CI. As a result, p95 latency dropped by 48% down to 340ms with zero dropped requests during demo week.`;
    const words = sampleScript.split(' ');
    let idx = 0;
    setIntAnswerInput('');
    setIsSimulatingVoice(true);
    setVoiceDuration(1);

    voiceTimerRef.current = window.setInterval(() => {
      setVoiceDuration((d) => d + 1);
    }, 1000);

    simStreamRef.current = window.setInterval(() => {
      idx += 2;
      setIntAnswerInput(words.slice(0, idx).join(' '));
      if (idx >= words.length) {
        stopAllVoice();
        addToast('Voice transcript captured with live WPM & filler metrics');
      }
    }, 110);
  };

  // ============================================================================
  // 8. RESUME FILE / PDF DROP HANDLER
  // ============================================================================

  const handleResumeFile = (file: File) => {
    setUploadedFileName(file.name);
    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';

    if (!isPdf) {
      const reader = new FileReader();
      reader.onload = () => {
        const txt = String(reader.result || '').trim();
        if (txt) {
          setResumeText(txt);
          setResumeViewMode('xray');
          addToast(`Parsed ${file.name} into ATS X-Ray`);
        }
      };
      reader.readAsText(file);
      return;
    }

    // Client-side lightweight PDF text extractor with graceful fallback
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const bytes = new Uint8Array(reader.result as ArrayBuffer);
        const decoder = new TextDecoder('latin1');
        const raw = decoder.decode(bytes);
        const textChunks: string[] = [];
        const regex = /\(([^()\\]{3,120})\)/g;
        let match;
        while ((match = regex.exec(raw)) !== null) {
          const clean = match[1].replace(/[^\x20-\x7E]/g, '').trim();
          if (clean.length > 2 && /[a-zA-Z]{2,}/.test(clean)) {
            textChunks.push(clean);
          }
        }
        const extracted = textChunks.join(' ').slice(0, 3500);
        if (extracted.length > 80) {
          setResumeText(extracted);
          setResumeViewMode('xray');
          addToast(`Extracted text from ${file.name} — X-Ray ready`);
        } else {
          setResumeText(
            `[Imported PDF: ${file.name}]\n\n` +
              (SAMPLE_RESUMES[activeStudent.id] || SAMPLE_RESUMES['stu-aarav'])
          );
          setResumeViewMode('xray');
          addToast(`Loaded ${file.name} (compressed PDF fallback active)`, 'info');
        }
      } catch {
        addToast(`Attached ${file.name}`, 'info');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // ============================================================================
  // 9. CORE MODULE ACTION HANDLERS
  // ============================================================================

  const handleRunAdmissions = async () => {
    setAdmLoading(true);
    const prompt = `Recommend exactly 6 university programs (2 Reach, 2 Target, 2 Safe) for a student with GPA ${admGpa}, tests "${admTests}", max annual budget $${admBudget} USD, preferred countries "${admCountries}", target degree "${admField}", extracurriculars "${admExtra}".`;
    const schema = {
      type: 'OBJECT',
      properties: {
        programs: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              tier: { type: 'STRING' },
              universityName: { type: 'STRING' },
              programTitle: { type: 'STRING' },
              country: { type: 'STRING' },
              admissionProbability: { type: 'NUMBER' },
              estimatedTuition: { type: 'STRING' },
              deadline: { type: 'STRING' },
              scholarship: { type: 'STRING' },
              whyYouMatch: { type: 'STRING' },
            },
            required: [
              'tier',
              'universityName',
              'programTitle',
              'country',
              'admissionProbability',
              'estimatedTuition',
              'deadline',
              'scholarship',
              'whyYouMatch',
            ],
          },
        },
      },
      required: ['programs'],
    };

    const { data, live } = await callGeminiStructured<{ programs: AdmissionProgram[] }>(
      apiKey,
      prompt,
      schema,
      () => ({
        programs: buildFallbackAdmissions(activeStudent, Number(admBudget) || 40000, admField),
      })
    );
    setAdmPrograms(data.programs);
    setLastCallLive(live);
    setAdmLoading(false);
    addToast(live ? 'Live Gemini admission matches generated' : 'Admission matches updated (Demo Mode)');
  };

  const handleSendAdmissionChat = async () => {
    const msg = admChatInput.trim();
    if (!msg) return;
    setAdmMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: msg }]);
    setAdmChatInput('');
    setAdmChatLoading(true);

    const langName = counselorLang === 'hi' ? 'Hindi (Devanagari script)' : counselorLang === 'es' ? 'Spanish' : 'English';
    const systemCtx = `You are an expert graduate admissions counselor for ${activeStudent.name} (${activeStudent.major}, GPA ${admGpa}, Tests: ${admTests}, Budget: $${admBudget}, Target: ${admField}, Countries: ${admCountries}). Respond concisely and helpfully in ${langName}.`;
    const fallbackByLang: Record<CounselorLang, string> = {
      en: `For ${activeStudent.name}'s profile (${admGpa} GPA, target ${admField}), anchor your Statement of Purpose on 2 quantified engineering projects, apply before early priority deadlines for merit fellowships, and include tuition-friendly schools like TUM or RWTH Aachen to stay inside your $${Number(admBudget || 40000).toLocaleString()} budget.`,
      hi: `${activeStudent.name} की प्रोफ़ाइल (${admGpa} GPA, लक्ष्य: ${admField}) के लिए अपने SOP में 2 ठोस प्रोजेक्ट परिणाम जोड़ें, स्कॉलरशिप के लिए शुरुआती डेडलाइन से पहले आवेदन करें, और $${Number(admBudget || 40000).toLocaleString()} बजट में रहने के लिए TUM या RWTH Aachen जैसे विकल्प ज़रूर रखें।`,
      es: `Para el perfil de ${activeStudent.name} (GPA ${admGpa}, objetivo ${admField}), enfoca tu Statement of Purpose en 2 proyectos cuantificados, postula antes de las fechas prioritarias para becas de mérito e incluye opciones accesibles como TUM o RWTH Aachen dentro de tu presupuesto de $${Number(admBudget || 40000).toLocaleString()}.`,
    };
    const fallback = fallbackByLang[counselorLang];

    const { text, live } = await callGeminiChat(apiKey, systemCtx, msg, fallback);
    setLastCallLive(live);
    setAdmMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text }]);
    setAdmChatLoading(false);
  };

  const handleRunPerformanceForecast = async () => {
    setPerfLoading(true);
    const prompt = `Analyze student ${activeStudent.name} (${activeStudent.major}, Sem ${activeStudent.semester}) with Attendance ${perfAttendance}%, Assignments ${perfAssignments}%, Midterms ${perfMidterms}%, Weekly Study ${perfStudyHours} hrs, Backlogs ${perfBacklogs}. Predict next-term GPA (0-4), riskLevel (Low|Moderate|High), confidenceScore (0-100), atRiskSubjects, primaryDrivers, and fourWeekInterventionPlan.`;
    const schema = {
      type: 'OBJECT',
      properties: {
        predictedGPA: { type: 'NUMBER' },
        riskLevel: { type: 'STRING' },
        confidenceScore: { type: 'NUMBER' },
        atRiskSubjects: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              subject: { type: 'STRING' },
              riskReason: { type: 'STRING' },
              currentProjectedGrade: { type: 'STRING' },
            },
          },
        },
        primaryDrivers: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              factor: { type: 'STRING' },
              impact: { type: 'STRING' },
              detail: { type: 'STRING' },
            },
          },
        },
        fourWeekInterventionPlan: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              week: { type: 'NUMBER' },
              focusGoal: { type: 'STRING' },
              dailyHabit: { type: 'STRING' },
              measurableTarget: { type: 'STRING' },
            },
          },
        },
      },
      required: ['predictedGPA', 'riskLevel', 'confidenceScore', 'atRiskSubjects', 'primaryDrivers', 'fourWeekInterventionPlan'],
    };

    const { data, live } = await callGeminiStructured<PerformanceForecast>(
      apiKey,
      prompt,
      schema,
      () =>
        buildFallbackForecast(
          activeStudent,
          perfAttendance,
          perfAssignments,
          perfMidterms,
          perfStudyHours,
          perfBacklogs
        )
    );
    setPerfForecast(data);
    setPredictedGpaMap((prev) => ({ ...prev, [activeStudent.id]: data.predictedGPA }));
    setLastCallLive(live);
    setPerfLoading(false);
    pushAgentLog(
      'Diagnostic Agent',
      `GPA Forecast Updated (${data.predictedGPA.toFixed(2)})`,
      `Risk classified as ${data.riskLevel} (${data.confidenceScore}% confidence) for ${activeStudent.name}.`,
      'performance'
    );
    addToast('Forecast synced to Overview Dashboard');
  };

  const handleAnalyzeResume = async () => {
    setResumeLoading(true);
    const prompt = `Analyze this resume for the role "${targetJobTitle}" against the job description.\nRESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jdText}\nReturn JSON with atsScore (0-100), matchedKeywords, missingKeywords, sectionCritiques (Summary, Experience, Projects, Skills), and 3 quantified bulletRewrites (before, after, impactNote).`;
    const schema = {
      type: 'OBJECT',
      properties: {
        atsScore: { type: 'NUMBER' },
        matchedKeywords: { type: 'ARRAY', items: { type: 'STRING' } },
        missingKeywords: { type: 'ARRAY', items: { type: 'STRING' } },
        sectionCritiques: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              section: { type: 'STRING' },
              score: { type: 'NUMBER' },
              feedback: { type: 'STRING' },
            },
          },
        },
        bulletRewrites: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              before: { type: 'STRING' },
              after: { type: 'STRING' },
              impactNote: { type: 'STRING' },
            },
          },
        },
      },
      required: ['atsScore', 'matchedKeywords', 'missingKeywords', 'sectionCritiques', 'bulletRewrites'],
    };

    const { data, live } = await callGeminiStructured<ResumeAnalysis>(
      apiKey,
      prompt,
      schema,
      () => buildFallbackResumeAnalysis(activeStudent, resumeText, jdText)
    );
    setResumeAnalysis(data);
    setAtsScoreMap((prev) => ({ ...prev, [activeStudent.id]: data.atsScore }));
    setLastCallLive(live);
    setResumeLoading(false);
    pushAgentLog(
      'Diagnostic Agent',
      `ATS Scan Completed (${data.atsScore}/100)`,
      `Identified ${data.missingKeywords.length} missing keywords (${data.missingKeywords.slice(0, 3).join(', ')}) ready for Roadmap sync.`,
      'roadmap'
    );
    addToast('ATS score updated & synced to Overview');
  };

  const handleRecommendCareers = async () => {
    setCareerLoading(true);
    const prompt = `Recommend top 4 career paths for a ${careerMajor} student with skills [${careerSkillsText}], interests [${careerInterests}], work style "${careerWorkStyle}". Return JSON with careers array (id, roleTitle, matchPercentage, salaryRange, baseSalaryMidUsd, marketDemand, timeToReadiness, dayInTheLife, matchedSkills, skillGaps).`;
    const schema = {
      type: 'OBJECT',
      properties: {
        careers: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              id: { type: 'STRING' },
              roleTitle: { type: 'STRING' },
              matchPercentage: { type: 'NUMBER' },
              salaryRange: { type: 'STRING' },
              baseSalaryMidUsd: { type: 'NUMBER' },
              marketDemand: { type: 'STRING' },
              timeToReadiness: { type: 'STRING' },
              dayInTheLife: { type: 'STRING' },
              matchedSkills: { type: 'ARRAY', items: { type: 'STRING' } },
              skillGaps: { type: 'ARRAY', items: { type: 'STRING' } },
            },
          },
        },
      },
      required: ['careers'],
    };

    const { data, live } = await callGeminiStructured<{ careers: CareerPath[] }>(
      apiKey,
      prompt,
      schema,
      () => ({ careers: buildFallbackCareers(activeStudent) })
    );
    setCareerPaths(data.careers);
    setSelectedCompareIds(data.careers.slice(0, 2).map((c) => c.id));
    setSimulatedMasteredSkills([]);
    setLastCallLive(live);
    setCareerLoading(false);
    addToast('Top 4 career paths & unlock graph updated');
  };

  const handleGenerateRoadmap = async () => {
    setLpLoading(true);
    const gapsArr = lpGapsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const prompt = `Generate a ${lpDuration}-week learning roadmap for target role "${lpRole}" closing skill gaps [${gapsArr.join(', ')}] at ${lpWeeklyHours} hours/week. Return JSON with weeks array (weekNumber, milestoneTitle, coreTopics, handsOnMiniProject {title, deliverable}, recommendedResources [{title, type}]).`;
    const schema = {
      type: 'OBJECT',
      properties: {
        weeks: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              weekNumber: { type: 'NUMBER' },
              milestoneTitle: { type: 'STRING' },
              coreTopics: { type: 'ARRAY', items: { type: 'STRING' } },
              handsOnMiniProject: {
                type: 'OBJECT',
                properties: {
                  title: { type: 'STRING' },
                  deliverable: { type: 'STRING' },
                },
              },
              recommendedResources: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    title: { type: 'STRING' },
                    type: { type: 'STRING' },
                  },
                },
              },
            },
          },
        },
      },
      required: ['weeks'],
    };

    const { data, live } = await callGeminiStructured<{ weeks: RoadmapWeek[] }>(
      apiKey,
      prompt,
      schema,
      () => ({ weeks: buildFallbackRoadmap(lpRole, gapsArr, lpDuration) })
    );
    setRoadmapsByStudent((prev) => ({ ...prev, [activeStudent.id]: data.weeks }));
    setCheckedItemsMap((prev) => ({ ...prev, [activeStudent.id]: {} }));
    setLastCallLive(live);
    setLpLoading(false);
    pushAgentLog(
      'Curriculum Agent',
      `Generated ${lpDuration}-Week Roadmap`,
      `Built custom track for ${lpRole} targeting ${gapsArr.slice(0, 3).join(', ')}.`,
      'roadmap'
    );
    addToast(`${lpDuration}-week personalized roadmap generated`);
  };

  const toggleRoadmapCheck = (key: string) => {
    setCheckedItemsMap((prev) => {
      const current = prev[activeStudent.id] || {};
      return {
        ...prev,
        [activeStudent.id]: {
          ...current,
          [key]: !current[key],
        },
      };
    });
    addToast('Progress Saved', 'info');
  };

  const handleStartInterview = () => {
    stopAllVoice();
    const qs = getMockInterviewQuestions(intRole, intMode, intDifficulty, autopilotFocusSkill).map(
      (q, idx) => ({
        questionNumber: idx + 1,
        question: q,
        userAnswer: '',
        evaluation: null,
      })
    );
    setIntQuestions(qs);
    setIntCurrentIdx(0);
    setIntAnswerInput('');
    setVoiceDuration(0);
    setIntShowIdeal(false);
    setIntCompleted(false);
    setIntSessionActive(true);
    speakQuestion(qs[0].question);
    addToast('4-Question Live Voice Mock Session Started', 'info');
  };

  const handleEvaluateAnswer = async () => {
    stopAllVoice();
    if (!intAnswerInput.trim()) {
      addToast('Speak or type an answer first', 'warning');
      return;
    }
    setIntEvaluating(true);
    const currentQ = intQuestions[intCurrentIdx];
    const metrics = analyzeSpeechText(intAnswerInput, Math.max(voiceDuration, 18));
    const codeSnippetContext = codePadContent.trim() ? `\nAttached ${codePadLang} Scratchpad:\n${codePadContent.trim()}` : '';
    const prompt = `Evaluate this ${intDifficulty} ${intMode} interview answer for "${intRole}".\nQuestion: ${currentQ.question}\nSpoken/Written Answer: ${intAnswerInput}${codeSnippetContext}\nSpeech Metrics: ${metrics.wpm} WPM, ${metrics.fillerCount} filler words.\nReturn JSON with clarity (0-10), technicalDepth (0-10), structureStar (0-10), strengths (array), areasToImprove (array), idealSampleAnswer (string).`;
    const schema = {
      type: 'OBJECT',
      properties: {
        clarity: { type: 'NUMBER' },
        technicalDepth: { type: 'NUMBER' },
        structureStar: { type: 'NUMBER' },
        strengths: { type: 'ARRAY', items: { type: 'STRING' } },
        areasToImprove: { type: 'ARRAY', items: { type: 'STRING' } },
        idealSampleAnswer: { type: 'STRING' },
      },
      required: ['clarity', 'technicalDepth', 'structureStar', 'strengths', 'areasToImprove', 'idealSampleAnswer'],
    };

    const { data, live } = await callGeminiStructured<InterviewEvaluation>(
      apiKey,
      prompt,
      schema,
      () => buildFallbackInterviewEval(intAnswerInput + (codePadContent.trim() ? ' ' + codePadContent : ''), intRole, metrics)
    );
    setIntQuestions((prev) =>
      prev.map((item, idx) =>
        idx === intCurrentIdx
          ? { ...item, userAnswer: intAnswerInput, voiceMetrics: metrics, evaluation: data }
          : item
      )
    );
    setLastCallLive(live);
    setIntEvaluating(false);
  };

  // --- Feature A: GitHub Proof-of-Work Audit Handler ---
  const handleRunGitHubAudit = async () => {
    setGhLoading(true);
    const result = await fetchGitHubAudit(ghUsername);
    setGhAuditMap((prev) => ({ ...prev, [activeStudent.id]: result }));
    setGhLoading(false);
    pushAgentLog(
      'Diagnostic Agent',
      `GitHub Verified: @${result.username} (${result.verifiedScore}/100)`,
      `Audited ${result.publicRepos} public repos (${result.topLanguages.map((l) => l.name).join(', ')}) via ${result.source} and stamped Code-Verified badge onto Skill Passport.`,
      'resume'
    );
    addToast(`GitHub @${result.username} verified (${result.source})`);
  };

  // --- Feature D: Judge Pitch Tour Controller ---
  const goToJudgeStep = (step: number | null) => {
    setJudgeTourStep(step);
    if (step === 1) {
      setViewPersona('counselor');
    } else if (step === 2) {
      setViewPersona('student');
      setActiveModule('overview');
    } else if (step === 3) {
      setViewPersona('student');
      setActiveModule('interview');
    } else if (step === 4) {
      setViewPersona('student');
      setShowPassportModal(true);
    }
  };

  // --- Derived 5-Year ROI Chart Data (Feature B) ---
  const admissionRoiData = useMemo(() => {
    return admPrograms.map((prog) => {
      const annualTuition = parseTuitionNumber(prog.estimatedTuition);
      const netAnnual = Math.max(0, annualTuition + roiLivingCost - roiScholarship);
      const twoYearCost = netAnnual * 2;
      const annualSavingsAfterTax = Math.max(15000, Math.round(roiStartingSalary * 0.42));
      const breakEvenMonths = twoYearCost === 0 ? 1 : Math.max(1, Math.round((twoYearCost / annualSavingsAfterTax) * 12));
      const fiveYearNetGain = Math.round(annualSavingsAfterTax * 5 - twoYearCost);
      return {
        name: prog.universityName.split(' ').slice(0, 2).join(' '),
        fullName: prog.universityName,
        tier: prog.tier,
        twoYearCost: Math.round(twoYearCost / 1000),
        fiveYearNetGain: Math.round(fiveYearNetGain / 1000),
        breakEvenMonths,
      };
    });
  }, [admPrograms, roiLivingCost, roiScholarship, roiStartingSalary]);

  // --- Export & Reset Handlers ---
  const passportCredentialId = useMemo(
    () => `PF-2026-${activeStudent.initials}-${String(careerReadinessScore * 37 + activeStudent.semester * 11).slice(0, 4)}`,
    [activeStudent, careerReadinessScore]
  );

  const handleExportHtmlSnapshot = () => {
    const weeks = roadmapsByStudent[activeStudent.id] || [];
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>PathForge AI Verified Passport — ${activeStudent.name}</title>
<style>
  body { font-family: Inter, system-ui, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 32px; }
  .wrap { max-width: 920px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; }
  h1 { margin: 0 0 6px; font-size: 26px; color: #312e81; }
  .meta { color: #64748b; font-size: 14px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
  .kpi b { display: block; font-size: 22px; color: #4f46e5; margin-top: 4px; }
  h2 { font-size: 18px; margin: 24px 0 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
  .week { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; margin-bottom: 10px; }
</style>
</head>
<body>
  <div class="wrap">
    <h1>PathForge AI — Verified Career &amp; Skill Passport</h1>
    <div class="meta">${activeStudent.name} · ${activeStudent.major} (Sem ${activeStudent.semester}) · Credential ID: ${passportCredentialId}</div>
    <div class="grid">
      <div class="kpi">Readiness<b>${careerReadinessScore}%</b></div>
      <div class="kpi">Predicted GPA<b>${(predictedGpaMap[activeStudent.id] ?? activeStudent.gpa).toFixed(2)}</b></div>
      <div class="kpi">Resume ATS<b>${atsScoreMap[activeStudent.id] ?? 75}/100</b></div>
      <div class="kpi">Roadmap<b>${roadmapProgressPct}%</b></div>
    </div>
    <h2>Verified Skill Matrix</h2>
    <ul>${activeStudent.skills.map((s) => `<li><strong>${s.name}</strong>: ${s.level}% (Target benchmark: ${s.benchmark}%)</li>`).join('')}</ul>
    <h2>Active Learning Roadmap (${weeks.length} Weeks)</h2>
    ${weeks.map((w) => `<div class="week"><strong>Week ${w.weekNumber}: ${w.milestoneTitle}</strong><p>Mini-Project: ${w.handsOnMiniProject.title} — ${w.handsOnMiniProject.deliverable}</p></div>`).join('')}
  </div>
</body>
</html>`;
    setExportHtmlContent(html);
    triggerDownload(`pathforge-${activeStudent.name.toLowerCase().replace(/\s+/g, '-')}.html`, html, 'text/html');
    setShowExportModal(true);
    addToast('HTML snapshot generated');
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        activeStudentId,
        students,
        predictedGpaMap,
        atsScoreMap,
        roadmapsByStudent,
        checkedItemsMap,
      },
      null,
      2
    );
    triggerDownload('pathforge-backup.json', payload, 'application/json');
    addToast('JSON backup exported');
  };

  const handleResetDemo = () => {
    setStudents(INITIAL_STUDENTS);
    setActiveStudentId(INITIAL_STUDENTS[0].id);
    setPredictedGpaMap({ 'stu-aarav': 3.88, 'stu-maya': 3.64, 'stu-liam': 3.06 });
    setAtsScoreMap({ 'stu-aarav': 78, 'stu-maya': 74, 'stu-liam': 68 });
    setRoadmapsByStudent({
      'stu-aarav': buildFallbackRoadmap('Full-Stack AI Engineer', ['System Design', 'Docker/Cloud', 'RAG Evals'], 8),
      'stu-maya': buildFallbackRoadmap('Machine Learning Product Analyst', ['A/B Testing', 'MLOps', 'Causal Inference'], 8),
      'stu-liam': buildFallbackRoadmap('Embedded Firmware Engineer', ['RTOS', 'Linux Kernel', 'CAN-FD'], 8),
    });
    setCheckedItemsMap({
      'stu-aarav': { 'w1-t0': true, 'w1-t1': true, 'w1-t2': true, 'w1-p': true, 'w2-t0': true },
      'stu-maya': { 'w1-t0': true, 'w1-t1': true, 'w1-p': true },
      'stu-liam': { 'w1-t0': true },
    });
    setIntervenedStudents({});
    setSimulatedMasteredSkills([]);
    addToast('Demo data reset to defaults', 'info');
  };

  // --- Add Student Modal Form State ---
  const [newName, setNewName] = useState('');
  const [newMajor, setNewMajor] = useState('');
  const [newGpa, setNewGpa] = useState('3.60');
  const [newAttendance, setNewAttendance] = useState('88');
  const [newRole, setNewRole] = useState('');
  const [newSkills, setNewSkills] = useState('Python, React, SQL, Cloud');

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newMajor.trim() || !newRole.trim()) return;
    const gpaNum = Math.min(4.0, Math.max(1.0, parseFloat(newGpa) || 3.5));
    const attNum = Math.min(100, Math.max(40, parseInt(newAttendance, 10) || 85));
    const skillNames = newSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedSkills: SkillItem[] = (skillNames.length ? skillNames : ['Core Engineering', 'Problem Solving', 'Communication']).map(
      (name, i) => ({
        name,
        level: Math.max(42, Math.min(88, 78 - i * 8)),
        benchmark: 82,
      })
    );
    const initials = newName
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const created: StudentProfile = {
      id: `stu-${Date.now()}`,
      name: newName.trim(),
      initials: initials || 'ST',
      avatarColor: 'bg-violet-600',
      major: newMajor.trim(),
      semester: 5,
      gpa: gpaNum,
      attendance: attNum,
      targetRole: newRole.trim(),
      skills: parsedSkills,
      semesterGpas: [
        Number(Math.max(2.2, gpaNum - 0.25).toFixed(2)),
        Number(Math.max(2.4, gpaNum - 0.15).toFixed(2)),
        Number(Math.max(2.5, gpaNum - 0.08).toFixed(2)),
        gpaNum,
      ],
      semesterAttendance: [Math.max(60, attNum - 4), Math.max(65, attNum - 2), attNum - 1, attNum],
      assignmentAvg: Math.min(98, Math.round(gpaNum * 23)),
      midtermAvg: Math.min(96, Math.round(gpaNum * 22)),
      studyHours: 16,
      backlogs: 0,
      interests: [newRole.trim(), 'Applied AI'],
      workStyle: 'Hybrid',
      testScores: 'GRE 316, IELTS 7.5',
      budgetUsd: 40000,
      preferredCountries: 'USA, Germany, Canada',
      targetDegree: `M.S. in ${newMajor.trim()}`,
      extracurriculars: 'Technical Club Member, Capstone Project Lead',
    };

    setStudents((prev) => [...prev, created]);
    setActiveStudentId(created.id);
    setPredictedGpaMap((prev) => ({ ...prev, [created.id]: gpaNum }));
    setAtsScoreMap((prev) => ({ ...prev, [created.id]: 72 }));
    setShowAddStudent(false);
    setNewName('');
    setNewMajor('');
    setNewRole('');
    addToast(`Student Added: ${created.name}`);
  };

  // --- Navigation Metadata ---
  const navItems: { id: ModuleId; label: string; short: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview Dashboard', short: 'Overview', icon: LayoutDashboard },
    { id: 'admission', label: 'AI Admission Assistant', short: 'Admissions', icon: GraduationCap },
    { id: 'performance', label: 'Performance Predictor', short: 'Performance', icon: TrendingUp },
    { id: 'resume', label: 'AI Resume Analyzer', short: 'Resume ATS', icon: FileSearch },
    { id: 'career', label: 'Career Recommender', short: 'Careers', icon: Briefcase },
    { id: 'roadmap', label: 'Learning Path Generator', short: 'Roadmap', icon: Map },
    { id: 'interview', label: 'Voice Interview Prep', short: 'Interview', icon: MessageSquareCode },
  ];

  const currentNav = navItems.find((n) => n.id === activeModule) || navItems[0];

  // --- Derived Charts Data ---
  const semesterTrendData = useMemo(
    () =>
      activeStudent.semesterGpas.map((gpa, idx) => ({
        semester: `Sem ${idx + 1}`,
        gpa,
        attendance: activeStudent.semesterAttendance[idx] ?? activeStudent.attendance,
      })),
    [activeStudent]
  );

  // --- Derived Skill-to-Career Unlock Graph Data (Feature 4) ---
  const uniqueGapSkills = useMemo(() => {
    const set = new Set<string>();
    careerPaths.forEach((c) => c.skillGaps.forEach((g) => set.add(g)));
    return Array.from(set).slice(0, 6);
  }, [careerPaths]);

  const simulatedSalaryLift = useMemo(() => {
    if (simulatedMasteredSkills.length === 0) return 0;
    return simulatedMasteredSkills.length * 9500 + (simulatedMasteredSkills.length >= 2 ? 4000 : 0);
  }, [simulatedMasteredSkills]);

  // --- Derived Final Interview Summary ---
  const interviewSummary = useMemo(() => {
    const evaluated = intQuestions.filter((q) => q.evaluation !== null);
    if (evaluated.length === 0) return null;
    const avgClarity =
      evaluated.reduce((a, q) => a + (q.evaluation?.clarity || 0), 0) / evaluated.length;
    const avgTech =
      evaluated.reduce((a, q) => a + (q.evaluation?.technicalDepth || 0), 0) / evaluated.length;
    const avgStar =
      evaluated.reduce((a, q) => a + (q.evaluation?.structureStar || 0), 0) / evaluated.length;
    const avgWpm =
      evaluated.reduce((a, q) => a + (q.voiceMetrics?.wpm || 135), 0) / evaluated.length;
    const totalFillers = evaluated.reduce((a, q) => a + (q.voiceMetrics?.fillerCount || 0), 0);
    const overall = Number(((avgClarity + avgTech + avgStar) / 3).toFixed(1));
    const verdict: 'Strong Hire' | 'Lean Hire' | 'Needs Practice' =
      overall >= 8.2 ? 'Strong Hire' : overall >= 6.8 ? 'Lean Hire' : 'Needs Practice';
    return {
      avgClarity: Number(avgClarity.toFixed(1)),
      avgTech: Number(avgTech.toFixed(1)),
      avgStar: Number(avgStar.toFixed(1)),
      avgWpm: Math.round(avgWpm),
      totalFillers,
      overall,
      verdict,
    };
  }, [intQuestions]);

  // --- ATS X-Ray Highlighter Renderer (Feature 5) ---
  const renderXrayResume = () => {
    const lines = resumeText.split('\n');
    return (
      <div className="h-[252px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs font-mono leading-relaxed space-y-1">
        {lines.map((line, lIdx) => {
          const lower = line.toLowerCase();
          const hasWeak = WEAK_VERBS.some((v) => lower.includes(v));
          const matchedHere = resumeAnalysis.matchedKeywords.filter((kw) =>
            lower.includes(kw.toLowerCase().split('/')[0])
          );
          return (
            <div key={lIdx} className="flex flex-wrap items-center gap-1">
              <span
                className={
                  hasWeak
                    ? 'bg-amber-100/80 text-amber-900 underline decoration-amber-500 decoration-wavy px-1 rounded'
                    : matchedHere.length > 0
                    ? 'bg-emerald-50 text-slate-900 px-1 rounded border-l-2 border-emerald-500'
                    : 'text-slate-700'
                }
              >
                {line || '\u00A0'}
              </span>
              {hasWeak && (
                <span className="text-[10px] font-sans font-bold px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900">
                  Weak Verb
                </span>
              )}
              {matchedHere.slice(0, 2).map((kw) => (
                <span
                  key={kw}
                  className="text-[10px] font-sans font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800"
                >
                  ✓ {kw}
                </span>
              ))}
            </div>
          );
        })}
      </div>
    );
  };

  // --- Counselor Cohort Analytics (Feature 3) ---
  const cohortRows = useMemo(() => {
    return students.map((stu) => {
      const predGpa = predictedGpaMap[stu.id] ?? stu.gpa;
      const ats = atsScoreMap[stu.id] ?? 72;
      const roadmapPct = getRoadmapPctForStudent(stu.id);
      const readiness = getReadinessForStudent(stu);
      const risk: 'High' | 'Moderate' | 'Low' =
        predGpa < 3.2 || stu.attendance < 76 || stu.backlogs > 0
          ? 'High'
          : predGpa < 3.55 || ats < 75
          ? 'Moderate'
          : 'Low';
      return { stu, predGpa, ats, roadmapPct, readiness, risk };
    });
  }, [students, predictedGpaMap, atsScoreMap, roadmapsByStudent, checkedItemsMap]);

  const activeRoadmap = roadmapsByStudent[activeStudent.id] || [];
  const activeChecks = checkedItemsMap[activeStudent.id] || {};
  const comparedCareers = careerPaths.filter((c) => selectedCompareIds.includes(c.id));

  // ============================================================================
  // 10. RENDER LAYOUT
  // ============================================================================

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans antialiased">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Collapsible Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-white border-r border-slate-200 flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <div className="font-bold text-slate-900 tracking-tight leading-tight flex items-center gap-1">
                  PathForge <span className="text-indigo-600">AI</span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {viewPersona === 'counselor' ? 'Dean / Cohort OS' : 'Education & Career OS'}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {viewPersona === 'counselor' ? (
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/70 shadow-xs"
            >
              <Building2 className="w-4 h-4 shrink-0 text-indigo-600" />
              {!sidebarCollapsed && <span className="truncate">Cohort Early-Warning</span>}
            </button>
          ) : (
            navItems.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveModule(item.id);
                    setMobileMenuOpen(false);
                  }}
                  title={item.label}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/70 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })
          )}

          {/* Quick Verified Passport Button in Sidebar */}
          {!sidebarCollapsed && viewPersona === 'student' && (
            <div className="pt-3 mt-3 border-t border-slate-100">
              <button
                onClick={() => setShowPassportModal(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                <QrCode className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Verified Skill Passport</span>
              </button>
            </div>
          )}
        </nav>

        {/* Pinned Active Student Mini-Card */}
        <div className="p-3 border-t border-slate-200 shrink-0">
          <div
            className={`rounded-xl bg-slate-50 border border-slate-200 p-2.5 flex items-center gap-2.5 ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full ${activeStudent.avatarColor} text-white text-xs font-bold flex items-center justify-center shrink-0`}
            >
              {activeStudent.initials}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 truncate">{activeStudent.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{activeStudent.targetRole}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    GPA {activeStudent.gpa.toFixed(2)}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500">
                    Sem {activeStudent.semester}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider hidden sm:block">
                PathForge AI / {viewPersona === 'counselor' ? 'Institution View' : currentNav.short}
              </div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {viewPersona === 'counselor' ? 'University Dean & Cohort Early-Warning' : currentNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Judge Pitch Tour Button (Feature D) */}
            <button
              onClick={() => goToJudgeStep(1)}
              title="Launch 4-Step Judge Spotlight Tour"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden xl:inline">Judge Tour</span>
            </button>

            {/* Student / Counselor Toggle (Feature 3) */}
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
              <button
                onClick={() => setViewPersona('student')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                  viewPersona === 'student'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => setViewPersona('counselor')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewPersona === 'counselor'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-3 h-3" />
                <span className="hidden sm:inline">Dean</span>
              </button>
            </div>

            {/* Agent Orchestrator Feed Trigger (Feature 2) */}
            <button
              onClick={() => setShowAgentDrawer(true)}
              title="Open Multi-Agent Autopilot Trace"
              className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition-colors"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Agents</span>
              <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[10px]">
                {agentLogs.length}
              </span>
            </button>

            {/* API Status Badge */}
            <button
              onClick={() => setShowApiKeyModal(true)}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                apiKey.trim()
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
              }`}
              title="Configure Gemini API Key"
            >
              <Key className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">
                {apiKey.trim() ? (lastCallLive ? 'Live Gemini API' : 'Gemini Ready') : 'Demo Mode'}
              </span>
            </button>

            {/* Student Switcher */}
            {viewPersona === 'student' && (
              <select
                value={activeStudent.id}
                onChange={(e) => setActiveStudentId(e.target.value)}
                aria-label="Switch Student Profile"
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[130px] sm:max-w-[165px]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.gpa.toFixed(2)})
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => setShowAddStudent(true)}
              className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden lg:inline">Add</span>
            </button>

            <button
              onClick={handleExportHtmlSnapshot}
              title="Export Single-File HTML Snapshot"
              className="hidden sm:inline-flex items-center gap-1 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden 2xl:inline">Export HTML</span>
            </button>

            <button
              onClick={handleExportJson}
              title="Export JSON Backup"
              className="hidden md:inline-flex items-center gap-1 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden 2xl:inline">JSON</span>
            </button>

            <button
              onClick={handleResetDemo}
              title="Reset Demo Data"
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* ================================================================
              COUNSELOR / UNIVERSITY DEAN VIEW (FEATURE 3)
             ================================================================ */}
          {viewPersona === 'counselor' ? (
            <div className="space-y-6">
              {/* Institutional KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                    <span>Active Cohort Tracked</span>
                    <Users className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-slate-900">{cohortRows.length}</div>
                  <p className="text-xs text-slate-500 mt-1">Real-time academic + career telemetry</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                    <span>High-Risk Flagged</span>
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-rose-600">
                    {cohortRows.filter((r) => r.risk === 'High').length}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">GPA &lt; 3.20, Attendance &lt; 76%, or Backlogs</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                    <span>Avg Placement Readiness</span>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-slate-900">
                    {Math.round(
                      cohortRows.reduce((a, r) => a + r.readiness, 0) / Math.max(1, cohortRows.length)
                    )}
                    %
                  </div>
                  <p className="text-xs text-emerald-600 font-medium mt-1">+9.2% projected post-intervention</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                    <span>Interventions Active</span>
                    <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-indigo-600">
                    {Object.values(intervenedStudents).filter(Boolean).length}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Automated 4-week study plans sent</p>
                </div>
              </div>

              {/* Cohort Early-Warning Heatmap Table */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Cohort Early-Warning & Placement Heatmap
                    </h2>
                    <p className="text-xs text-slate-500">
                      Identify struggling students before finals and dispatch AI-generated intervention plans in one click.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const flagged = cohortRows.filter((r) => r.risk !== 'Low');
                      const nextMap: Record<string, boolean> = { ...intervenedStudents };
                      flagged.forEach((r) => {
                        nextMap[r.stu.id] = true;
                      });
                      setIntervenedStudents(nextMap);
                      pushAgentLog(
                        'Counselor Agent',
                        `Batch Dispatched ${flagged.length} Intervention Plans`,
                        `Sent personalized 4-week study schedules and advisor booking links to all flagged students.`,
                        'performance'
                      );
                      addToast(`Dispatched AI interventions to ${flagged.length} at-risk students`);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                  >
                    <Zap className="w-4 h-4" />
                    Batch Dispatch All At-Risk Interventions
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-3 pr-4 font-semibold">Student</th>
                        <th className="py-3 px-3 font-semibold">Risk Status</th>
                        <th className="py-3 px-3 font-semibold">GPA → Pred</th>
                        <th className="py-3 px-3 font-semibold">Attendance</th>
                        <th className="py-3 px-3 font-semibold">ATS Score</th>
                        <th className="py-3 px-3 font-semibold">Readiness</th>
                        <th className="py-3 pl-3 font-semibold text-right">Advisor Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cohortRows.map(({ stu, predGpa, ats, readiness, risk }) => {
                        const isIntervened = !!intervenedStudents[stu.id];
                        return (
                          <tr key={stu.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 pr-4">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={`w-8 h-8 rounded-full ${stu.avatarColor} text-white text-[11px] font-bold flex items-center justify-center shrink-0`}
                                >
                                  {stu.initials}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900">{stu.name}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {stu.major} · Sem {stu.semester}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-3">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                                  risk === 'High'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : risk === 'Moderate'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}
                              >
                                {risk} Risk
                              </span>
                            </td>
                            <td className="py-3.5 px-3 font-semibold text-slate-800">
                              {stu.gpa.toFixed(2)} →{' '}
                              <span className={predGpa < stu.gpa ? 'text-rose-600' : 'text-emerald-600'}>
                                {predGpa.toFixed(2)}
                              </span>
                            </td>
                            <td className="py-3.5 px-3">
                              <span className={stu.attendance < 78 ? 'text-rose-600 font-bold' : 'text-slate-700'}>
                                {stu.attendance}%
                              </span>
                            </td>
                            <td className="py-3.5 px-3 font-semibold text-slate-700">{ats}/100</td>
                            <td className="py-3.5 px-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-indigo-600 rounded-full"
                                    style={{ width: `${readiness}%` }}
                                  />
                                </div>
                                <span className="font-bold text-slate-800">{readiness}%</span>
                              </div>
                            </td>
                            <td className="py-3.5 pl-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setActiveStudentId(stu.id);
                                    setViewPersona('student');
                                    setActiveModule('performance');
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100"
                                >
                                  Inspect
                                </button>
                                <button
                                  onClick={() => {
                                    setIntervenedStudents((prev) => ({ ...prev, [stu.id]: true }));
                                    pushAgentLog(
                                      'Counselor Agent',
                                      `Intervention Sent to ${stu.name}`,
                                      `Assigned 4-week GPA recovery plan + advisor check-in for ${stu.targetRole}.`,
                                      'performance'
                                    );
                                    addToast(`AI Intervention dispatched to ${stu.name}`);
                                  }}
                                  className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                                    isIntervened
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                  }`}
                                >
                                  {isIntervened ? '✓ Plan Sent' : 'Send AI Plan'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* ================================================================
                  MODULE 1: OVERVIEW DASHBOARD
                 ================================================================ */}
              {activeModule === 'overview' && (
                <div className="space-y-6">
                  {/* Closed-Loop Autopilot Hero Banner (Feature 2) */}
                  <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 p-5 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
                        <Cpu className="w-3.5 h-3.5 text-emerald-300" />
                        Closed-Loop Multi-Agent Orchestrator
                      </div>
                      <h2 className="text-base sm:text-lg font-bold">
                        Auto-Diagnose {activeStudent.name.split(' ')[0]}'s Bottlenecks Across All 7 Modules
                      </h2>
                      <p className="text-xs text-indigo-100">
                        One click runs Diagnostic → Curriculum → Interview → Readiness agents to close skill gaps and queue a live voice drill automatically.
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={handleRunAutopilot}
                        disabled={autopilotRunning}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 text-xs sm:text-sm font-bold hover:bg-indigo-50 shadow-sm disabled:opacity-70"
                      >
                        <Zap className="w-4 h-4 text-amber-500" />
                        {autopilotRunning ? 'Agents Running...' : 'Run Closed-Loop Autopilot'}
                      </button>
                      <button
                        onClick={() => setShowPassportModal(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold border border-white/20"
                      >
                        <QrCode className="w-4 h-4" />
                        Skill Passport
                      </button>
                    </div>
                  </div>

                  {/* Top KPI Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                          Career Readiness
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                          +6.4% vs last mo
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-slate-900">{careerReadinessScore}%</span>
                        <span className="text-xs text-slate-500 truncate">for {activeStudent.targetRole}</span>
                      </div>
                      <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all"
                          style={{ width: `${careerReadinessScore}%` }}
                        />
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                          Predicted Next-Term GPA
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            (predictedGpaMap[activeStudent.id] ?? activeStudent.gpa) >= activeStudent.gpa
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          Current {activeStudent.gpa.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-slate-900">
                          {(predictedGpaMap[activeStudent.id] ?? activeStudent.gpa).toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-500">/ 4.00 scale</span>
                      </div>
                      <p className="mt-2.5 text-xs text-slate-500">
                        Synced live from Performance Predictor
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                          Latest Resume ATS Score
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            (atsScoreMap[activeStudent.id] ?? 72) >= 80
                              ? 'bg-emerald-50 text-emerald-700'
                              : (atsScoreMap[activeStudent.id] ?? 72) >= 65
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {(atsScoreMap[activeStudent.id] ?? 72) >= 80 ? 'Strong' : 'Needs Polish'}
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-slate-900">
                          {atsScoreMap[activeStudent.id] ?? 72}
                        </span>
                        <span className="text-xs text-slate-500">/ 100 ATS match</span>
                      </div>
                      <p className="mt-2.5 text-xs text-slate-500">
                        Synced from AI Resume Analyzer
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                          Roadmap Progress
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                          {activeRoadmap.length} Weeks
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-slate-900">{roadmapProgressPct}%</span>
                        <span className="text-xs text-slate-500">milestones completed</span>
                      </div>
                      <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all"
                          style={{ width: `${roadmapProgressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Charts Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h2 className="text-sm font-bold text-slate-900">
                            Academic Trajectory (GPA & Attendance)
                          </h2>
                          <p className="text-xs text-slate-500">
                            Semester-wise performance for {activeStudent.name}
                          </p>
                        </div>
                        <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                          {activeStudent.major}
                        </span>
                      </div>
                      <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={semesterTrendData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="semester" tick={{ fontSize: 12, fill: '#64748b' }} />
                            <YAxis yAxisId="left" domain={[2.5, 4.0]} tick={{ fontSize: 12, fill: '#4f46e5' }} />
                            <YAxis yAxisId="right" orientation="right" domain={[50, 100]} tick={{ fontSize: 12, fill: '#10b981' }} />
                            <Tooltip
                              contentStyle={{
                                borderRadius: '12px',
                                border: '1px solid #e2e8f0',
                                fontSize: '12px',
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Area
                              yAxisId="right"
                              type="monotone"
                              dataKey="attendance"
                              name="Attendance %"
                              fill="#d1fae5"
                              stroke="#10b981"
                              strokeWidth={2}
                            />
                            <Line
                              yAxisId="left"
                              type="monotone"
                              dataKey="gpa"
                              name="Semester GPA"
                              stroke="#4f46e5"
                              strokeWidth={3}
                              dot={{ r: 4, fill: '#4f46e5' }}
                            />
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h2 className="text-sm font-bold text-slate-900">
                            Skill Proficiency vs. Role Benchmark
                          </h2>
                          <p className="text-xs text-slate-500">
                            Target: {activeStudent.targetRole}
                          </p>
                        </div>
                        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                          <button
                            onClick={() => setSkillChartMode('radar')}
                            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 ${
                              skillChartMode === 'radar'
                                ? 'bg-white text-indigo-600 shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            <RadarIcon className="w-3.5 h-3.5" /> Radar
                          </button>
                          <button
                            onClick={() => setSkillChartMode('bar')}
                            className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 ${
                              skillChartMode === 'bar'
                                ? 'bg-white text-indigo-600 shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            <BarChart3 className="w-3.5 h-3.5" /> Bar
                          </button>
                        </div>
                      </div>
                      <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          {skillChartMode === 'radar' ? (
                            <RadarChart data={activeStudent.skills}>
                              <PolarGrid stroke="#e2e8f0" />
                              <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                              <Radar
                                name="Current Skill"
                                dataKey="level"
                                stroke="#4f46e5"
                                fill="#6366f1"
                                fillOpacity={0.35}
                              />
                              <Radar
                                name="Role Benchmark"
                                dataKey="benchmark"
                                stroke="#10b981"
                                fill="#10b981"
                                fillOpacity={0.12}
                              />
                              <Tooltip />
                              <Legend wrapperStyle={{ fontSize: '12px' }} />
                            </RadarChart>
                          ) : (
                            <BarChart data={activeStudent.skills} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                              <Tooltip />
                              <Legend wrapperStyle={{ fontSize: '12px' }} />
                              <Bar dataKey="level" name="Current Skill" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                              <Bar dataKey="benchmark" name="Role Benchmark" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          )}
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={() => setActiveModule('roadmap')}
                      className="text-left bg-white hover:border-indigo-300 rounded-2xl border border-slate-200 p-5 shadow-xs transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Map className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
                        Fix Skill Gaps
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Build an 8-week curriculum targeting{' '}
                        {activeStudent.skills.filter((s) => s.level < 70).map((s) => s.name).join(', ') || 'advanced system design'}.
                      </p>
                    </button>

                    <button
                      onClick={() => setActiveModule('resume')}
                      className="text-left bg-white hover:border-emerald-300 rounded-2xl border border-slate-200 p-5 shadow-xs transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <FileSearch className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
                        PDF X-Ray & Resume ATS
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Drop a PDF resume, highlight weak verbs inline, and upgrade bullets with XYZ metrics.
                      </p>
                    </button>

                    <button
                      onClick={() => setActiveModule('interview')}
                      className="text-left bg-white hover:border-amber-300 rounded-2xl border border-slate-200 p-5 shadow-xs transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <Mic className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
                        Live Voice Mock Interview
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Speak live to the AI interviewer with real-time WPM pacing, filler detection, and STAR scoring.
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* ================================================================
                  MODULE 2: AI ADMISSION ASSISTANT
                 ================================================================ */}
              {activeModule === 'admission' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="xl:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div>
                          <h2 className="text-sm font-bold text-slate-900">Academic & Admission Profile</h2>
                          <p className="text-xs text-slate-500">
                            Match Reach, Target, and Safe graduate programs via Gemini structured analysis.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setAdmGpa(String(activeStudent.gpa));
                              setAdmTests(activeStudent.testScores);
                              setAdmBudget(String(activeStudent.budgetUsd));
                              setAdmCountries(activeStudent.preferredCountries);
                              setAdmField(activeStudent.targetDegree);
                              setAdmExtra(activeStudent.extracurriculars);
                              addToast('Loaded active student profile', 'info');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Load Student Profile
                          </button>
                          <button
                            onClick={() => {
                              setAdmGpa('3.90');
                              setAdmTests('GRE 328 (Q169/V159), IELTS 8.0');
                              setAdmBudget('48000');
                              setAdmCountries('USA, Switzerland, Germany');
                              setAdmField('M.S. in Artificial Intelligence');
                              setAdmExtra('Published IEEE workshop paper, GDSC Lead, 2x Hackathon Winner');
                              addToast('Demo preset loaded', 'info');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-medium text-slate-700 hover:bg-slate-200"
                          >
                            Load Demo Preset
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">GPA / Percentage</label>
                          <input
                            value={admGpa}
                            onChange={(e) => setAdmGpa(e.target.value)}
                            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Test Scores (GRE/IELTS)</label>
                          <input
                            value={admTests}
                            onChange={(e) => setAdmTests(e.target.value)}
                            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Max Annual Budget (USD)</label>
                          <input
                            type="number"
                            value={admBudget}
                            onChange={(e) => setAdmBudget(e.target.value)}
                            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred Countries</label>
                          <input
                            value={admCountries}
                            onChange={(e) => setAdmCountries(e.target.value)}
                            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Target Degree & Field</label>
                          <input
                            value={admField}
                            onChange={(e) => setAdmField(e.target.value)}
                            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Extracurriculars & Research Highlights</label>
                          <textarea
                            rows={2}
                            value={admExtra}
                            onChange={(e) => setAdmExtra(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex justify-end">
                        <button
                          onClick={handleRunAdmissions}
                          disabled={admLoading}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                        >
                          <Sparkles className="w-4 h-4" />
                          {admLoading ? 'Matching Universities...' : 'Generate Reach / Target / Safe Matches'}
                        </button>
                      </div>
                    </div>

                    {admLoading ? (
                      <SkeletonBlock rows={3} />
                    ) : (
                      <div className="space-y-4">
                        {(['Reach', 'Target', 'Safe'] as const).map((tier) => {
                          const tierItems = admPrograms.filter((p) => p.tier === tier);
                          const badgeCls =
                            tier === 'Reach'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : tier === 'Target'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                          return (
                            <div key={tier} className="space-y-2.5">
                              <div className="flex items-center gap-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeCls}`}>
                                  {tier} Tier ({tierItems.length})
                                </span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {tierItems.map((prog, i) => (
                                  <div
                                    key={`${prog.universityName}-${i}`}
                                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between"
                                  >
                                    <div>
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <h3 className="text-sm font-bold text-slate-900">{prog.universityName}</h3>
                                          <p className="text-xs text-indigo-600 font-medium">{prog.programTitle}</p>
                                        </div>
                                        <span className="shrink-0 px-2 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-800">
                                          {prog.admissionProbability}% Match
                                        </span>
                                      </div>
                                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
                                        <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md">
                                          <Globe className="w-3 h-3 text-slate-400" /> {prog.country}
                                        </span>
                                        <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md">
                                          <DollarSign className="w-3 h-3 text-slate-400" /> {prog.estimatedTuition}
                                        </span>
                                        <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md">
                                          <Clock className="w-3 h-3 text-slate-400" /> Due {prog.deadline}
                                        </span>
                                      </div>
                                      <p className="mt-3 text-xs text-slate-600 leading-relaxed">{prog.whyYouMatch}</p>
                                    </div>
                                    <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-emerald-700 font-medium flex items-center gap-1.5">
                                      <Award className="w-3.5 h-3.5 shrink-0" />
                                      <span>{prog.scholarship}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* 5-Year Degree ROI & Break-Even Calculator (Feature B) */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                          <Calculator className="w-3.5 h-3.5" /> 5-Year Degree ROI &amp; Break-Even Calculator
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                          Compare 2-Year Net Cost vs. 5-Year Post-Grad Wealth Gain ($k USD)
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-slate-600">Annual Living Cost</span>
                            <span className="text-slate-900">${roiLivingCost.toLocaleString()}</span>
                          </div>
                          <input
                            type="range"
                            min={8000}
                            max={30000}
                            step={1000}
                            value={roiLivingCost}
                            onChange={(e) => setRoiLivingCost(Number(e.target.value))}
                            className="w-full accent-indigo-600"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-slate-600">Scholarship / yr</span>
                            <span className="text-emerald-700">-${roiScholarship.toLocaleString()}</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={30000}
                            step={1000}
                            value={roiScholarship}
                            onChange={(e) => setRoiScholarship(Number(e.target.value))}
                            className="w-full accent-emerald-600"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-slate-600">Post-Grad Salary</span>
                            <span className="text-indigo-700">${roiStartingSalary.toLocaleString()}</span>
                          </div>
                          <input
                            type="range"
                            min={65000}
                            max={190000}
                            step={5000}
                            value={roiStartingSalary}
                            onChange={(e) => setRoiStartingSalary(Number(e.target.value))}
                            className="w-full accent-indigo-600"
                          />
                        </div>
                      </div>

                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={admissionRoiData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                            <YAxis tick={{ fontSize: 11 }} unit="k" />
                            <Tooltip formatter={(val: any) => `$${val}k`} />
                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                            <Bar dataKey="twoYearCost" name="2-Yr Net Cost ($k)" fill="#f43f5e" radius={[5, 5, 0, 0]} />
                            <Bar dataKey="fiveYearNetGain" name="5-Yr Net Gain ($k)" fill="#10b981" radius={[5, 5, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {admissionRoiData.map((r) => (
                          <span
                            key={r.fullName}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700"
                          >
                            <b>{r.name}:</b>
                            <span className="text-emerald-700 font-bold">{r.breakEvenMonths} mo break-even</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Admission Counselor Chat */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[640px] sticky top-20">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">AI Admission Counselor</h3>
                        <p className="text-xs text-slate-500">Multilingual SOP, visa &amp; aid Q&amp;A</p>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                        <Languages className="w-3.5 h-3.5 text-indigo-600 ml-1" />
                        {(['en', 'hi', 'es'] as const).map((lng) => (
                          <button
                            key={lng}
                            onClick={() => {
                              setCounselorLang(lng);
                              addToast(
                                lng === 'hi'
                                  ? 'Counselor switched to हिन्दी (Hindi)'
                                  : lng === 'es'
                                  ? 'Counselor switched to Español'
                                  : 'Counselor switched to English',
                                'info'
                              );
                            }}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              counselorLang === lng
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {lng}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                      {admMessages.map((m) => (
                        <div
                          key={m.id}
                          className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                              m.role === 'user'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-800 border border-slate-200/70'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      ))}
                      {admChatLoading && (
                        <div className="text-xs text-slate-400 animate-pulse">Counselor is typing...</div>
                      )}
                    </div>
                    <div className="p-3 border-t border-slate-200 space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {['SOP structure tips?', 'Best scholarships for me?'].map((q) => (
                          <button
                            key={q}
                            onClick={() => setAdmChatInput(q)}
                            className="text-[11px] px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={admChatInput}
                          onChange={(e) => setAdmChatInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendAdmissionChat()}
                          placeholder="Ask about SOPs, visas, deadlines..."
                          className="flex-1 h-9 rounded-xl border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                        <button
                          onClick={handleSendAdmissionChat}
                          disabled={admChatLoading}
                          className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ================================================================
                  MODULE 3: STUDENT PERFORMANCE PREDICTION
                 ================================================================ */}
              {activeModule === 'performance' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">
                          "What-If" Academic Parameter Simulator
                        </h2>
                        <p className="text-xs text-slate-500">
                          Drag sliders for instant heuristic feedback, then run a deep Gemini intervention forecast.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-slate-700">Attendance Rate</span>
                            <span className="text-indigo-600">{perfAttendance}%</span>
                          </div>
                          <input
                            type="range"
                            min={40}
                            max={100}
                            value={perfAttendance}
                            onChange={(e) => setPerfAttendance(Number(e.target.value))}
                            className="w-full accent-indigo-600"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-slate-700">Assignment Completion</span>
                            <span className="text-indigo-600">{perfAssignments}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={perfAssignments}
                            onChange={(e) => setPerfAssignments(Number(e.target.value))}
                            className="w-full accent-indigo-600"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-slate-700">Midterm Exam Average</span>
                            <span className="text-indigo-600">{perfMidterms}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={perfMidterms}
                            onChange={(e) => setPerfMidterms(Number(e.target.value))}
                            className="w-full accent-indigo-600"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-slate-700">Weekly Self-Study Hours</span>
                            <span className="text-indigo-600">{perfStudyHours} hrs/wk</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={40}
                            value={perfStudyHours}
                            onChange={(e) => setPerfStudyHours(Number(e.target.value))}
                            className="w-full accent-indigo-600"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-slate-700">Past Failures / Active Backlogs</span>
                            <span className="text-rose-600">{perfBacklogs}</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={5}
                            value={perfBacklogs}
                            onChange={(e) => setPerfBacklogs(Number(e.target.value))}
                            className="w-full accent-rose-600"
                          />
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={handleRunPerformanceForecast}
                          disabled={perfLoading}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                        >
                          <Sparkles className="w-4 h-4" />
                          {perfLoading ? 'Running Deep Forecast...' : 'Run Deep Gemini Forecast'}
                        </button>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col items-center justify-center">
                      <ScoreGauge
                        value={liveHeuristicGpa}
                        max={4}
                        label="Live Simulated GPA"
                        sublabel={`Confidence: ${perfForecast.confidenceScore}%`}
                      />
                      <div className="mt-4 flex items-center gap-2">
                        <span className="text-xs text-slate-500">Risk Tier:</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            liveHeuristicGpa >= 3.5 && perfBacklogs === 0
                              ? 'bg-emerald-50 text-emerald-700'
                              : liveHeuristicGpa >= 3.15
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {liveHeuristicGpa >= 3.5 && perfBacklogs === 0
                            ? 'Low Risk'
                            : liveHeuristicGpa >= 3.15
                            ? 'Moderate Risk'
                            : 'High Risk'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {perfLoading ? (
                    <SkeletonBlock rows={3} />
                  ) : (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                            Watchlist & At-Risk Subjects
                          </h3>
                          <div className="space-y-3">
                            {perfForecast.atRiskSubjects.map((sub, i) => (
                              <div
                                key={i}
                                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
                              >
                                <div>
                                  <p className="text-xs font-bold text-slate-900">{sub.subject}</p>
                                  <p className="text-xs text-slate-600 mt-0.5">{sub.riskReason}</p>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-indigo-700 shrink-0">
                                  Est. {sub.currentProjectedGrade}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-indigo-600" />
                            Primary Impact Drivers
                          </h3>
                          <div className="space-y-2.5">
                            {perfForecast.primaryDrivers.map((d, i) => (
                              <div key={i} className="p-3 rounded-xl border border-slate-200 flex items-start gap-2.5">
                                {d.impact === 'Positive' ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                )}
                                <div>
                                  <p className="text-xs font-bold text-slate-900">{d.factor}</p>
                                  <p className="text-xs text-slate-600 mt-0.5">{d.detail}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <h3 className="text-sm font-bold text-slate-900 mb-4">
                          4-Week Actionable Intervention Plan
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                          {perfForecast.fourWeekInterventionPlan.map((w) => (
                            <div
                              key={w.week}
                              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between"
                            >
                              <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                                  Week {w.week}
                                </span>
                                <h4 className="text-xs font-bold text-slate-900 mt-1">{w.focusGoal}</h4>
                                <p className="text-xs text-slate-600 mt-2">
                                  <span className="font-semibold text-slate-700">Daily habit:</span> {w.dailyHabit}
                                </p>
                              </div>
                              <div className="mt-3 pt-2.5 border-t border-slate-200 text-[11px] font-semibold text-emerald-700">
                                Target: {w.measurableTarget}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ================================================================
                  MODULE 4: AI RESUME ANALYZER + PDF DROP + ATS X-RAY (FEATURE 5)
                 ================================================================ */}
              {activeModule === 'resume' && (
                <div className="space-y-6">
                  {/* Live GitHub Proof-of-Work Auditor (Feature A) */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                          <GitBranch className="w-3.5 h-3.5" /> Live GitHub Proof-of-Work Auditor
                        </div>
                        <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                          Verify Real Code Activity &amp; Stamp "Code-Verified" onto Skill Passport
                        </h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          value={ghUsername}
                          onChange={(e) => setGhUsername(e.target.value)}
                          placeholder="GitHub username (e.g. gaearon)"
                          className="h-9 w-48 rounded-lg border border-slate-200 px-3 text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                        <button
                          onClick={handleRunGitHubAudit}
                          disabled={ghLoading}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-60"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          {ghLoading ? 'Auditing...' : 'Audit Live GitHub'}
                        </button>
                      </div>
                    </div>

                    {ghAuditMap[activeStudent.id] && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              @{ghAuditMap[activeStudent.id].username}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              ✓ Code-Verified ({ghAuditMap[activeStudent.id].verifiedScore}/100)
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {ghAuditMap[activeStudent.id].publicRepos} public repos · {ghAuditMap[activeStudent.id].followers} followers · {ghAuditMap[activeStudent.id].source}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1.5">
                            {ghAuditMap[activeStudent.id].topLanguages.map((l) => (
                              <span
                                key={l.name}
                                className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-indigo-700"
                              >
                                {l.name} ({l.count})
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {ghAuditMap[activeStudent.id].recentRepos.map((repo) => (
                            <a
                              key={repo.name}
                              href={repo.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 transition-colors flex flex-col justify-between"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-slate-900 truncate">{repo.name}</span>
                                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                              </div>
                              <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5">
                                <span>{repo.language}</span>
                                <span>★ {repo.stars}</span>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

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
                    className={`cursor-pointer rounded-2xl border-2 border-dashed p-4 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                      isDraggingFile
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-300 bg-white hover:border-indigo-400'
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
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {uploadedFileName
                            ? `Loaded Resume File: ${uploadedFileName}`
                            : 'Drag & Drop a Real PDF or TXT Resume (or Click to Browse)'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Client-side parser extracts text instantly and highlights weak verbs & JD keywords in ATS X-Ray mode.
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                      Choose PDF / TXT
                    </span>
                  </div>

                  {/* Split Input View */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                          <button
                            onClick={() => setResumeViewMode('edit')}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 ${
                              resumeViewMode === 'edit'
                                ? 'bg-white text-indigo-600 shadow-xs'
                                : 'text-slate-500'
                            }`}
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit Text
                          </button>
                          <button
                            onClick={() => setResumeViewMode('xray')}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 ${
                              resumeViewMode === 'xray'
                                ? 'bg-white text-indigo-600 shadow-xs'
                                : 'text-slate-500'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" /> ATS X-Ray
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            setResumeText(SAMPLE_RESUMES[activeStudent.id] || SAMPLE_RESUMES['stu-aarav']);
                            setUploadedFileName(null);
                            addToast(`Loaded sample resume for ${activeStudent.name}`, 'info');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                        >
                          Load Sample Resume
                        </button>
                      </div>
                      {resumeViewMode === 'edit' ? (
                        <textarea
                          rows={11}
                          value={resumeText}
                          onChange={(e) => setResumeText(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 p-3 text-xs font-mono text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      ) : (
                        renderXrayResume()
                      )}
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-900">Target Role & Job Description</h2>
                        <button
                          onClick={() => {
                            const sample = SAMPLE_JDS[activeStudent.id] || SAMPLE_JDS['stu-aarav'];
                            setTargetJobTitle(sample.title);
                            setJdText(sample.jd);
                            addToast('Loaded sample JD', 'info');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                        >
                          Load Sample JD
                        </button>
                      </div>
                      <input
                        value={targetJobTitle}
                        onChange={(e) => setTargetJobTitle(e.target.value)}
                        placeholder="Target Job Title"
                        className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                      <textarea
                        rows={7}
                        value={jdText}
                        onChange={(e) => setJdText(e.target.value)}
                        className="w-full flex-1 rounded-xl border border-slate-200 p-3 text-xs text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={handleAnalyzeResume}
                          disabled={resumeLoading}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                        >
                          <Sparkles className="w-4 h-4" />
                          {resumeLoading ? 'Scanning ATS Match...' : 'Run ATS Intelligence Scan'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Analysis Results */}
                  {resumeLoading ? (
                    <SkeletonBlock rows={3} />
                  ) : (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col items-center justify-center">
                          <ScoreGauge
                            value={resumeAnalysis.atsScore}
                            max={100}
                            label="ATS Compatibility Score"
                            sublabel={
                              resumeAnalysis.atsScore >= 80
                                ? 'Interview-Ready'
                                : resumeAnalysis.atsScore >= 60
                                ? 'Moderate Match'
                                : 'High Rejection Risk'
                            }
                          />
                        </div>

                        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
                              Matched Keywords ({resumeAnalysis.matchedKeywords.length})
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {resumeAnalysis.matchedKeywords.map((kw) => (
                                <span
                                  key={kw}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                                >
                                  <Check className="w-3 h-3" /> {kw}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-100">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                                Missing High-Impact Keywords ({resumeAnalysis.missingKeywords.length})
                              </h3>
                              <button
                                onClick={() => {
                                  setImportedGaps({
                                    role: targetJobTitle || activeStudent.targetRole,
                                    gaps: resumeAnalysis.missingKeywords,
                                  });
                                  setActiveModule('roadmap');
                                  addToast('Gaps Imported to Learning Path');
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                              >
                                <Map className="w-3.5 h-3.5" />
                                Send Missing Keywords to Learning Path
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {resumeAnalysis.missingKeywords.map((kw) => (
                                <span
                                  key={kw}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200"
                                >
                                  <Plus className="w-3 h-3" /> {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Section-by-Section Critique</h3>
                        <div className="space-y-2">
                          {resumeAnalysis.sectionCritiques.map((sec) => {
                            const isOpen = openCritique === sec.section;
                            return (
                              <div key={sec.section} className="rounded-xl border border-slate-200 overflow-hidden">
                                <button
                                  onClick={() => setOpenCritique(isOpen ? '' : sec.section)}
                                  className="w-full px-4 py-3 bg-slate-50/70 flex items-center justify-between text-left hover:bg-slate-100/70"
                                >
                                  <div className="flex items-center gap-3">
                                    <span className="text-xs font-bold text-slate-900">{sec.section}</span>
                                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-xs font-semibold text-indigo-700">
                                      {sec.score}/100
                                    </span>
                                  </div>
                                  {isOpen ? (
                                    <ChevronUp className="w-4 h-4 text-slate-400" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                  )}
                                </button>
                                {isOpen && (
                                  <div className="px-4 py-3 text-xs text-slate-600 bg-white border-t border-slate-100">
                                    {sec.feedback}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <h3 className="text-sm font-bold text-slate-900 mb-4">
                          Quantified Bullet Rewriter (XYZ / STAR Upgrades)
                        </h3>
                        <div className="space-y-4">
                          {resumeAnalysis.bulletRewrites.map((b, i) => (
                            <div
                              key={i}
                              className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
                            >
                              <div className="p-3 rounded-lg bg-rose-50/60 border border-rose-200/70">
                                <span className="text-[10px] font-bold uppercase text-rose-600">Before (Weak)</span>
                                <p className="text-xs text-slate-700 mt-1">{b.before}</p>
                              </div>
                              <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200/80 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-bold uppercase text-emerald-700">
                                      After (Impactful)
                                    </span>
                                    <button
                                      onClick={() => {
                                        copyTextFallback(b.after);
                                        addToast('Copied to Clipboard');
                                      }}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-emerald-200 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                                    >
                                      <Copy className="w-3 h-3" /> Copy Bullet
                                    </button>
                                  </div>
                                  <p className="text-xs text-slate-900 font-medium mt-1">{b.after}</p>
                                </div>
                                <p className="text-[11px] text-emerald-700 mt-2">{b.impactNote}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ================================================================
                  MODULE 5: CAREER ENGINE + INTERACTIVE SKILL UNLOCK GRAPH (FEATURE 4)
                 ================================================================ */}
              {activeModule === 'career' && (
                <div className="space-y-6">
                  {/* Interactive Skill-to-Career Unlock Graph (Feature 4) */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                          <Layers className="w-3.5 h-3.5" /> Interactive Skill-to-Career Unlock Simulator
                        </div>
                        <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                          Click Missing Skills to Simulate Salary Lift & Role Unlocks
                        </h2>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-right">
                          <div className="text-[10px] font-semibold uppercase text-emerald-700">
                            Projected Salary Lift
                          </div>
                          <div className="text-sm font-bold text-emerald-800">
                            +${simulatedSalaryLift.toLocaleString()} / yr
                          </div>
                        </div>
                        {simulatedMasteredSkills.length > 0 && (
                          <button
                            onClick={() => {
                              setImportedGaps({
                                role: careerPaths[0]?.roleTitle || activeStudent.targetRole,
                                gaps: simulatedMasteredSkills,
                              });
                              setActiveModule('roadmap');
                              addToast('Committed selected skills to Learning Roadmap');
                            }}
                            className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                          >
                            Commit to Roadmap →
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-slate-50 rounded-xl p-4 border border-slate-200">
                      {/* Left Column: Clickable Gap Skill Nodes */}
                      <div className="lg:col-span-5 space-y-2">
                        <div className="text-[11px] font-bold uppercase text-slate-500 mb-2">
                          1. Toggle Missing Skills to Master
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {uniqueGapSkills.map((skill) => {
                            const active = simulatedMasteredSkills.includes(skill);
                            return (
                              <button
                                key={skill}
                                onClick={() =>
                                  setSimulatedMasteredSkills((prev) =>
                                    prev.includes(skill)
                                      ? prev.filter((s) => s !== skill)
                                      : [...prev, skill]
                                  )
                                }
                                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                                  active
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm scale-[1.02]'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                                }`}
                              >
                                {active ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-slate-400" />}
                                {skill}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Center SVG Flow Connectors */}
                      <div className="hidden lg:flex lg:col-span-2 justify-center">
                        <svg viewBox="0 0 120 140" className="w-full h-32">
                          {[20, 52, 86, 120].map((y, idx) => {
                            const unlocked =
                              careerPaths[idx]?.skillGaps.some((g) =>
                                simulatedMasteredSkills.includes(g)
                              ) || false;
                            return (
                              <path
                                key={idx}
                                d={`M 0 70 C 45 70, 65 ${y}, 120 ${y}`}
                                fill="none"
                                stroke={unlocked ? '#4f46e5' : '#cbd5e1'}
                                strokeWidth={unlocked ? 3 : 1.5}
                                strokeDasharray={unlocked ? '0' : '4 4'}
                              />
                            );
                          })}
                        </svg>
                      </div>

                      {/* Right Column: Dynamic Career Role Nodes */}
                      <div className="lg:col-span-5 space-y-2">
                        <div className="text-[11px] font-bold uppercase text-slate-500 mb-2">
                          2. Unlocked Career Trajectories
                        </div>
                        {careerPaths.map((c) => {
                          const hits = c.skillGaps.filter((g) =>
                            simulatedMasteredSkills.includes(g)
                          ).length;
                          const boostedMatch = Math.min(99, c.matchPercentage + hits * 4);
                          return (
                            <div
                              key={c.id}
                              className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between transition-all ${
                                hits > 0
                                  ? 'bg-indigo-50 border-indigo-300 text-indigo-950 shadow-xs'
                                  : 'bg-white border-slate-200 text-slate-700'
                              }`}
                            >
                              <span className="font-bold truncate pr-2">{c.roleTitle}</span>
                              <div className="flex items-center gap-2 shrink-0">
                                {hits > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                    +{hits * 4}% Match
                                  </span>
                                )}
                                <span className="font-bold text-indigo-600">{boostedMatch}%</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Career Inputs */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">Career Discovery Preferences</h2>
                        <p className="text-xs text-slate-500">
                          Match roles by skills, interests, and preferred environment.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setCareerMajor(activeStudent.major);
                          setCareerSkillsText(activeStudent.skills.map((s) => s.name).join(', '));
                          setCareerInterests(activeStudent.interests.join(', '));
                          setCareerWorkStyle(activeStudent.workStyle);
                          addToast('Auto-filled from active profile', 'info');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Auto-Fill from Profile
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Major / Degree</label>
                        <input
                          value={careerMajor}
                          onChange={(e) => setCareerMajor(e.target.value)}
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Current Skills</label>
                        <input
                          value={careerSkillsText}
                          onChange={(e) => setCareerSkillsText(e.target.value)}
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Core Interests</label>
                        <input
                          value={careerInterests}
                          onChange={(e) => setCareerInterests(e.target.value)}
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred Work Style</label>
                        <select
                          value={careerWorkStyle}
                          onChange={(e) => setCareerWorkStyle(e.target.value as StudentProfile['workStyle'])}
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        >
                          <option value="Remote">Remote</option>
                          <option value="Hybrid">Hybrid</option>
                          <option value="High-Growth Startup">High-Growth Startup</option>
                          <option value="Enterprise R&D">Enterprise R&D</option>
                        </select>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={handleRecommendCareers}
                        disabled={careerLoading}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                      >
                        <Sparkles className="w-4 h-4" />
                        {careerLoading ? 'Matching Careers...' : 'Recommend Top 4 Careers'}
                      </button>
                    </div>
                  </div>

                  {/* Career Cards Grid */}
                  {careerLoading ? (
                    <SkeletonBlock rows={2} />
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {careerPaths.map((c) => {
                          const isCompared = selectedCompareIds.includes(c.id);
                          const demandCls =
                            c.marketDemand === 'Surging'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : c.marketDemand === 'High'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200';
                          return (
                            <div
                              key={c.id}
                              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all flex flex-col justify-between ${
                                isCompared ? 'border-indigo-400 ring-1 ring-indigo-200' : 'border-slate-200'
                              }`}
                            >
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h3 className="text-sm font-bold text-slate-900">{c.roleTitle}</h3>
                                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${demandCls}`}>
                                        {c.marketDemand} Demand
                                      </span>
                                    </div>
                                    <p className="text-xs font-semibold text-slate-600 mt-1">
                                      {c.salaryRange} · Ready in {c.timeToReadiness}
                                    </p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className="text-lg font-bold text-indigo-600">{c.matchPercentage}%</span>
                                    <div className="text-[10px] text-slate-400 font-medium">Match</div>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-600 mt-3 leading-relaxed">{c.dayInTheLife}</p>

                                <div className="mt-3 space-y-2">
                                  <div className="flex flex-wrap gap-1.5">
                                    {c.matchedSkills.map((sk) => (
                                      <span
                                        key={sk}
                                        className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-medium"
                                      >
                                        ✓ {sk}
                                      </span>
                                    ))}
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {c.skillGaps.map((g) => (
                                      <span
                                        key={g}
                                        className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[11px] font-medium"
                                      >
                                        + Gap: {g}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={isCompared}
                                    onChange={() => {
                                      setSelectedCompareIds((prev) =>
                                        prev.includes(c.id)
                                          ? prev.filter((id) => id !== c.id)
                                          : prev.length < 3
                                          ? [...prev, c.id]
                                          : prev
                                      );
                                    }}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                  />
                                  Compare (max 3)
                                </label>
                                <button
                                  onClick={() => {
                                    setImportedGaps({ role: c.roleTitle, gaps: c.skillGaps });
                                    setActiveModule('roadmap');
                                    addToast(`Loaded ${c.roleTitle} gaps into Learning Path`);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                                >
                                  Build Learning Roadmap <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {comparedCareers.length >= 2 && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs overflow-x-auto">
                          <h3 className="text-sm font-bold text-slate-900 mb-3">
                            Side-by-Side Career Comparison Matrix
                          </h3>
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-slate-200 text-slate-500">
                                <th className="py-2.5 pr-4 font-semibold">Attribute</th>
                                {comparedCareers.map((c) => (
                                  <th key={c.id} className="py-2.5 px-3 font-bold text-slate-900">
                                    {c.roleTitle}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              <tr>
                                <td className="py-2.5 pr-4 font-semibold text-slate-600">Match Score</td>
                                {comparedCareers.map((c) => (
                                  <td key={c.id} className="py-2.5 px-3 font-bold text-indigo-600">
                                    {c.matchPercentage}%
                                  </td>
                                ))}
                              </tr>
                              <tr>
                                <td className="py-2.5 pr-4 font-semibold text-slate-600">Avg Salary (USD)</td>
                                {comparedCareers.map((c) => (
                                  <td key={c.id} className="py-2.5 px-3 text-slate-800">
                                    {c.salaryRange}
                                  </td>
                                ))}
                              </tr>
                              <tr>
                                <td className="py-2.5 pr-4 font-semibold text-slate-600">Market Demand</td>
                                {comparedCareers.map((c) => (
                                  <td key={c.id} className="py-2.5 px-3 text-slate-800">
                                    {c.marketDemand}
                                  </td>
                                ))}
                              </tr>
                              <tr>
                                <td className="py-2.5 pr-4 font-semibold text-slate-600">Time to Readiness</td>
                                {comparedCareers.map((c) => (
                                  <td key={c.id} className="py-2.5 px-3 text-slate-800">
                                    {c.timeToReadiness}
                                  </td>
                                ))}
                              </tr>
                              <tr>
                                <td className="py-2.5 pr-4 font-semibold text-slate-600">Key Skill Gaps</td>
                                {comparedCareers.map((c) => (
                                  <td key={c.id} className="py-2.5 px-3 text-slate-600">
                                    {c.skillGaps.join(', ')}
                                  </td>
                                ))}
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* ================================================================
                  MODULE 6: PERSONALIZED LEARNING PATH GENERATOR
                 ================================================================ */}
              {activeModule === 'roadmap' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">Roadmap Configuration</h2>
                        <p className="text-xs text-slate-500">
                          Checking off milestones updates your Overview Dashboard KPI & Verified Skill Passport in real time.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => {
                            setRoadmapFocusMode((v) => !v);
                            addToast(
                              !roadmapFocusMode
                                ? 'ADHD / Low-Cognitive-Load Focus Mode ON'
                                : 'Full Curriculum Grid Restored',
                              'info'
                            );
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            roadmapFocusMode
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <Focus className="w-3.5 h-3.5" />
                          {roadmapFocusMode ? 'Focus Mode: ON' : 'Focus Mode'}
                        </button>
                        <button
                          onClick={() => {
                            const fromResume = resumeAnalysis.missingKeywords;
                          const fromCareer = careerPaths[0]?.skillGaps || [];
                          const merged = Array.from(new Set([...fromResume.slice(0, 3), ...fromCareer.slice(0, 2)]));
                          setLpGapsText(merged.join(', '));
                          addToast('Gaps Imported to Learning Path');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                      >
                        <Database className="w-3.5 h-3.5" />
                        Import Gaps from Resume / Career Engine
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Target Role</label>
                        <input
                          value={lpRole}
                          onChange={(e) => setLpRole(e.target.value)}
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Skill Gaps (comma-separated)</label>
                        <input
                          value={lpGapsText}
                          onChange={(e) => setLpGapsText(e.target.value)}
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Hrs/Wk</label>
                          <input
                            type="number"
                            min={4}
                            max={40}
                            value={lpWeeklyHours}
                            onChange={(e) => setLpWeeklyHours(Number(e.target.value) || 10)}
                            className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Duration</label>
                          <select
                            value={lpDuration}
                            onChange={(e) => setLpDuration(Number(e.target.value) as 4 | 8 | 12)}
                            className="w-full h-9 rounded-lg border border-slate-200 px-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          >
                            <option value={4}>4 Weeks</option>
                            <option value={8}>8 Weeks</option>
                            <option value={12}>12 Weeks</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                      <div className="flex-1 min-w-[220px]">
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-slate-700">Overall Completion</span>
                          <span className="text-emerald-600">{roadmapProgressPct}%</span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                            style={{ width: `${roadmapProgressPct}%` }}
                          />
                        </div>
                      </div>
                      <button
                        onClick={handleGenerateRoadmap}
                        disabled={lpLoading}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                      >
                        <Sparkles className="w-4 h-4" />
                        {lpLoading ? 'Building Curriculum...' : 'Generate Personalized Roadmap'}
                      </button>
                    </div>
                  </div>

                  {lpLoading ? (
                    <SkeletonBlock rows={4} />
                  ) : roadmapFocusMode ? (
                    (() => {
                      let nextTask: { key: string; week: number; title: string; label: string; isProject: boolean } | null = null;
                      for (const w of activeRoadmap) {
                        for (let i = 0; i < w.coreTopics.length; i++) {
                          const k = `w${w.weekNumber}-t${i}`;
                          if (!activeChecks[k]) {
                            nextTask = { key: k, week: w.weekNumber, title: w.milestoneTitle, label: w.coreTopics[i], isProject: false };
                            break;
                          }
                        }
                        if (nextTask) break;
                        const pk = `w${w.weekNumber}-p`;
                        if (!activeChecks[pk]) {
                          nextTask = {
                            key: pk,
                            week: w.weekNumber,
                            title: w.milestoneTitle,
                            label: `${w.handsOnMiniProject.title}: ${w.handsOnMiniProject.deliverable}`,
                            isProject: true,
                          };
                          break;
                        }
                      }
                      return (
                        <div className="bg-white rounded-3xl border-2 border-indigo-200 p-8 shadow-sm max-w-2xl mx-auto text-center space-y-5">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                            <Focus className="w-3.5 h-3.5" /> Distraction-Free Next Step
                          </span>
                          {nextTask ? (
                            <>
                              <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                                  Week {nextTask.week} · {nextTask.title}
                                </p>
                                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-2 leading-snug">
                                  {nextTask.label}
                                </h3>
                              </div>
                              <div className="flex flex-wrap justify-center gap-3 pt-2">
                                <button
                                  onClick={() => toggleRoadmapCheck(nextTask!.key)}
                                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 shadow-sm"
                                >
                                  <CheckCircle2 className="w-4 h-4" /> Mark Complete &amp; Load Next Step
                                </button>
                                <button
                                  onClick={() => setRoadmapFocusMode(false)}
                                  className="px-4 py-3 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                  Exit Focus Mode
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="space-y-3">
                              <h3 className="text-xl font-bold text-emerald-700">100% Roadmap Complete!</h3>
                              <p className="text-xs text-slate-600">Every topic and mini-project is checked off.</p>
                              <button
                                onClick={() => setShowPassportModal(true)}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
                              >
                                <QrCode className="w-4 h-4 text-emerald-400" /> Open Verified Skill Passport
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeRoadmap.map((w) => {
                        const weekKeys = [
                          ...w.coreTopics.map((_, i) => `w${w.weekNumber}-t${i}`),
                          `w${w.weekNumber}-p`,
                        ];
                        const weekDone = weekKeys.filter((k) => activeChecks[k]).length;
                        const weekComplete = weekDone === weekKeys.length;

                        return (
                          <div
                            key={w.weekNumber}
                            className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition-all ${
                              weekComplete ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
                                  Week {w.weekNumber}
                                </span>
                                <span className="text-xs font-semibold text-slate-500">
                                  {weekDone}/{weekKeys.length} tasks
                                </span>
                              </div>
                              <h3 className="text-sm font-bold text-slate-900">{w.milestoneTitle}</h3>

                              <div className="mt-3 space-y-2">
                                {w.coreTopics.map((topic, idx) => {
                                  const key = `w${w.weekNumber}-t${idx}`;
                                  const checked = !!activeChecks[key];
                                  return (
                                    <label
                                      key={key}
                                      className="flex items-start gap-2.5 text-xs cursor-pointer group"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleRoadmapCheck(key)}
                                        className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                      />
                                      <span
                                        className={
                                          checked
                                            ? 'line-through text-slate-400'
                                            : 'text-slate-700 group-hover:text-slate-900'
                                        }
                                      >
                                        {topic}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>

                              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                                <label className="flex items-start gap-2.5 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={!!activeChecks[`w${w.weekNumber}-p`]}
                                    onChange={() => toggleRoadmapCheck(`w${w.weekNumber}-p`)}
                                    className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                  />
                                  <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                                      Hands-On Mini-Project
                                    </span>
                                    <p className="text-xs font-bold text-slate-900">
                                      {w.handsOnMiniProject.title}
                                    </p>
                                    <p className="text-xs text-slate-600 mt-0.5">
                                      {w.handsOnMiniProject.deliverable}
                                    </p>
                                  </div>
                                </label>
                              </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                              {w.recommendedResources.map((r, i) => {
                                const RIcon =
                                  r.type === 'Video'
                                    ? Video
                                    : r.type === 'Repo'
                                    ? GitBranch
                                    : r.type === 'Docs'
                                    ? FileText
                                    : BookOpen;
                                return (
                                  <span
                                    key={i}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-medium text-slate-700"
                                  >
                                    <RIcon className="w-3 h-3 text-indigo-600" />
                                    {r.type}: {r.title}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ================================================================
                  MODULE 7: LIVE VOICE AI INTERVIEW PREP (FEATURE 1)
                 ================================================================ */}
              {activeModule === 'interview' && (
                <div className="space-y-6">
                  {/* Setup Bar */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                    {autopilotFocusSkill && (
                      <div className="px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-800 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <Cpu className="w-4 h-4 text-indigo-600" />
                          Autopilot Queued Drill: Question #1 will specifically test "{autopilotFocusSkill}"
                        </span>
                        <button
                          onClick={() => setAutopilotFocusSkill(undefined)}
                          className="text-indigo-500 hover:text-indigo-800"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Target Role</label>
                        <input
                          value={intRole}
                          onChange={(e) => setIntRole(e.target.value)}
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Difficulty</label>
                        <select
                          value={intDifficulty}
                          onChange={(e) =>
                            setIntDifficulty(e.target.value as 'Junior/Intern' | 'Mid-Level' | 'FAANG/Senior')
                          }
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        >
                          <option value="Junior/Intern">Junior / Intern</option>
                          <option value="Mid-Level">Mid-Level</option>
                          <option value="FAANG/Senior">FAANG / Senior</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Interview Mode</label>
                        <select
                          value={intMode}
                          onChange={(e) =>
                            setIntMode(e.target.value as 'Technical' | 'Behavioral STAR' | 'Mixed')
                          }
                          className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        >
                          <option value="Mixed">Mixed</option>
                          <option value="Technical">Technical</option>
                          <option value="Behavioral STAR">Behavioral STAR</option>
                        </select>
                      </div>
                      <button
                        onClick={handleStartInterview}
                        className="h-9 px-4 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 inline-flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4" />
                        Start 4-Question Mock Session
                      </button>
                    </div>
                  </div>

                  {/* Empty Welcome State */}
                  {!intSessionActive && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-xs">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                        <Mic className="w-6 h-6" />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">
                        Live Voice AI Interviewer Ready
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5">
                        Speak live using your microphone (or trigger Live Voice Simulation for stage demos) with real-time WPM pacing, filler-word tracking, and structured Gemini rubric scoring.
                      </p>
                      <button
                        onClick={handleStartInterview}
                        className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                      >
                        <Mic className="w-4 h-4" /> Launch Mock Session Now
                      </button>
                    </div>
                  )}

                  {/* Active Session Loop */}
                  {intSessionActive && !intCompleted && intQuestions[intCurrentIdx] && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                            Question {intCurrentIdx + 1} of {intQuestions.length}
                          </span>
                          <button
                            onClick={() => {
                              const next = !ttsEnabled;
                              setTtsEnabled(next);
                              if (!next && window.speechSynthesis) window.speechSynthesis.cancel();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            {ttsEnabled ? <Volume2 className="w-3.5 h-3.5 text-indigo-600" /> : <VolumeX className="w-3.5 h-3.5" />}
                            {ttsEnabled ? 'Interviewer Voice On' : 'Muted'}
                          </button>
                        </div>
                        <div className="flex gap-1.5">
                          {intQuestions.map((q, idx) => (
                            <span
                              key={q.questionNumber}
                              className={`h-2 w-8 rounded-full ${
                                idx < intCurrentIdx
                                  ? 'bg-emerald-500'
                                  : idx === intCurrentIdx
                                  ? 'bg-indigo-600'
                                  : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                        <p className="text-sm font-bold text-slate-900 leading-relaxed">
                          {intQuestions[intCurrentIdx].question}
                        </p>
                        <button
                          onClick={() => speakQuestion(intQuestions[intCurrentIdx].question)}
                          title="Read question aloud"
                          className="p-2 rounded-lg bg-white border border-slate-200 text-indigo-600 hover:bg-indigo-50 shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Live Voice Controls & Speaking Analytics Bar */}
                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={toggleLiveMic}
                            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                              isRecording
                                ? 'bg-rose-600 text-white animate-pulse'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                            }`}
                          >
                            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            {isRecording ? 'Stop Live Mic' : 'Speak Live Answer'}
                          </button>
                          <button
                            onClick={handleSimulateLiveVoice}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Activity className="w-3.5 h-3.5 text-emerald-600" />
                            Simulate Live Voice
                          </button>
                        </div>

                        {/* Animated Waveform + Real-Time Speech Telemetry */}
                        <div className="flex items-center gap-4">
                          {(isRecording || isSimulatingVoice) && (
                            <div className="flex items-end gap-0.5 h-5" aria-label="Live Audio Waveform">
                              {[12, 20, 14, 22, 10, 18, 15].map((h, i) => (
                                <span
                                  key={i}
                                  className="w-1 bg-indigo-600 rounded-full animate-pulse"
                                  style={{ height: `${h}px`, animationDelay: `${i * 80}ms` }}
                                />
                              ))}
                            </div>
                          )}
                          <div className="flex items-center gap-3 text-xs">
                            <span className="px-2 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                              Pace: <b className="text-indigo-600">{liveVoiceMetrics.wpm} WPM</b>
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                              Fillers:{' '}
                              <b className={liveVoiceMetrics.fillerCount > 2 ? 'text-rose-600' : 'text-emerald-600'}>
                                {liveVoiceMetrics.fillerCount}
                              </b>
                            </span>
                            <span className="hidden sm:inline px-2 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                              {voiceDuration}s
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Response Workspace</span>
                        <button
                          onClick={() => setShowCodePad((v) => !v)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100"
                        >
                          <Terminal className="w-3.5 h-3.5" />
                          {showCodePad ? 'Hide Code & Arch Scratchpad' : 'Open Split-Screen Code Scratchpad'}
                        </button>
                      </div>

                      <div className={`grid grid-cols-1 ${showCodePad ? 'lg:grid-cols-2' : ''} gap-4`}>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-slate-600">
                              Live Transcript / Spoken Response
                            </label>
                            <button
                              onClick={() =>
                                setIntAnswerInput(
                                  `In my recent ${intRole} capstone project, we hit a bottleneck where request latency crossed 1.1s under 500 concurrent users. I profiled the hot queries, added composite indexes plus a Redis TTL cache, and introduced automated load tests in CI. That cut p95 latency by 48% to 340ms and eliminated timeout errors during demo week.`
                                )
                              }
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                            >
                              Insert Sample Candidate Answer
                            </button>
                          </div>
                          <textarea
                            rows={6}
                            value={intAnswerInput}
                            onChange={(e) => setIntAnswerInput(e.target.value)}
                            placeholder="Speak into your mic or type your structured STAR answer here..."
                            className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>

                        {showCodePad && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <label className="text-xs font-semibold text-slate-600">
                                  Code / Architecture Scratchpad
                                </label>
                                <select
                                  value={codePadLang}
                                  onChange={(e) => setCodePadLang(e.target.value as any)}
                                  className="h-6 rounded border border-slate-200 px-1.5 text-[11px] bg-white font-semibold text-slate-700"
                                >
                                  <option value="System Design">System Design</option>
                                  <option value="TypeScript">TypeScript</option>
                                  <option value="Python">Python</option>
                                  <option value="C++">C++</option>
                                </select>
                              </div>
                              <button
                                onClick={() =>
                                  setCodePadContent(
                                    `// ${intRole} High-Scale Architecture
Client -> API Gateway (Rate Limit: 1k RPS)
  -> Redis Cache (TTL 60s, p95 < 15ms)
  -> Async Worker Queue (Retries + DLQ)
  -> PostgreSQL Primary + Read Replica`
                                  )
                                }
                                className="px-2 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-medium hover:bg-slate-800"
                              >
                                Insert Arch Template
                              </button>
                            </div>
                            <textarea
                              rows={6}
                              value={codePadContent}
                              onChange={(e) => setCodePadContent(e.target.value)}
                              placeholder="Sketch system components, API contracts, or pseudocode while speaking..."
                              className="w-full rounded-xl border border-slate-800 bg-slate-950 text-emerald-300 p-3 text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-3">
                        {!intQuestions[intCurrentIdx].evaluation ? (
                          <button
                            onClick={handleEvaluateAnswer}
                            disabled={intEvaluating}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                          >
                            <Sparkles className="w-4 h-4" />
                            {intEvaluating ? 'Evaluating Answer...' : 'Submit & Evaluate Answer'}
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              stopAllVoice();
                              if (intCurrentIdx + 1 < intQuestions.length) {
                                const nextIdx = intCurrentIdx + 1;
                                setIntCurrentIdx(nextIdx);
                                setIntAnswerInput('');
                                setVoiceDuration(0);
                                setIntShowIdeal(false);
                                speakQuestion(intQuestions[nextIdx].question);
                              } else {
                                setIntCompleted(true);
                              }
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
                          >
                            {intCurrentIdx + 1 < intQuestions.length ? 'Next Question' : 'View Final Scorecard'}
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {intEvaluating && <SkeletonBlock rows={2} />}

                      {intQuestions[intCurrentIdx].evaluation && (
                        <div className="pt-4 border-t border-slate-200 space-y-4">
                          <div className="grid grid-cols-3 gap-3">
                            {[
                              { label: 'Clarity', val: intQuestions[intCurrentIdx].evaluation!.clarity },
                              { label: 'Technical Depth', val: intQuestions[intCurrentIdx].evaluation!.technicalDepth },
                              { label: 'Structure / STAR', val: intQuestions[intCurrentIdx].evaluation!.structureStar },
                            ].map((m) => (
                              <div key={m.label} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                                <div className="text-xs font-medium text-slate-500">{m.label}</div>
                                <div className="text-2xl font-bold text-indigo-600 mt-1">{m.val}/10</div>
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
                              <h4 className="text-xs font-bold text-emerald-800 mb-2">Strengths</h4>
                              <ul className="space-y-1 text-xs text-emerald-900 list-disc pl-4">
                                {intQuestions[intCurrentIdx].evaluation!.strengths.map((s, i) => (
                                  <li key={i}>{s}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
                              <h4 className="text-xs font-bold text-amber-800 mb-2">Areas to Improve</h4>
                              <ul className="space-y-1 text-xs text-amber-900 list-disc pl-4">
                                {intQuestions[intCurrentIdx].evaluation!.areasToImprove.map((s, i) => (
                                  <li key={i}>{s}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200 overflow-hidden">
                            <button
                              onClick={() => setIntShowIdeal((v) => !v)}
                              className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-800"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Lightbulb className="w-4 h-4 text-amber-500" />
                                Ideal High-Scoring Sample Answer
                              </span>
                              {intShowIdeal ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                            {intShowIdeal && (
                              <div className="p-4 text-xs text-slate-700 bg-white leading-relaxed">
                                {intQuestions[intCurrentIdx].evaluation!.idealSampleAnswer}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Final Readiness Scorecard */}
                  {intCompleted && interviewSummary && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                            Final Interview Readiness Scorecard
                          </span>
                          <h2 className="text-xl font-bold text-slate-900 mt-1">
                            {intRole} ({intDifficulty})
                          </h2>
                        </div>
                        <span
                          className={`px-4 py-2 rounded-xl text-sm font-bold border ${
                            interviewSummary.verdict === 'Strong Hire'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : interviewSummary.verdict === 'Lean Hire'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          Recommendation: {interviewSummary.verdict} ({interviewSummary.overall}/10)
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <p className="text-[11px] text-slate-500 font-medium">Avg Clarity</p>
                          <p className="text-xl font-bold text-slate-900 mt-1">{interviewSummary.avgClarity}/10</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <p className="text-[11px] text-slate-500 font-medium">Tech Depth</p>
                          <p className="text-xl font-bold text-slate-900 mt-1">{interviewSummary.avgTech}/10</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <p className="text-[11px] text-slate-500 font-medium">STAR Method</p>
                          <p className="text-xl font-bold text-slate-900 mt-1">{interviewSummary.avgStar}/10</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <p className="text-[11px] text-slate-500 font-medium">Avg Pace</p>
                          <p className="text-xl font-bold text-indigo-600 mt-1">{interviewSummary.avgWpm} WPM</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <p className="text-[11px] text-slate-500 font-medium">Total Fillers</p>
                          <p className="text-xl font-bold text-emerald-600 mt-1">{interviewSummary.totalFillers}</p>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200/70">
                        <h3 className="text-xs font-bold text-indigo-900 uppercase tracking-wide mb-2">
                          Top 3 Focus Takeaways
                        </h3>
                        <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                          <li>Lead every architectural answer with explicit scale assumptions and latency budgets.</li>
                          <li>Always quantify final business or engineering deltas (%, ms, cost saved) in the Result step.</li>
                          <li>Highlight one trade-off or rejected alternative to demonstrate senior-level judgment.</li>
                        </ul>
                      </div>

                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          onClick={() => setShowPassportModal(true)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                        >
                          <QrCode className="w-4 h-4 text-emerald-400" /> Mint Verified Skill Passport
                        </button>
                        <button
                          onClick={handleStartInterview}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                        >
                          <RefreshCw className="w-4 h-4" /> Start New Mock Session
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ====================================================================
          RIGHT DRAWER: MULTI-AGENT AUTOPILOT TRACE (FEATURE 2)
         ==================================================================== */}
      {showAgentDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-indigo-600" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">PathForge Multi-Agent Trace</h2>
                  <p className="text-[11px] text-slate-500">Live closed-loop cross-module orchestration</p>
                </div>
              </div>
              <button onClick={() => setShowAgentDrawer(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600">
                Active Context: <b>{activeStudent.name}</b>
              </span>
              <button
                onClick={handleRunAutopilot}
                disabled={autopilotRunning}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-60"
              >
                <Zap className="w-3.5 h-3.5" />
                {autopilotRunning ? 'Running...' : 'Trigger Autopilot'}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {agentLogs.map((log) => (
                <div key={log.id} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {log.agent}
                    </span>
                    <span className="text-slate-400">{log.timestamp}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-900">{log.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{log.detail}</p>
                  {log.targetModule && (
                    <button
                      onClick={() => {
                        setViewPersona('student');
                        setActiveModule(log.targetModule!);
                        setShowAgentDrawer(false);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline pt-1"
                    >
                      Inspect in Module <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: VERIFIED SKILL PASSPORT (FEATURE 5)
         ==================================================================== */}
      {showPassportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-6 text-white">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl ${activeStudent.avatarColor} text-white font-bold flex items-center justify-center text-base shadow-md`}>
                    {activeStudent.initials}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        <ShieldCheck className="w-3.5 h-3.5" /> PathForge Verified Credential
                      </span>
                      {ghAuditMap[activeStudent.id] && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 border border-emerald-300/40 text-[10px] font-bold text-emerald-200">
                          ✓ GitHub Code-Verified (@{ghAuditMap[activeStudent.id].username})
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold leading-tight mt-0.5">{activeStudent.name}</h2>
                    <p className="text-xs text-indigo-200">
                      {activeStudent.major} · Target: {activeStudent.targetRole}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowPassportModal(false)} className="text-indigo-200 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-5">
                <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                  <div className="text-[10px] text-indigo-200 uppercase">Readiness</div>
                  <div className="text-xl font-bold text-white mt-0.5">{careerReadinessScore}%</div>
                </div>
                <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                  <div className="text-[10px] text-indigo-200 uppercase">ATS Score</div>
                  <div className="text-xl font-bold text-emerald-300 mt-0.5">{atsScoreMap[activeStudent.id] ?? 75}/100</div>
                </div>
                <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                  <div className="text-[10px] text-indigo-200 uppercase">Roadmap</div>
                  <div className="text-xl font-bold text-white mt-0.5">{roadmapProgressPct}%</div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Verified Technical Competencies
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {activeStudent.skills.map((s) => (
                    <span
                      key={s.name}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                        s.level >= 75
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {s.name} ({s.level}%)
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Cryptographic Credential ID
                  </div>
                  <div className="text-sm font-mono font-bold text-slate-900">{passportCredentialId}</div>
                  <p className="text-[11px] text-slate-500">
                    Scan QR to verify GPA ({activeStudent.gpa.toFixed(2)}), ATS match, and completed roadmap sprints.
                  </p>
                </div>
                <DeterministicQrSvg seed={`${passportCredentialId}-${activeStudent.name}`} />
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  onClick={() => {
                    copyTextFallback(`https://pathforge.ai/verify/${passportCredentialId}`);
                    addToast('Verification link copied to clipboard');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Share2 className="w-3.5 h-3.5" /> Copy Verification Link
                </button>
                <button
                  onClick={() => {
                    setShowPassportModal(false);
                    handleExportHtmlSnapshot();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                >
                  <Download className="w-3.5 h-3.5" /> Export Passport HTML
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODALS (ADD STUDENT, API KEY, EXPORT HTML FALLBACK)
         ==================================================================== */}
      {showAddStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateStudent}
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" /> Add Custom Student Profile
              </h2>
              <button type="button" onClick={() => setShowAddStudent(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Priya Nair"
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Major / Program *</label>
                <input
                  required
                  value={newMajor}
                  onChange={(e) => setNewMajor(e.target.value)}
                  placeholder="e.g., B.Tech Artificial Intelligence"
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Current GPA (0–4)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max="4"
                    value={newGpa}
                    onChange={(e) => setNewGpa(e.target.value)}
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Attendance %</label>
                  <input
                    type="number"
                    min="40"
                    max="100"
                    value={newAttendance}
                    onChange={(e) => setNewAttendance(e.target.value)}
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Target Role *</label>
                <input
                  required
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g., AI Systems Engineer"
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Skills (comma-separated)</label>
                <input
                  value={newSkills}
                  onChange={(e) => setNewSkills(e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddStudent(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                Create & Activate Student
              </button>
            </div>
          </form>
        </div>
      )}

      {showApiKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" /> Gemini 2.5 Flash API Connection
              </h2>
              <button onClick={() => setShowApiKeyModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your Gemini API key to run live structured JSON requests against <code className="bg-slate-100 px-1 rounded">gemini-2.5-flash</code>. Leave blank to stay in deterministic Demo Fallback Mode.
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <div className="flex justify-between items-center pt-1">
              <button
                onClick={() => {
                  setApiKey('');
                  setLastCallLive(false);
                  addToast('Switched to Demo Fallback Mode', 'info');
                }}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                Clear Key
              </button>
              <button
                onClick={() => {
                  setShowApiKeyModal(false);
                  addToast(apiKey.trim() ? 'Gemini API Key saved locally' : 'Using Demo Fallback Mode', 'info');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showExportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Single-File HTML Snapshot</h2>
              <button onClick={() => setShowExportModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Your standalone offline HTML dossier was triggered for download. You can also copy the raw HTML directly below:
            </p>
            <textarea
              readOnly
              rows={10}
              value={exportHtmlContent}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-mono text-slate-700"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  copyTextFallback(exportHtmlContent);
                  addToast('HTML copied to clipboard');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                <Copy className="w-3.5 h-3.5" /> Copy HTML Code
              </button>
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Judge Pitch Tour Spotlight Card (Feature D) */}
      {judgeTourStep !== null && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[94vw] max-w-xl bg-slate-900 text-white rounded-2xl border border-indigo-500/40 shadow-2xl p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                <Trophy className="w-3.5 h-3.5" /> Judge Spotlight Tour · Step {judgeTourStep} of 4
              </div>
              <h3 className="text-sm font-bold">
                {judgeTourStep === 1 && '1. B2B Institutional Impact — Cohort Early-Warning'}
                {judgeTourStep === 2 && '2. Closed-Loop Multi-Agent Autopilot'}
                {judgeTourStep === 3 && '3. Multimodal Live Voice + Code Mock Interview'}
                {judgeTourStep === 4 && '4. Verifiable QR Skill Passport & GitHub Proof'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {judgeTourStep === 1 && 'Notice Liam O’Connor flagged as High Risk (3.18 GPA, 72% attendance). Click "Batch Dispatch All At-Risk Interventions" to trigger institution-wide recovery plans.'}
                {judgeTourStep === 2 && 'Click "Run Closed-Loop Autopilot" above to watch Diagnostic, Curriculum, Interview, and Readiness agents cascade across all 7 modules in real time.'}
                {judgeTourStep === 3 && 'Launch a session, tap "Speak Live Answer" or "Simulate Live Voice", and sketch architecture in the split-screen code pad for unified Gemini scoring.'}
                {judgeTourStep === 4 && 'Every verified ATS scan, roadmap sprint, and live GitHub audit mints a tamper-evident QR credential ready for recruiters and admissions committees.'}
              </p>
            </div>
            <button onClick={() => setJudgeTourStep(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => goToJudgeStep(n)}
                  className={`h-2 rounded-full transition-all ${
                    judgeTourStep === n ? 'w-7 bg-amber-400' : 'w-2 bg-slate-600'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              {judgeTourStep > 1 && (
                <button
                  onClick={() => goToJudgeStep(judgeTourStep - 1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
                >
                  Back
                </button>
              )}
              {judgeTourStep < 4 ? (
                <button
                  onClick={() => goToJudgeStep(judgeTourStep + 1)}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold inline-flex items-center gap-1"
                >
                  Next Step <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => setJudgeTourStep(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold"
                >
                  Finish Tour
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-semibold ${
              t.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : t.type === 'info'
                ? 'bg-slate-900 border-slate-800 text-white'
                : 'bg-emerald-600 border-emerald-500 text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
