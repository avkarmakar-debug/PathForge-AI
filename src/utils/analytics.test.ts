import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSpeechText,
  buildCrossModuleActions,
  calculateLearningProgress,
  calculateReadinessScore,
  calculateSkillGapSummary,
  calculateWhatIfProjectedGpa,
  computeAdmissionRoiMetrics,
  computeCohortStudentSummary,
  computeGitHubVerifiedScore,
  computePassportCredentialId,
  computeSimulatedSalaryLift,
  extractPdfAsciiText,
  findNextIncompleteRoadmapTask,
  formatGpa,
  getInitials,
  parseTuitionEstimate,
  projectReadinessGain,
  validateNewStudentDraft,
} from './analytics';
import type { LearningRoadmap, StudentProfile } from '../types';

test('formatGpa clamps and formats to 2 decimal places', () => {
  assert.equal(formatGpa(3.846), '3.85');
  assert.equal(formatGpa(4.4), '4.00');
  assert.equal(formatGpa(-1), '0.00');
});

test('calculateLearningProgress aggregates checked coreTopics accurately', () => {
  const roadmap: LearningRoadmap = {
    targetRole: 'Full-Stack AI Engineer',
    durationWeeks: 8,
    focusSkills: ['System Design', 'Docker/Cloud'],
    overview: 'Roadmap',
    weeks: [
      {
        weekNumber: 1,
        milestoneTitle: 'Foundations',
        weekCompleted: false,
        coreTopics: [
          { id: '1', label: 'Load balancing & caching', completed: true },
          { id: '2', label: 'Container networking', completed: false },
        ],
        handsOnMiniProject: {
          title: 'Service Proxy',
          deliverable: 'Dockerized reverse proxy',
        },
        recommendedResources: [{ title: 'System Design Primer', type: 'Repo' }],
      },
      {
        weekNumber: 2,
        milestoneTitle: 'Cloud Deploy',
        weekCompleted: true,
        coreTopics: [
          { id: '3', label: 'CI/CD pipelines', completed: true },
          { id: '4', label: 'Observability traces', completed: true },
        ],
        handsOnMiniProject: {
          title: 'Telemetry Stack',
          deliverable: 'Prometheus + Grafana setup',
        },
        recommendedResources: [{ title: 'Docker Docs', type: 'Docs' }],
      },
    ],
  };

  const progress = calculateLearningProgress(roadmap);
  assert.equal(progress.completedTasks, 3);
  assert.equal(progress.totalTasks, 4);
  assert.equal(progress.percentage, 75);
  assert.equal(calculateLearningProgress(null).percentage, 0);
});

test('calculateWhatIfProjectedGpa responds monotonically to study hours and backlog penalties', () => {
  const low = calculateWhatIfProjectedGpa(3.4, {
    attendancePct: 70,
    assignmentAvg: 72,
    midtermScore: 68,
    weeklyStudyHours: 8,
    pastBacklogs: 2,
  });
  const high = calculateWhatIfProjectedGpa(3.4, {
    attendancePct: 96,
    assignmentAvg: 94,
    midtermScore: 91,
    weeklyStudyHours: 24,
    pastBacklogs: 0,
  });

  assert.ok(high > low);
  assert.ok(high <= 4.0);
  assert.ok(low >= 1.5);
});

test('calculateReadinessScore combines GPA, attendance, resume, and learning progress', () => {
  const student: StudentProfile = {
    id: 's1',
    name: 'Test',
    email: 'test@edu.org',
    avatarUrl: '',
    major: 'CS',
    year: 'Sem 6',
    university: 'State U',
    gpa: 4.0,
    predictedGpa: 4.0,
    attendancePct: 100,
    readinessDelta: '+4% vs last term',
    targetRole: 'SWE',
    skills: [],
    skillMetrics: [],
    semesterHistory: [],
    courses: [],
    performanceMetrics: {
      attendancePct: 100,
      assignmentAvg: 100,
      midtermScore: 100,
      weeklyStudyHours: 20,
      pastBacklogs: 0,
    },
    resumeScore: 100,
    sampleResumeText: '',
    sampleTargetJob: '',
  };

  assert.equal(calculateReadinessScore(student, 100, 100), 100);
  assert.equal(calculateReadinessScore(student, 50, 0), 65);
});

