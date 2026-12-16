import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  FileCode2,
  FileSearch,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react';
import type { ModuleId, StudentProfile } from '../types';

interface CommandItem {
  id: string;
  group: 'Modules' | 'Switch Student' | 'Actions';
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  onRun: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  students: StudentProfile[];
  activeStudentId: string;
  onSelectModule: (module: ModuleId) => void;
  onSelectStudent: (studentId: string) => void;
  onOpenAddStudent: () => void;
  onExportHtml: () => void;
  onFixSkillGaps: () => void;
}

export function CommandPalette({
  open,
  onClose,
  students,
  activeStudentId,
  onSelectModule,
  onSelectStudent,
  onOpenAddStudent,
  onExportHtml,
  onFixSkillGaps,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = useMemo<CommandItem[]>(() => {
    const modules: CommandItem[] = [
      {
        id: 'mod-overview',
        group: 'Modules',
        label: 'Overview Dashboard',
        hint: 'KPIs, GPA trends, skill radar, diagnostic feed',
        icon: LayoutDashboard,
        onRun: () => onSelectModule('overview'),
      },
      {
        id: 'mod-admissions',
        group: 'Modules',
        label: 'AI Admission Assistant',
        hint: 'Reach/Target/Safe shortlist + live web grounding',
        icon: GraduationCap,
        onRun: () => onSelectModule('admissions'),
      },
      {
        id: 'mod-performance',
        group: 'Modules',
        label: 'Performance Prediction',
        hint: '5-factor What-If GPA simulator & recovery plan',
        icon: Activity,
        onRun: () => onSelectModule('performance'),
      },
      {
        id: 'mod-resume',
        group: 'Modules',
        label: 'AI Resume Analyzer',
        hint: 'ATS score, missing keywords, 1-click XYZ rewrites',
        icon: FileSearch,
        onRun: () => onSelectModule('resume'),
      },
      {
        id: 'mod-career',
        group: 'Modules',
        label: 'Career Engine',
        hint: 'Top 4 roles & side-by-side comparison matrix',
        icon: Compass,
        onRun: () => onSelectModule('career'),
      },
      {
        id: 'mod-learning',
        group: 'Modules',
        label: 'Learning Path',
        hint: '4, 8, or 12-week roadmap with interactive topics',
        icon: BookOpen,
        onRun: () => onSelectModule('learning'),
      },
      {
        id: 'mod-interview',
        group: 'Modules',
        label: 'Mock Interview Coach',
        hint: 'Voice-enabled 4-round mock loop & rubric chart',
        icon: MessageSquare,
        onRun: () => onSelectModule('interview'),
      },
    ];

    const studentItems: CommandItem[] = students.map((s) => ({
      id: `stu-${s.id}`,
      group: 'Switch Student',
      label: s.name,
      hint: `${s.gpa.toFixed(2)} GPA · ${s.targetRole}${s.id === activeStudentId ? ' (Active)' : ''}`,
      icon: User,
      onRun: () => onSelectStudent(s.id),
    }));

    const actions: CommandItem[] = [
      {
        id: 'act-fix-gaps',
        group: 'Actions',
        label: 'Import Top Skill Gaps to Learning Path',
        hint: 'Routes active student gaps into curriculum generator',
        icon: BookOpen,
        onRun: onFixSkillGaps,
      },
      {
        id: 'act-add-student',
        group: 'Actions',
        label: 'Add New Student Profile',
        hint: 'Create custom student persona',
        icon: Plus,
        onRun: onOpenAddStudent,
      },
      {
        id: 'act-export-html',
        group: 'Actions',
        label: 'Export Single-File HTML Dossier',
        hint: 'Standalone shareable report with code viewer',
        icon: FileCode2,
        onRun: onExportHtml,
      },
    ];

    return [...modules, ...studentItems, ...actions];
  }, [
    students,
    activeStudentId,
    onSelectModule,
    onSelectStudent,
    onOpenAddStudent,
    onExportHtml,
    onFixSkillGaps,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--scrim)] pt-[12vh] px-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-none border border-[var(--ink)] bg-[var(--paper-raised)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--ink)] bg-[var(--paper)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--ink-3)] shrink-0" aria-hidden="true" />
          <label htmlFor="cmd-palette-input" className="sr-only">
            Jump to module, student, or action
          </label>
          <input
            ref={inputRef}
            id="cmd-palette-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filtered[0]) {
                e.preventDefault();
                filtered[0].onRun();
                onClose();
              }
            }}
            placeholder="Jump to module, switch student, or trigger action..."
            className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-none border border-[var(--rule)] bg-[var(--paper-raised)] p-1 text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-[var(--rule)]">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[var(--ink-2)]">
              No matching modules, students, or actions for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.onRun();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--paper)] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className="h-4 w-4 text-[var(--violet-ink)] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--ink)] truncate">
                        {item.label}
                      </div>
                      <div className="text-xs text-[var(--ink-2)] truncate">
                        {item.hint}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] whitespace-nowrap shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
