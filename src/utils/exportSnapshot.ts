import type { LearningRoadmap, StudentProfile } from '../types';
import { calculateLearningProgress, calculateReadinessScore } from './analytics';

export function buildSingleFileHtmlReport(
  student: StudentProfile,
  roadmap: LearningRoadmap
): string {
  const learning = calculateLearningProgress(roadmap);
  const readiness = calculateReadinessScore(
    student,
    student.resumeScore,
    learning.percentage
  );

  const esc = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const coursesRows = student.courses
    .map(
      (c) =>
        `<tr><td>${esc(c.code)} — ${esc(c.title)}</td><td>${esc(c.semester)}</td><td>${c.score}%</td><td><strong>${esc(c.grade)}</strong></td><td>${esc(c.status)}</td></tr>`
    )
    .join('');

  const roadmapWeeks = roadmap.weeks
    .map(
      (w) => `
      <div class="card">
        <h3>Week ${w.weekNumber}: ${esc(w.milestoneTitle)}</h3>
        <p class="muted">Mini-Project: <strong>${esc(w.handsOnMiniProject.title)}</strong> — ${esc(w.handsOnMiniProject.deliverable)}</p>
        <ul>
          ${w.coreTopics
            .map(
              (t) =>
                `<li>${t.completed ? '[x]' : '[ ]'} ${esc(t.label)}</li>`
            )
            .join('')}
        </ul>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PathForge AI Snapshot — ${esc(student.name)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 32px; line-height: 1.5; }
    .container { max-width: 960px; margin: 0 auto; }
    h1 { margin: 0 0 4px; font-size: 24px; }
    h2 { font-size: 16px; margin: 24px 0 10px; }
    h3 { font-size: 14px; margin: 0 0 6px; }
    .muted { color: #475569; font-size: 13px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin: 20px 0; }
    .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 12px; }
    .kpi { font-size: 26px; font-weight: 700; margin-top: 6px; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
    th { background: #f8fafc; color: #475569; font-weight: 600; }
    ul { margin: 8px 0 0; padding-left: 18px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>PathForge AI — Student Intelligence Report</h1>
    <p class="muted">${esc(student.name)} · ${esc(student.major)} · Target: ${esc(student.targetRole)} · Exported ${new Date().toLocaleDateString()}</p>

    <div class="grid">
      <div class="card"><div class="muted">Career Readiness</div><div class="kpi">${readiness}/100</div></div>
      <div class="card"><div class="muted">Predicted GPA</div><div class="kpi">${student.predictedGpa.toFixed(2)}</div></div>
      <div class="card"><div class="muted">ATS Resume Score</div><div class="kpi">${student.resumeScore}%</div></div>
      <div class="card"><div class="muted">Roadmap Progress</div><div class="kpi">${learning.percentage}%</div></div>
    </div>

    <h2>Coursework Record</h2>
    <table>
      <thead><tr><th>Course</th><th>Semester</th><th>Score</th><th>Grade</th><th>Standing</th></tr></thead>
      <tbody>${coursesRows}</tbody>
    </table>

    <h2>Active Learning Roadmap (${esc(roadmap.targetRole)})</h2>
    ${roadmapWeeks}
  </div>
</body>
</html>`;
}