test('calculateSkillGapSummary ranks largest skill gaps first', () => {
  const summary = calculateSkillGapSummary([
    { skill: 'TypeScript', current: 85, target: 90 },
    { skill: 'System Design', current: 45, target: 85 },
    { skill: 'SQL', current: 80, target: 75 },
  ]);

  assert.equal(summary.topGaps.length, 2);
  assert.equal(summary.topGaps[0].skill, 'System Design');
  assert.equal(summary.topGaps[0].gap, 40);
});

test('validateNewStudentDraft rejects empty required fields and out-of-range numbers', () => {
  const invalid = validateNewStudentDraft({
    name: '',
    email: 'invalid-email',
    major: '',
    year: 'Sem 5',
    university: 'Test U',
    gpa: 4.5,
    attendancePct: 110,
    targetRole: '',
    skillsText: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.gpa);
  assert.ok(invalid.errors.attendancePct);

  const valid = validateNewStudentDraft({
    name: 'Jordan Lee',
    email: 'jordan@uni.edu',
    major: 'Computer Science',
    year: 'Sem 6',
    university: 'UC Berkeley',
    gpa: 3.7,
    attendancePct: 92,
    targetRole: 'Backend Engineer',
    skillsText: 'Go, PostgreSQL',
  });
  assert.equal(valid.valid, true);
});

test('buildCrossModuleActions surfaces academic risk first for at-risk student and projectReadinessGain computes upside', () => {
  const atRiskStudent: StudentProfile = {
    id: 'risk-1',
    name: 'Liam',
    email: 'liam@uni.edu',
    avatarUrl: '',
    major: 'Robotics',
    year: 'Sem 7',
    university: 'Tech U',
    gpa: 3.18,
    predictedGpa: 3.09,
    attendancePct: 72,
    readinessDelta: '-1.8%',
    targetRole: 'Embedded Firmware Engineer',
    skills: ['C/C++'],
    skillMetrics: [{ skill: 'RTOS', current: 45, target: 85 }],
    semesterHistory: [],
    courses: [],
    performanceMetrics: {
      attendancePct: 72,
      assignmentAvg: 74,
      midtermScore: 70,
      weeklyStudyHours: 10,
      pastBacklogs: 1,
    },
    resumeScore: 68,
    sampleResumeText: '',
    sampleTargetJob: '',
  };

  const actions = buildCrossModuleActions(atRiskStudent, 68, 20);
  assert.equal(actions[0].category, 'Academic Risk');
  assert.equal(actions[0].priority, 'High');

  const gain = projectReadinessGain(atRiskStudent, 68, 20);
  assert.ok(gain.projected > gain.current);
  assert.equal(gain.delta, gain.projected - gain.current);
});

test('analyzeSpeechText calculates clamped WPM and filler word counts', () => {
  const clean = analyzeSpeechText(
    'We profiled PostgreSQL latency and reduced p95 response times from 900ms to 240ms across 500 concurrent requests.',
    8
  );
  assert.ok(clean.wpm >= 80 && clean.wpm <= 220);
  assert.equal(clean.fillerCount, 0);

  const fillerHeavy = analyzeSpeechText(
    'Um I basically worked on like caching and actually fixed you know latency.',
    10
  );
  assert.equal(fillerHeavy.fillerCount, 5);
});

test('computePassportCredentialId and getInitials produce deterministic verified codes', () => {
  assert.equal(getInitials('Aarav Sharma'), 'AS');
  const id1 = computePassportCredentialId('Aarav Sharma', 84, 'Semester 6');
  const id2 = computePassportCredentialId('Aarav Sharma', 84, 'Semester 6');
  assert.equal(id1, id2);
  assert.match(id1, /^PF-2026-AS-[0-9A-F]{4}$/);
});

test('computeCohortStudentSummary flags at-risk student as High and computeSimulatedSalaryLift scales with skills', () => {
  const highRisk: StudentProfile = {
    id: 'liam',
    name: "Liam O'Connor",
    email: 'liam@uni.edu',
    avatarUrl: '',
    major: 'Robotics',
    year: 'Semester 7',
    university: 'Tech U',
    gpa: 3.18,
    predictedGpa: 3.06,
    attendancePct: 72,
    readinessDelta: '-4.1%',
    targetRole: 'Embedded Firmware Engineer',
    skills: ['C/C++'],
    skillMetrics: [],
    semesterHistory: [],
    courses: [],
    performanceMetrics: {
      attendancePct: 72,
      assignmentAvg: 74,
      midtermScore: 69,
      weeklyStudyHours: 10,
      pastBacklogs: 1,
    },
    resumeScore: 68,
    sampleResumeText: '',
    sampleTargetJob: '',
  };
  const summary = computeCohortStudentSummary(highRisk, 40);
  assert.equal(summary.risk, 'High');
  assert.ok(summary.readiness > 0 && summary.readiness < 100);

  assert.equal(computeSimulatedSalaryLift([]), 0);
  assert.equal(computeSimulatedSalaryLift(['System Design']), 9500);
  assert.equal(computeSimulatedSalaryLift(['System Design', 'Docker/Cloud']), 23000);
});

test('extractPdfAsciiText extracts printable ASCII chunks from PDF stream bytes', () => {
  const samplePdf = '%PDF-1.4\n1 0 obj <<>> stream\nBT (Aarav Sharma Software Engineer) Tj (React TypeScript Python) Tj ET\nendstream';
  const bytes = new TextEncoder().encode(samplePdf).buffer;
  const text = extractPdfAsciiText(bytes);
  assert.ok(text.includes('Aarav Sharma Software Engineer'));
  assert.ok(text.includes('React TypeScript Python'));
});

test('computeAdmissionRoiMetrics and parseTuitionEstimate compute 2-yr cost, 5-yr gain, and break-even', () => {
  assert.equal(parseTuitionEstimate('$38,500 / yr'), 38500);
  const roi = computeAdmissionRoiMetrics(
    [
      { name: 'Technical University of Munich', tier: 'Target', tuitionEstimate: '$6,500 / yr' },
      { name: 'Carnegie Mellon University', tier: 'Reach', tuitionEstimate: '$54,000 / yr' },
    ],
    16000,
    8000,
    120000
  );
  assert.equal(roi.length, 2);
  assert.equal(roi[0].twoYearCostK, 29);
  assert.ok(roi[0].fiveYearNetGainK > roi[1].fiveYearNetGainK);
  assert.ok(roi[0].breakEvenMonths < roi[1].breakEvenMonths);
});

test('computeGitHubVerifiedScore clamps between 68 and 98 and findNextIncompleteRoadmapTask skips completed items', () => {
  assert.equal(computeGitHubVerifiedScore(0, 0), 70);
  assert.equal(computeGitHubVerifiedScore(50, 10), 98);

  const roadmap: LearningRoadmap = {
    targetRole: 'AI Engineer',
    durationWeeks: 4,
    focusSkills: ['Docker'],
    overview: 'Plan',
    weeks: [
      {
        weekNumber: 1,
        milestoneTitle: 'Containers',
        weekCompleted: false,
        coreTopics: [
          { id: 't1', label: 'Images', completed: true },
          { id: 't2', label: 'Compose', completed: false },
        ],
        handsOnMiniProject: { title: 'Sandbox', deliverable: 'Repo' },
        recommendedResources: [],
      },
    ],
  };
  const next = findNextIncompleteRoadmapTask(roadmap);
  assert.equal(next?.topicId, 't2');
  assert.equal(next?.weekNumber, 1);

  roadmap.weeks[0].coreTopics[1].completed = true;
  assert.equal(findNextIncompleteRoadmapTask(roadmap), null);
});

