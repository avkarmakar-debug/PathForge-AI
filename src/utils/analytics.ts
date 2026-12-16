import type {
  CrossModuleAction,
  LearningRoadmap,
  PerformanceMetrics,
  SkillMetric,
  StudentProfile,
} from '../types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatGpa(gpa: number): string {
  return clamp(gpa, 0, 4).toFixed(2);
}

export function calculateLearningProgress(roadmap: LearningRoadmap | null): {
  completedTasks: number;
  totalTasks: number;
  percentage: number;
} {
  if (!roadmap || roadmap.weeks.length === 0) {
    return { completedTasks: 0, totalTasks: 0, percentage: 0 };
  }
  let completedTasks = 0;
  let totalTasks = 0;
  for (const week of roadmap.weeks) {
    for (const topic of week.coreTopics) {
      totalTasks += 1;
      if (topic.completed) {
        completedTasks += 1;
      }
    }
  }
  const percentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  return { completedTasks, totalTasks, percentage };
}

export function calculateWhatIfProjectedGpa(
  baseGpa: number,
  metrics: PerformanceMetrics
): number {
  const attendanceFactor = (clamp(metrics.attendancePct, 40, 100) - 82) * 0.008;
  const assignmentFactor = (clamp(metrics.assignmentAvg, 0, 100) - 80) * 0.011;
  const midtermFactor = (clamp(metrics.midtermScore, 0, 100) - 78) * 0.014;
  const studyFactor = (clamp(metrics.weeklyStudyHours, 0, 40) - 14) * 0.012;
  const backlogPenalty = clamp(metrics.pastBacklogs, 0, 5) * 0.11;

  const raw =
    baseGpa +
    attendanceFactor +
    assignmentFactor +
    midtermFactor +
    studyFactor -
    backlogPenalty;
  return Number(clamp(raw, 1.5, 4.0).toFixed(2));
}

export function calculateReadinessScore(
  student: StudentProfile,
  resumeScore: number,
  learningProgressPct: number
): number {
  const gpaComponent = (clamp(student.gpa, 0, 4) / 4) * 35;
  const attendanceComponent = (clamp(student.attendancePct, 0, 100) / 100) * 15;
  const resumeComponent = (clamp(resumeScore, 0, 100) / 100) * 30;
  const learningComponent = (clamp(learningProgressPct, 0, 100) / 100) * 20;
  return Math.round(
    clamp(
      gpaComponent + attendanceComponent + resumeComponent + learningComponent,
      0,
      100
    )
  );
}

export function calculateSkillGapSummary(metrics: SkillMetric[]): {
  averageCurrent: number;
  averageTarget: number;
  topGaps: Array<{ skill: string; gap: number }>;
} {
  if (metrics.length === 0) {
    return { averageCurrent: 0, averageTarget: 0, topGaps: [] };
  }
  const totalCurrent = metrics.reduce((acc, item) => acc + item.current, 0);
  const totalTarget = metrics.reduce((acc, item) => acc + item.target, 0);
  const topGaps = metrics
    .map((item) => ({
      skill: item.skill,
      gap: Math.max(0, item.target - item.current),
    }))
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  return {
    averageCurrent: Math.round(totalCurrent / metrics.length),
    averageTarget: Math.round(totalTarget / metrics.length),
    topGaps,
  };
}

