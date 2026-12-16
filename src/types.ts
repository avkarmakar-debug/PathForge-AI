export type ModuleId =
  | 'overview'
  | 'admissions'
  | 'performance'
  | 'resume'
  | 'career'
  | 'learning'
  | 'interview';

export type AiExecutionMode = 'live' | 'fallback';

export interface SemesterRecord {
  semester: string;
  gpa: number;
  credits: number;
  attendance: number;
}

export interface CourseRecord {
  code: string;
  title: string;
  credits: number;
  grade: string;
  score: number;
  semester: string;
  status: 'Completed' | 'In Progress' | 'At Risk';
}

export interface SkillMetric {
  skill: string;
  current: number;
  target: number;
}

export interface PerformanceMetrics {
  attendancePct: number;
  assignmentAvg: number;
  midtermScore: number;
  weeklyStudyHours: number;
  pastBacklogs: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  major: string;
  year: string;
  university: string;
  gpa: number;
  predictedGpa: number;
  attendancePct: number;
  readinessDelta: string;
  targetRole: string;
  skills: string[];
  skillMetrics: SkillMetric[];
  semesterHistory: SemesterRecord[];
  courses: CourseRecord[];
  performanceMetrics: PerformanceMetrics;
  resumeScore: number;
  sampleResumeText: string;
  sampleTargetJob: string;
}

export interface AdmissionUniversity {
  name: string;
  program: string;
  country: string;
  tier: 'Reach' | 'Target' | 'Safe';
  admissionProbability: number;
  deadline: string;
  tuitionEstimate: string;
  scholarshipNote: string;
  rationale: string;
}

export interface AdmissionResult {
  summary: string;
  universities: AdmissionUniversity[];
}

export interface AdmissionChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface PerformancePredictionResult {
  predictedGPA: number;
  riskLevel: 'Low' | 'Moderate' | 'High';
  confidenceScore: number;
  atRiskSubjects: Array<{
    subject: string;
    riskReason: string;
    currentProjectedGrade: string;
  }>;
  primaryDrivers: {
    positive: string[];
    negative: string[];
  };
  fourWeekInterventionPlan: Array<{
    week: number;
    focusGoal: string;
    dailyHabit: string;
    measurableTarget: string;
  }>;
}

export interface ResumeSectionCritique {
  section: 'Summary' | 'Experience' | 'Projects' | 'Skills';
  score: number;
  rating: 'Strong' | 'Needs Polish' | 'Critical Gap';
  feedback: string;
}

export interface ResumeRewrite {
  original: string;
  improved: string;
  impactNote: string;
}

export interface ResumeAnalysisResult {
  atsScore: number;
  verdict: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  sectionCritiques: ResumeSectionCritique[];
  rewrittenBullets: ResumeRewrite[];
}

export interface CareerRecommendation {
  title: string;
  matchScore: number;
  salaryRange: string;
  demandLevel: 'Surging' | 'High' | 'Stable';
  timeToReadiness: string;
  dayInTheLife: string;
  matchedSkills: string[];
  missingSkills: string[];
  nextStep: string;
}

export interface CareerRecommendationResult {
  summary: string;
  recommendations: CareerRecommendation[];
}

export interface RoadmapTopicItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface RoadmapResource {
  title: string;
  type: 'Course' | 'Docs' | 'Video' | 'Repo';
}

export interface RoadmapWeek {
  weekNumber: number;
  milestoneTitle: string;
  weekCompleted: boolean;
  coreTopics: RoadmapTopicItem[];
  handsOnMiniProject: {
    title: string;
    deliverable: string;
  };
  recommendedResources: RoadmapResource[];
}

export interface LearningRoadmap {
  targetRole: string;
  durationWeeks: 4 | 8 | 12;
  focusSkills: string[];
  overview: string;
  weeks: RoadmapWeek[];
}

export type InterviewDifficulty = 'Junior/Intern' | 'Mid-Level' | 'FAANG/Senior';
export type InterviewType = 'Technical' | 'Behavioral STAR' | 'Mixed';

export type ViewPersona = 'student' | 'counselor';

export interface VoiceMetrics {
  wpm: number;
  fillerCount: number;
  durationSec: number;
}

export interface InterviewTurn {
  questionNumber: number;
  question: string;
  category: string;
  answer: string;
  clarityScore: number;
  technicalDepthScore: number;
  structureScore: number;
  strengths: string[];
  areasToImprove: string[];
  idealSampleAnswer: string;
  voiceMetrics?: VoiceMetrics;
}

export interface AgentLogEntry {
  id: string;
  timestamp: string;
  agent:
    | 'Diagnostic Agent'
    | 'Curriculum Agent'
    | 'Interview Agent'
    | 'Readiness Agent'
    | 'Counselor Agent';
  title: string;
  detail: string;
  targetModule?: ModuleId;
}

export interface InterviewSummary {
  overallReadinessScore: number;
  hireRecommendation: 'Strong Hire' | 'Lean Hire' | 'Needs Practice';
  verdict: string;
  topTakeaways: string[];
}

export interface GroundedSource {
  url: string;
  title?: string;
}

export interface AdmissionVerifyResult {
  summary: string;
  sources: GroundedSource[];
  verifiedAt: string;
}

export interface CrossModuleAction {
  id: string;
  category: 'Academic Risk' | 'Resume ATS' | 'Skill Gap' | 'Interview Prep';
  title: string;
  detail: string;
  actionLabel: string;
  targetModule: ModuleId;
  priority: 'High' | 'Medium';
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'warning';
}

export type CounselorLang = 'en' | 'hi' | 'es';

export type CodePadLanguage = 'System Design' | 'TypeScript' | 'Python' | 'C++';

export interface GitHubAuditResult {
  username: string;
  avatarUrl?: string;
  publicRepos: number;
  followers: number;
  topLanguages: Array<{ name: string; count: number }>;
  recentRepos: Array<{
    name: string;
    language: string;
    stars: number;
    url: string;
  }>;
  verifiedScore: number;
  source: 'Live GitHub API' | 'Demo Proof-of-Work';
}

