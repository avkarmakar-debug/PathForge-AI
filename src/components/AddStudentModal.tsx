import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { StudentProfile } from '../types';
import { validateNewStudentDraft, type NewStudentDraft } from '../utils/analytics';

interface AddStudentModalProps {
  open: boolean;
  onClose: () => void;
  onAddStudent: (student: StudentProfile) => void;
}

const INITIAL_DRAFT: NewStudentDraft = {
  name: '',
  email: '',
  major: '',
  year: 'Junior (Class of 2028)',
  university: '',
  gpa: 3.6,
  attendancePct: 92,
  targetRole: '',
  skillsText: '',
};

export function AddStudentModal({
  open,
  onClose,
  onAddStudent,
}: AddStudentModalProps) {
  const [draft, setDraft] = useState<NewStudentDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateNewStudentDraft(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const parsedSkills = draft.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const finalSkills =
      parsedSkills.length > 0
        ? parsedSkills
        : ['Python', 'Problem Solving', 'Data Analysis', 'Communication'];

    const baseGpa = Number(draft.gpa.toFixed(2));
    const predictedGpa = Number(Math.min(4.0, baseGpa + 0.08).toFixed(2));

    const newStudent: StudentProfile = {
      id: `student-${Date.now()}`,
      name: draft.name.trim(),
      email: draft.email.trim(),
      avatarUrl: '',
      major: draft.major.trim(),
      year: draft.year.trim() || 'Undergraduate',
      university: draft.university.trim() || 'State University',
      gpa: baseGpa,
      predictedGpa,
      attendancePct: Math.round(draft.attendancePct),
      readinessDelta: '+2.0% initial baseline',
      targetRole: draft.targetRole.trim(),
      skills: finalSkills,
      skillMetrics: finalSkills.slice(0, 6).map((skill, idx) => ({
        skill,
        current: Math.max(55, 84 - idx * 5),
        target: 88,
      })),
      semesterHistory: [
        {
          semester: 'Sem 2',
          gpa: Number(Math.max(2.0, baseGpa - 0.14).toFixed(2)),
          credits: 15,
          attendance: Math.max(70, Math.round(draft.attendancePct) - 3),
        },
        {
          semester: 'Sem 3',
          gpa: Number(Math.max(2.0, baseGpa - 0.06).toFixed(2)),
          credits: 15,
          attendance: Math.max(72, Math.round(draft.attendancePct) - 1),
        },
        {
          semester: 'Sem 4',
          gpa: baseGpa,
          credits: 16,
          attendance: Math.round(draft.attendancePct),
        },
      ],
      courses: [
        {
          code: 'CORE 301',
          title: `${draft.major.trim()} Capstone Foundations`,
          credits: 4,
          grade: baseGpa >= 3.7 ? 'A' : 'B+',
          score: Math.round(75 + (baseGpa / 4) * 22),
          semester: 'Current',
          status: 'In Progress',
        },
        {
          code: 'APPL 320',
          title: `Applied ${finalSkills[0] || 'Systems'} Studio`,
          credits: 3,
          grade: 'A-',
          score: 90,
          semester: 'Current',
          status: 'In Progress',
        },
      ],
      performanceMetrics: {
        attendancePct: Math.round(draft.attendancePct),
        assignmentAvg: Math.round(78 + (baseGpa / 4) * 18),
        midtermScore: Math.round(74 + (baseGpa / 4) * 18),
        weeklyStudyHours: 16,
        pastBacklogs: 0,
      },
      resumeScore: 76,
      sampleResumeText: `${draft.name.trim().toUpperCase()}\n${draft.major.trim()} | ${draft.university.trim() || 'University'} | GPA: ${baseGpa.toFixed(2)}/4.00\nSkills: ${finalSkills.join(', ')}\n\nEXPERIENCE\nAcademic Project Lead — ${draft.major.trim()} Lab\n- Built applied ${finalSkills[0] || 'software'} prototypes and presented results to faculty reviewers.`,
      sampleTargetJob: `${draft.targetRole.trim()} — Seeking foundational expertise in ${finalSkills.join(', ')}.`,
    };

    onAddStudent(newStudent);
    setDraft(INITIAL_DRAFT);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--scrim)] p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-student-modal-title"
    >
      <div className="w-full max-w-lg rounded-none border border-[var(--ink)] bg-[var(--paper-raised)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--ink)] bg-[var(--paper)] px-6 py-4">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-3)]">
              Cohort Registry
            </div>
            <h2
              id="add-student-modal-title"
              className="text-lg font-display font-bold tracking-tight text-[var(--ink)] mt-0.5"
            >
              Add Student Profile
            </h2>
            <p className="text-xs text-[var(--ink-2)] mt-0.5">
              Saved locally and synced across all analytics and AI modules.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Student modal"
            className="rounded-none border border-[var(--rule)] bg-[var(--paper-raised)] p-1.5 text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-student-name"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="new-student-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Jordan Rivera"
                className="folio-input"
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-[var(--vermilion-ink)]">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-student-email"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
              >
                Academic Email
              </label>
              <input
                id="new-student-email"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                placeholder="jordan@university.edu"
                className="folio-input"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-[var(--vermilion-ink)]">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-student-major"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
              >
                Major / Track
              </label>
              <input
                id="new-student-major"
                type="text"
                value={draft.major}
                onChange={(e) => setDraft({ ...draft, major: e.target.value })}
                placeholder="Computer Engineering"
                className="folio-input"
              />
              {errors.major && (
                <p className="mt-1 text-xs font-medium text-[var(--vermilion-ink)]">
                  {errors.major}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-student-university"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
              >
                University
              </label>
              <input
                id="new-student-university"
                type="text"
                value={draft.university}
                onChange={(e) =>
                  setDraft({ ...draft, university: e.target.value })
                }
                placeholder="Pacific Institute of Technology"
                className="folio-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="new-student-gpa"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
              >
                Current GPA (0–4.0)
              </label>
              <input
                id="new-student-gpa"
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={draft.gpa}
                onChange={(e) =>
                  setDraft({ ...draft, gpa: parseFloat(e.target.value) || 0 })
                }
                className="folio-input font-mono tabular-nums"
              />
              {errors.gpa && (
                <p className="mt-1 text-xs font-medium text-[var(--vermilion-ink)]">
                  {errors.gpa}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-student-attendance"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
              >
                Attendance (%)
              </label>
              <input
                id="new-student-attendance"
                type="number"
                min="0"
                max="100"
                value={draft.attendancePct}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    attendancePct: parseFloat(e.target.value) || 0,
                  })
                }
                className="folio-input font-mono tabular-nums"
              />
              {errors.attendancePct && (
                <p className="mt-1 text-xs font-medium text-[var(--vermilion-ink)]">
                  {errors.attendancePct}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-student-year"
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
              >
                Academic Year
              </label>
              <select
                id="new-student-year"
                value={draft.year}
                onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                className="folio-input"
              >
                <option value="Sophomore (Class of 2029)">Sophomore</option>
                <option value="Junior (Class of 2028)">Junior</option>
                <option value="Senior (Class of 2027)">Senior</option>
                <option value="Master’s Year 1 (2027)">Master’s Year 1</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-student-role"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
            >
              Target Career Role
            </label>
            <input
              id="new-student-role"
              type="text"
              value={draft.targetRole}
              onChange={(e) =>
                setDraft({ ...draft, targetRole: e.target.value })
              }
              placeholder="Backend Systems Engineer"
              className="folio-input"
            />
            {errors.targetRole && (
              <p className="mt-1 text-xs font-medium text-[var(--vermilion-ink)]">
                {errors.targetRole}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-student-skills"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)] mb-1.5"
            >
              Core Skills (comma separated)
            </label>
            <input
              id="new-student-skills"
              type="text"
              value={draft.skillsText}
              onChange={(e) =>
                setDraft({ ...draft, skillsText: e.target.value })
              }
              placeholder="Python, Go, PostgreSQL, Docker, System Design"
              className="folio-input"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--rule)]">
            <button
              type="button"
              onClick={onClose}
              className="folio-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="folio-btn-primary"
            >
              Create Student Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