export function buildCrossModuleActions(
  student: StudentProfile,
  resumeScore: number,
  learningProgressPct: number
): CrossModuleAction[] {
  const actions: CrossModuleAction[] = [];
  const gaps = calculateSkillGapSummary(student.skillMetrics).topGaps;

  if (student.attendancePct < 82 || student.predictedGpa < student.gpa || student.performanceMetrics.pastBacklogs > 0) {
    actions.push({
      id: 'act-academic',
      category: 'Academic Risk',
      title: `Stabilize GPA trajectory (${formatGpa(student.predictedGpa)} forecast)`,
      detail: `Attendance at ${student.attendancePct}% and ${student.performanceMetrics.pastBacklogs} backlog(s) reduce projected standing. Run a recovery plan.`,
      actionLabel: 'Open Simulator',
      targetModule: 'performance',
      priority: 'High',
    });
  }

  if (resumeScore < 82) {
    actions.push({
      id: 'act-resume',
      category: 'Resume ATS',
      title: `Lift Resume ATS Score from ${resumeScore}% to 85%+`,
      detail: `Apply quantified XYZ bullet rewrites and close missing ${student.targetRole} screen keywords.`,
      actionLabel: 'Tune Resume',
      targetModule: 'resume',
      priority: resumeScore < 72 ? 'High' : 'Medium',
    });
  }

  if (gaps.length > 0 && learningProgressPct < 85) {
    const topTwo = gaps.slice(0, 2).map((g) => `${g.skill} (-${g.gap} pts)`).join(', ');
    actions.push({
      id: 'act-skill',
      category: 'Skill Gap',
      title: `Close top role gaps: ${topTwo}`,
      detail: `Current roadmap completion is ${learningProgressPct}%. Prioritize hands-on mini-projects to bridge target role benchmarks.`,
      actionLabel: 'Continue Roadmap',
      targetModule: 'learning',
      priority: gaps[0].gap >= 30 ? 'High' : 'Medium',
    });
  }

  actions.push({
    id: 'act-interview',
    category: 'Interview Prep',
    title: `Validate ${student.targetRole} readiness in Mock Loop`,
    detail: `Practice 4 structured technical & STAR rounds scored on clarity, depth, and rubric alignment.`,
    actionLabel: 'Start Mock Loop',
    targetModule: 'interview',
    priority: 'Medium',
  });

  return actions.slice(0, 3);
}

export function projectReadinessGain(
  student: StudentProfile,
  resumeScore: number,
  learningProgressPct: number
): { current: number; projected: number; delta: number } {
  const current = calculateReadinessScore(student, resumeScore, learningProgressPct);
  const simulatedStudent: StudentProfile = {
    ...student,
    gpa: Math.min(4.0, Math.max(student.gpa, student.predictedGpa + 0.12)),
    attendancePct: Math.min(100, Math.max(student.attendancePct, 94)),
  };
  const projected = calculateReadinessScore(
    simulatedStudent,
    Math.min(100, Math.max(resumeScore, 88)),
    Math.min(100, Math.max(learningProgressPct, 85))
  );
  return {
    current,
    projected,
    delta: Math.max(0, projected - current),
  };
}

export interface NewStudentDraft {
  name: string;
  email: string;
  major: string;
  year: string;
  university: string;
  gpa: number;
  attendancePct: number;
  targetRole: string;
  skillsText: string;
}

export function validateNewStudentDraft(draft: NewStudentDraft): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  if (!draft.name.trim()) {
    errors.name = 'Student full name is required.';
  }
  if (!draft.email.trim() || !draft.email.includes('@')) {
    errors.email = 'Valid academic email is required.';
  }
  if (!draft.major.trim()) {
    errors.major = 'Major or degree track is required.';
  }
  if (!draft.targetRole.trim()) {
    errors.targetRole = 'Target role is required.';
  }
  if (Number.isNaN(draft.gpa) || draft.gpa < 0 || draft.gpa > 4.0) {
    errors.gpa = 'GPA must be between 0.00 and 4.00.';
  }
  if (
    Number.isNaN(draft.attendancePct) ||
    draft.attendancePct < 0 ||
    draft.attendancePct > 100
  ) {
    errors.attendancePct = 'Attendance must be between 0% and 100%.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function analyzeSpeechText(
  text: string,
  durationSec: number
): { wpm: number; fillerCount: number; durationSec: number } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const fillers = (
    text.match(/\b(um|uh|like|basically|actually|you know|sort of)\b/gi) || []
  ).length;
  const safeSec = Math.max(5, Math.round(durationSec));
  const rawWpm = words.length > 0 ? Math.round((words.length / safeSec) * 60) : 132;
  return {
    wpm: clamp(rawWpm, 80, 220),
    fillerCount: fillers,
    durationSec: safeSec,
  };
}

export function computePassportCredentialId(
  name: string,
  readinessScore: number,
  yearLabel: string
): string {
  const initials = getInitials(name);
  const numMatch = yearLabel.match(/\d+/);
  const termCode = numMatch ? numMatch[0] : '6';
  const raw = Math.round(readinessScore * 31 + Number(termCode) * 97 + name.length * 13);
  const suffix = raw.toString(16).toUpperCase().padStart(4, '0').slice(-4);
  return `PF-2026-${initials}-${suffix}`;
}

export function computeCohortStudentSummary(
  student: StudentProfile,
  learningProgressPct: number
): { readiness: number; risk: 'High' | 'Moderate' | 'Low' } {
  const readiness = calculateReadinessScore(
    student,
    student.resumeScore,
    learningProgressPct
  );
  const risk: 'High' | 'Moderate' | 'Low' =
    student.predictedGpa < 3.2 ||
    student.attendancePct < 76 ||
    student.performanceMetrics.pastBacklogs > 0
      ? 'High'
      : student.predictedGpa < 3.55 || student.resumeScore < 75
        ? 'Moderate'
        : 'Low';
  return { readiness, risk };
}

export function extractPdfAsciiText(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(bytes);
  const textChunks: string[] = [];
  const regex = /\(([^()\\]{3,120})\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const clean = match[1].replace(/[^\x20-\x7E]/g, '').trim();
    if (clean.length > 2 && /[a-zA-Z]{2,}/.test(clean)) {
      textChunks.push(clean);
    }
  }
  return textChunks.join(' ').slice(0, 3500);
}

export function computeSimulatedSalaryLift(masteredSkills: string[]): number {
  if (masteredSkills.length === 0) return 0;
  return masteredSkills.length * 9500 + (masteredSkills.length >= 2 ? 4000 : 0);
}

export function parseTuitionEstimate(tuitionStr: string): number {
  const cleaned = tuitionStr.replace(/,/g, '');
  const match = cleaned.match(/\d+/);
  return match ? parseInt(match[0], 10) : 25000;
}

export interface AdmissionRoiMetric {
  name: string;
  fullName: string;
  tier: 'Reach' | 'Target' | 'Safe';
  twoYearCostK: number;
  fiveYearNetGainK: number;
  breakEvenMonths: number;
}

export function computeAdmissionRoiMetrics(
  universities: Array<{
    name: string;
    tier: 'Reach' | 'Target' | 'Safe';
    tuitionEstimate: string;
  }>,
  annualLivingCost: number,
  annualScholarship: number,
  postGradSalary: number
): AdmissionRoiMetric[] {
  const annualSavingsAfterTax = Math.max(
    15000,
    Math.round(postGradSalary * 0.42)
  );
  return universities.map((uni) => {
    const annualTuition = parseTuitionEstimate(uni.tuitionEstimate);
    const netAnnual = Math.max(
      0,
      annualTuition + annualLivingCost - annualScholarship
    );
    const twoYearCost = netAnnual * 2;
    const breakEvenMonths =
      twoYearCost === 0
        ? 1
        : Math.max(1, Math.round((twoYearCost / annualSavingsAfterTax) * 12));
    const fiveYearNetGain = Math.round(annualSavingsAfterTax * 5 - twoYearCost);
    return {
      name: uni.name.split(' ').slice(0, 2).join(' '),
      fullName: uni.name,
      tier: uni.tier,
      twoYearCostK: Math.round(twoYearCost / 1000),
      fiveYearNetGainK: Math.round(fiveYearNetGain / 1000),
      breakEvenMonths,
    };
  });
}

export function computeGitHubVerifiedScore(
  publicRepos: number,
  topLanguagesCount: number
): number {
  return clamp(
    70 + Math.min(20, Math.max(0, publicRepos)) + Math.min(8, Math.max(0, topLanguagesCount) * 2),
    68,
    98
  );
}

export function findNextIncompleteRoadmapTask(
  roadmap: LearningRoadmap | null
): {
  weekNumber: number;
  milestoneTitle: string;
  topicId: string;
  label: string;
} | null {
  if (!roadmap) return null;
  for (const week of roadmap.weeks) {
    for (const topic of week.coreTopics) {
      if (!topic.completed) {
        return {
          weekNumber: week.weekNumber,
          milestoneTitle: week.milestoneTitle,
          topicId: topic.id,
          label: topic.label,
        };
      }
    }
  }
  return null;
}

