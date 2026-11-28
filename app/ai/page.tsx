'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  FileText,
  LayoutPanelLeft,
  ListChecks,
  Lock,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Search,
  Send,
  Share2,
  Sparkles,
  Swords,
  WifiOff,
  X,
} from 'lucide-react';
import { DEMO_WEEK } from '@/lib/demo-data';
import { useApp, useDerived } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import { Badge, Card, EmptyState, Progress, SectionHead, cn } from '@/components/ui';
import type { PlannerTask } from '@/lib/types';

const SUGGESTIONS = [
  'Where should I start this week?',
  'Why is stereochemistry my weakest topic?',
  'Check my Thursday schedule for clashes',
  'Break down my essay deadline',
  'Quiz me on graph algorithms',
  'I missed Tuesday’s ENG 115 workshop',
];

type WorkspaceTab = 'overview' | 'notes' | 'path' | 'plan' | 'sources';
type MobilePane = 'workspace' | 'chat';

const MONTH_ORDER = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function examOrder(label: string): number {
  const match = label.toLowerCase().match(/([a-z]{3})\s+(\d{1,2})/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const month = MONTH_ORDER.indexOf(match[1]);
  return (month < 0 ? 99 : month) * 100 + Number(match[2]);
}

export default function LoopAiPage() {
  const { t } = useLang();
  const { state, sendChat, sendChatAction, toggleTask, aiMode, level } = useApp();
  const { readiness, openAssignments } = useDerived();

  const tabs: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'overview', label: t('Overview', '概览') },
    { id: 'notes', label: t('Notes', '笔记') },
    { id: 'path', label: t('Learning path', '学习路径') },
    { id: 'plan', label: t('Study plan', '学习计划') },
    { id: 'sources', label: t('Sources', '资料') },
  ];

  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [tab, setTab] = useState<WorkspaceTab>('overview');
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [contextOpen, setContextOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>('workspace');
  const [query, setQuery] = useState('');
  const [contextCourseId, setContextCourseId] = useState(state.courses[0]?.id ?? '');
  const [contextSourceId, setContextSourceId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const first = state.courses[0];
    return first ? { [first.id]: true } : {};
  });
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [state.chat.length, pending]);

  const selectedCourse = state.courses.find((c) => c.id === contextCourseId) ?? state.courses[0];
  const selectedSource = selectedCourse?.sources.find((s) => s.id === contextSourceId) ?? null;
  const selectedLessons = selectedCourse ? selectedCourse.modules.flatMap((m) => m.lessons) : [];
  const lessonsDone = selectedLessons.filter((l) => l.completed).length;
  const courseConcepts = selectedCourse
    ? selectedCourse.concepts.slice().sort((a, b) => a.mastery - b.mastery)
    : [];
  const totalSources = state.courses.reduce((n, c) => n + c.sources.length, 0);
  const openTaskCount = state.tasks.filter((t) => !t.done).length;
  const todayTasks = state.tasks.filter((t) => t.day === DEMO_WEEK.todayIndex);
  const weekTasks = state.tasks.filter((t) => t.day !== DEMO_WEEK.todayIndex);

  const weak = state.courses
    .flatMap((c) => c.concepts.map((k) => ({ ...k, code: c.code, courseId: c.id, color: c.color })))
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 5);

  const nextExam = state.courses.slice().sort((a, b) => examOrder(a.examDate) - examOrder(b.examDate))[0];

  const lastAi = useMemo(() => {
    for (let i = state.chat.length - 1; i >= 0; i -= 1) {
      if (state.chat[i].role === 'ai') return state.chat[i];
    }
    return null;
  }, [state.chat]);

  const send = (text: string) => {
    if (!text.trim()) return;
    sendChat(text);
    setInput('');
    setPending(true);
    setMobilePane('chat');
    window.setTimeout(() => setPending(false), 1400);
  };

  const selectCourse = (id: string) => {
    setContextCourseId(id);
    setContextSourceId(null);
    setExpanded((prev) => ({ ...prev, [id]: true }));
    setMobilePane('workspace');
    setContextOpen(false);
  };

  const selectSource = (courseId: string, sourceId: string) => {
    setContextCourseId(courseId);
    setContextSourceId(sourceId);
    setExpanded((prev) => ({ ...prev, [courseId]: true }));
    setTab('sources');
    setMobilePane('workspace');
    setContextOpen(false);
  };

  const q = query.trim().toLowerCase();
  const filteredCourses = state.courses
    .map((course) => {
      const courseMatch =
        course.code.toLowerCase().includes(q) || course.title.toLowerCase().includes(q);
      return {
        course,
        courseMatch,
        sources:
          !q || courseMatch
            ? course.sources
            : course.sources.filter(
                (s) => s.name.toLowerCase().includes(q) || s.fileType.toLowerCase().includes(q),
              ),
      };
    })
    .filter(({ courseMatch, sources }) => !q || courseMatch || sources.length > 0);

  const renderTask = (t: PlannerTask) => {
    const c = state.courses.find((x) => x.id === t.courseId);
    return (
      <button
        key={t.id}
        type="button"
        className={cn('aiws-task', t.done && 'done')}
        onClick={() => toggleTask(t.id)}
      >
        <span className={cn('check', t.done && 'on')}>
          {t.done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
        </span>
        <span className="aiws-task-body">
          <span className="aiws-task-title">{t.title}</span>
          <span className="aiws-task-meta">
            {DEMO_WEEK.days[t.day]?.short ?? 'Day'} {t.start}–{t.end} · {c?.code ?? 'General'} · {t.kind}
          </span>
        </span>
        <span className="aiws-task-dot" style={{ background: c?.color ?? '#3FBF9A' }} />
      </button>
    );
  };

  const renderExplorer = (sheet: boolean) => (
    <Card className={cn('aiws-explorer', sheet && 'aiws-explorer-sheet')}>
      <div className="aiws-explorer-head">
        <div>
          <span className="aiws-explorer-title">
            <LayoutPanelLeft size={14} /> Context
          </span>
          <span className="aiws-explorer-sub">What Loop AI can see · permission-scoped</span>
        </div>
        {sheet ? (
          <button
            type="button"
            className="icon-btn subtle"
            onClick={() => setContextOpen(false)}
            aria-label="Close context panel"
          >
            <X size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="icon-btn subtle"
            onClick={() => setExplorerOpen(false)}
            aria-label="Collapse context panel"
          >
            <PanelLeftClose size={16} />
          </button>
        )}
      </div>

      <label className="aiws-search">
        <Search size={14} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses or sources"
          aria-label="Search courses or sources"
        />
      </label>

      <div className="aiws-explorer-scroll">
        {filteredCourses.map(({ course, sources }) => {
          const isExpanded = q.length > 0 || Boolean(expanded[course.id]);
          const isSelected = selectedCourse?.id === course.id;
          return (
            <div key={course.id} className="aiws-course">
              <div className={cn('aiws-course-row', isSelected && 'selected')}>
                <button
                  type="button"
                  className="aiws-course-main"
                  onClick={() => selectCourse(course.id)}
                  aria-pressed={isSelected}
                >
                  <span className="aiws-dot" style={{ background: course.color }} />
                  <span className="aiws-course-copy">
                    <span className="aiws-course-code">{course.code}</span>
                    <span className="aiws-course-title">{course.title}</span>
                  </span>
                  <span className="aiws-course-count">{course.sources.length}</span>
                </button>
                <button
                  type="button"
                  className="aiws-course-toggle"
                  onClick={() => setExpanded((prev) => ({ ...prev, [course.id]: !prev[course.id] }))}
                  aria-label={`${isExpanded ? 'Hide' : 'Show'} sources for ${course.code}`}
                  aria-expanded={isExpanded}
                >
                  <ChevronDown size={14} className={cn('aiws-chev', isExpanded && 'open')} />
                </button>
              </div>
              {isExpanded ? (
                <div className="aiws-sources">
                  {sources.length === 0 ? (
                    <span className="aiws-sources-empty">No sources indexed yet.</span>
                  ) : null}
                  {sources.map((s) => {
                    const active = contextSourceId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={cn('aiws-source-row', active && 'selected')}
                        onClick={() => selectSource(course.id, s.id)}
                        aria-pressed={active}
                      >
                        <FileText size={12} />
                        <span className="aiws-source-copy">
                          <span className="aiws-source-name">{s.name}</span>
                          <span className="aiws-source-type">
                            {s.fileType} · {s.status}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
        {filteredCourses.length === 0 ? (
          <p className="aiws-search-empty">No course or source matches “{query.trim()}”.</p>
        ) : null}

        <div className="aiws-quick">
          <span className="aiws-quick-label">Quick sections</span>
          <button
            type="button"
            className="aiws-quick-row"
            onClick={() => {
              setTab('path');
              setMobilePane('workspace');
              setContextOpen(false);
            }}
          >
            <Route size={14} />
            <span className="aiws-quick-copy">
              <span>Learning path</span>
              <em>
                {selectedCourse ? `${lessonsDone}/${selectedLessons.length} lessons` : 'No course selected'}
              </em>
            </span>
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            className="aiws-quick-row"
            onClick={() => {
              setTab('plan');
              setMobilePane('workspace');
              setContextOpen(false);
            }}
          >
            <ListChecks size={14} />
            <span className="aiws-quick-copy">
              <span>Planner tasks</span>
              <em>{openTaskCount} open blocks</em>
            </span>
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      <div className="aiws-explorer-foot">
        <Lock size={12} />
        <span>Private vault sources stay out of study rooms. Room AI never sees 1:1 history.</span>
      </div>
    </Card>
  );

  return (
    <div className="aiws">
      <div className="page-head aiws-head">
        <div>
          <h1 className="page-title">Loop AI</h1>
          <p className="page-sub">
            {t(
              'A course-aware academic companion — not a generic chatbot. It reads your courses, sources, plan and mistakes, and cites what it uses.',
              '一个理解课程的学习伙伴——不是通用聊天机器人。它会读取你的课程、资料、计划和错题，并标注所引用的来源。',
            )}
          </p>
        </div>
        <div className="mode-chip">
          {aiMode === 'live' ? <Sparkles size={14} /> : <WifiOff size={14} />}
          {aiMode === 'live' ? 'Live provider' : 'Demonstration Mode'}
        </div>
      </div>

      <div className="aiws-mobile-bar">
        <div className="aiws-segment" role="tablist" aria-label="Loop AI view">
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'workspace'}
            className={cn('aiws-seg', mobilePane === 'workspace' && 'active')}
            onClick={() => setMobilePane('workspace')}
          >
            <LayoutPanelLeft size={14} /> {t('Workspace', '工作区')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'chat'}
            className={cn('aiws-seg', mobilePane === 'chat' && 'active')}
            onClick={() => setMobilePane('chat')}
          >
            <MessageSquare size={14} /> {t('Chat', '对话')}
          </button>
        </div>
        <button type="button" className="btn ghost sm" onClick={() => setContextOpen(true)}>
          <LayoutPanelLeft size={14} /> Context
        </button>
      </div>

      <div className={cn('aiws-grid', !explorerOpen && 'no-explorer')}>
        {explorerOpen ? (
          renderExplorer(false)
        ) : (
          <button
            type="button"
            className="aiws-rail"
            onClick={() => setExplorerOpen(true)}
            aria-label="Open context panel"
          >
            <PanelLeftOpen size={16} />
            <span>Context</span>
          </button>
        )}

        <Card className={cn('aiws-workspace', mobilePane !== 'workspace' && 'aiws-pane-hidden')}>
          <div className="aiws-workspace-head">
            <div className="aiws-workspace-top">
              <div className="aiws-workspace-id">
                <span className="aiws-eyebrow">Workspace</span>
                <h2 className="aiws-workspace-title">
                  {selectedCourse ? (
                    <>
                      <span className="aiws-dot" style={{ background: selectedCourse.color }} />
                      {selectedCourse.code} <em>{selectedCourse.title}</em>
                    </>
                  ) : (
                    'No course selected'
                  )}
                </h2>
              </div>
              <div className="aiws-scope-row">
                {selectedSource ? (
                  <span className="aiws-scope">
                    <FileText size={12} />
                    <span className="aiws-scope-name">{selectedSource.name}</span>
                    <button
                      type="button"
                      className="aiws-scope-clear"
                      onClick={() => setContextSourceId(null)}
                      aria-label="Clear selected source"
                    >
                      <X size={11} />
                    </button>
                  </span>
                ) : (
                  <span className="aiws-scope muted">Whole course context</span>
                )}
              </div>
            </div>
            <div className="tabs aiws-tabs" role="tablist" aria-label="Workspace sections">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  className={cn('tab', tab === item.id && 'active')}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                  {item.id === 'path' ? <em>{selectedLessons.length}</em> : null}
                  {item.id === 'plan' ? <em>{openTaskCount}</em> : null}
                  {item.id === 'sources' ? <em>{selectedCourse?.sources.length ?? 0}</em> : null}
                </button>
              ))}
            </div>
          </div>

          {lastAi ? (
            <div className="aiws-last">
              <span className="aiws-last-icon">
                <Sparkles size={13} />
              </span>
              <div className="aiws-last-body">
                <span className="aiws-last-title">Last Loop AI action · {lastAi.at}</span>
                <span className="aiws-last-text">{lastAi.text}</span>
                {lastAi.citations && lastAi.citations.length > 0 ? (
                  <span className="aiws-last-cites">
                    <BookOpen size={10} /> Cited {lastAi.citations.length}{' '}
                    {lastAi.citations.length === 1 ? 'source' : 'sources'}:{' '}
                    {lastAi.citations.map((c) => c.label).join(' · ')}
                  </span>
                ) : null}
              </div>
              {lastAi.actions && lastAi.actions.length > 0 ? (
                <span className="aiws-last-actions">
                  Suggested: {lastAi.actions.map((a) => a.label).join(' · ')}
                </span>
              ) : null}
            </div>
          ) : null}

          <div className="aiws-workspace-body">
            {tab === 'overview' ? (
              <div className="aiws-overview">
                <div className="aiws-overview-main">
                  <section className="aiws-block">
                    <SectionHead
                      title="Course readiness"
                      sub="Mastery, completed lessons and Arena wins combined."
                    />
                    <div className="aiws-readiness-list">
                      {state.courses.map((c) => {
                        const pct = readiness[c.id] ?? c.mastery;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            className={cn(
                              'aiws-readiness',
                              selectedCourse?.id === c.id && 'selected',
                            )}
                            onClick={() => selectCourse(c.id)}
                            aria-pressed={selectedCourse?.id === c.id}
                          >
                            <span className="aiws-dot" style={{ background: c.color }} />
                            <span className="aiws-readiness-copy">
                              <span className="aiws-readiness-top">
                                <strong>
                                  {c.code} <em>{c.title}</em>
                                </strong>
                                <span>{pct}%</span>
                              </span>
                              <Progress
                                value={pct}
                                tone={pct < 45 ? 'rose' : pct < 60 ? 'gold' : 'emerald'}
                                height={5}
                                label={`${c.code} readiness`}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="aiws-block">
                    <SectionHead
                      title="Weakest concepts"
                      sub="Sorted across all active courses."
                      action={
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => send('Build me a revision plan for my weakest concepts this week.')}
                        >
                          Build revision plan <ArrowRight size={12} />
                        </button>
                      }
                    />
                    <div className="weak-list">
                      {weak.map((w) => (
                        <div key={`${w.courseId}-${w.id}`} className="weak-item">
                          <div className="weak-row">
                            <span>
                              {w.name} <em>{w.code}</em>
                            </span>
                            <span className={cn('concept-pct', w.mastery < 45 && 'weak')}>{w.mastery}%</span>
                          </div>
                          <Progress value={w.mastery} tone={w.mastery < 45 ? 'rose' : 'gold'} height={5} />
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="aiws-overview-side">
                  <section className="aiws-block">
                    <SectionHead
                      title="Open assignments"
                      sub="Unsubmitted work extracted from your briefs."
                      action={<Badge tone="rose">{openAssignments.length} open</Badge>}
                    />
                    <div className="aiws-assign-list">
                      {openAssignments.map((a) => {
                        const c = state.courses.find((x) => x.id === a.courseId);
                        return (
                          <div key={a.id} className="aiws-assign">
                            <span className="aiws-dot" style={{ background: c?.color ?? '#3FBF9A' }} />
                            <span className="aiws-assign-copy">
                              <span className="aiws-assign-title">{a.short}</span>
                              <span className="aiws-assign-meta">
                                {c?.code ?? 'General'} · due {a.dueLabel} · {a.minutes} min
                              </span>
                            </span>
                            <Badge tone={a.dueOrder <= 2 ? 'rose' : 'slate'}>
                              {a.status === 'in_progress' ? 'In progress' : 'Open'}
                            </Badge>
                          </div>
                        );
                      })}
                      {openAssignments.length === 0 ? (
                        <p className="muted small">No open assignments — nothing overdue.</p>
                      ) : null}
                    </div>
                  </section>

                  {nextExam ? (
                    <section className="aiws-exam">
                      <div className="aiws-exam-head">
                        <span className="aiws-exam-icon">
                          <CalendarClock size={16} />
                        </span>
                        <div>
                          <span className="aiws-eyebrow">Next exam</span>
                          <div className="aiws-exam-title">
                            {nextExam.code} · {nextExam.title}
                          </div>
                        </div>
                        <Badge tone="rose">{nextExam.examDate}</Badge>
                      </div>
                      <p className="aiws-exam-meta">
                        {nextExam.examLabel} · readiness {readiness[nextExam.id] ?? nextExam.mastery}%
                      </p>
                      <div className="btn-row">
                        <Link href={`/courses/${nextExam.id}`} className="btn ghost sm">
                          Open course <ArrowRight size={13} />
                        </Link>
                        <Link href={`/arena/${nextExam.id}`} className="btn ghost sm">
                          <Swords size={13} /> Practise in Arena
                        </Link>
                      </div>
                    </section>
                  ) : null}

                  <div className="aiws-grounding">
                    <CheckCircle2 size={13} />
                    <span>Course material is cited with file and page. Missing information is stated, never invented.</span>
                  </div>
                </div>
              </div>
            ) : null}

            {tab === 'notes' ? (
              selectedCourse ? (
                <div className="aiws-notes">
                  <div className="aiws-note-head">
                    <span className="aiws-note-tag">
                      <Sparkles size={12} /> Demo-local notes
                    </span>
                    <span className="muted small">
                      Generated from indexed demo sources · no live model call
                    </span>
                  </div>
                  <p className="aiws-note-intro">
                    {selectedCourse.code} · {selectedCourse.title}. This brief is assembled locally from your demo
                    course metadata: {selectedCourse.concepts.length} concepts, {selectedCourse.modules.length}{' '}
                    modules and {selectedCourse.sources.length} sources. It is a study scaffold, not a substitute
                    for your lecture file.
                  </p>
                  <div className="aiws-note-concepts">
                    {courseConcepts.slice(0, 3).map((k) => (
                      <div key={k.id} className="aiws-note-concept">
                        <div className="aiws-note-concept-head">
                          <strong>{k.name}</strong>
                          <span>{k.mastery}% mastery</span>
                        </div>
                        <ul className="aiws-note-list">
                          <li>Recall anchor: explain {k.name.toLowerCase()} in one sentence without notes.</li>
                          <li>
                            Re-read the section covering {k.name} in{' '}
                            {selectedSource?.name ?? selectedCourse.sources[0]?.name ?? 'your indexed course sources'}.
                          </li>
                          <li>Checkpoint: reproduce one worked example, then self-mark against the source.</li>
                        </ul>
                      </div>
                    ))}
                    {courseConcepts.length === 0 ? (
                      <p className="muted small">No concepts extracted yet — add a syllabus or lecture file.</p>
                    ) : null}
                  </div>
                  <div className="aiws-note-trail">
                    <SectionHead title="Citation trail" sub="Sources this note would cite." />
                    {selectedCourse.sources.map((s) => (
                      <div key={s.id} className="cite">
                        <BookOpen size={11} />
                        <span>
                          <strong>{s.name}</strong> ·{' '}
                          {s.pages ? `${s.pages} pages` : s.publisher ?? s.fileType}
                        </span>
                      </div>
                    ))}
                    {selectedCourse.sources.length === 0 ? (
                      <p className="muted small">No indexed sources for this course yet.</p>
                    ) : null}
                  </div>
                </div>
              ) : (
                <EmptyState
                  title={t('No course in context', '没有选中的课程')}
                  body="Choose a course in the explorer to generate demo-local notes."
                />
              )
            ) : null}

            {tab === 'path' ? (
              selectedCourse ? (
                <div className="aiws-path">
                  <div className="aiws-path-head">
                    <div className="aiws-path-summary">
                      <span className="aiws-eyebrow">Learning path</span>
                      <strong>
                        {lessonsDone}/{selectedLessons.length} lessons complete
                      </strong>
                    </div>
                    <div className="aiws-path-progress">
                      <Progress
                        value={(lessonsDone / Math.max(1, selectedLessons.length)) * 100}
                        height={6}
                        label="Learning path completion"
                      />
                    </div>
                  </div>

                  {selectedCourse.modules.length === 0 ? (
                    <EmptyState
                      icon={<Route size={22} />}
                      title={t('No path yet', '还没有学习路径')}
                      body="Add a syllabus or source to generate modules and lessons."
                      action={
                        <Link href={`/courses/${selectedCourse.id}`} className="btn ghost sm">
                          Open course
                        </Link>
                      }
                    />
                  ) : null}

                  {selectedCourse.modules.map((m) => {
                    const done = m.lessons.filter((l) => l.completed).length;
                    return (
                      <div key={m.id} className="aiws-module">
                        <div className="aiws-module-head">
                          <div>
                            <strong>{m.title}</strong>
                            <span>
                              {m.level} · {done}/{m.lessons.length} complete
                            </span>
                          </div>
                          <Badge tone={done === m.lessons.length ? 'emerald' : 'slate'}>
                            {done === m.lessons.length
                              ? 'Complete'
                              : `${Math.round((done / Math.max(1, m.lessons.length)) * 100)}%`}
                          </Badge>
                        </div>
                        <div className="aiws-lessons">
                          {m.lessons.map((l) => (
                            <Link
                              key={l.id}
                              href={`/courses/${selectedCourse.id}/lesson/${l.id}`}
                              className={cn('aiws-lesson', l.completed && 'done')}
                            >
                              <span className={cn('aiws-lesson-check', l.completed && 'on')}>
                                {l.completed ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                              </span>
                              <span className="aiws-lesson-body">
                                <span className="aiws-lesson-title">{l.title}</span>
                                <span className="aiws-lesson-meta">
                                  {m.level} · {l.minutes} min · checkpoint {l.checkpoint + 1}
                                </span>
                              </span>
                              <span className="aiws-lesson-go">
                                Open <ChevronRight size={13} />
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  title={t('No course in context', '没有选中的课程')}
                  body="Choose a course in the explorer to open its learning path."
                />
              )
            ) : null}

            {tab === 'plan' ? (
              <div className="aiws-plan">
                <div className="aiws-plan-head">
                  <div>
                    <span className="aiws-eyebrow">Study plan</span>
                    <strong>{openTaskCount} blocks left this week</strong>
                    <span className="muted small">Click a block to toggle it complete.</span>
                  </div>
                  <Link href="/planner" className="btn ghost sm">
                    Open planner <ArrowRight size={13} />
                  </Link>
                </div>

                <div className="aiws-plan-group">
                  <span className="aiws-plan-label">
                    <Clock size={13} /> Today · {DEMO_WEEK.todayShort}
                  </span>
                  {todayTasks.length === 0 ? (
                    <p className="muted small">No blocks scheduled today.</p>
                  ) : null}
                  {todayTasks.map(renderTask)}
                </div>

                <div className="aiws-plan-group">
                  <span className="aiws-plan-label">
                    <CalendarClock size={13} /> Rest of the week
                  </span>
                  {weekTasks.length === 0 ? <p className="muted small">Nothing else scheduled.</p> : null}
                  {weekTasks.map(renderTask)}
                </div>
              </div>
            ) : null}

            {tab === 'sources' ? (
              selectedCourse ? (
                <div className="aiws-sources-tab">
                  <div className="aiws-sources-head">
                    <div>
                      <span className="aiws-eyebrow">Sources</span>
                      <strong>
                        {selectedCourse.sources.length} indexed for {selectedCourse.code}
                      </strong>
                      <span className="muted small">
                        Uploaded, shared and external sources stay labelled separately.
                      </span>
                    </div>
                    <Link href={`/courses/${selectedCourse.id}`} className="btn ghost sm">
                      Manage sources <ArrowRight size={13} />
                    </Link>
                  </div>

                  {selectedCourse.sources.length === 0 ? (
                    <EmptyState
                      icon={<FileText size={22} />}
                      title={t('No sources indexed', '还没有已索引的资料')}
                      body="Upload a lecture file or add a web resource from the course workspace."
                      action={
                        <Link href={`/courses/${selectedCourse.id}`} className="btn ghost sm">
                          Open course
                        </Link>
                      }
                    />
                  ) : (
                    <div className="aiws-source-grid">
                      {selectedCourse.sources.map((s) => {
                        const shared = state.contributions.includes(s.id);
                        const active = contextSourceId === s.id;
                        return (
                          <div key={s.id} className={cn('aiws-source-card', active && 'selected')}>
                            <div className="aiws-source-card-top">
                              <span className="aiws-source-kind">
                                <FileText size={12} /> {s.fileType}
                              </span>
                              <Badge tone={s.kind === 'upload' ? 'slate' : 'blue'}>
                                {s.kind === 'upload' ? 'Uploaded' : 'Web'}
                              </Badge>
                              <Badge tone={shared ? 'emerald' : 'slate'} dot>
                                {shared ? 'Shared' : 'Private'}
                              </Badge>
                              <Badge
                                tone={
                                  s.status === 'indexed'
                                    ? 'emerald'
                                    : s.status === 'processing'
                                      ? 'gold'
                                      : 'slate'
                                }
                              >
                                {s.status}
                              </Badge>
                            </div>
                            <button
                              type="button"
                              className="aiws-source-card-name"
                              onClick={() => selectSource(selectedCourse.id, s.id)}
                            >
                              {s.name}
                            </button>
                            {s.note ? <p className="aiws-source-note">{s.note}</p> : null}
                            <div className="cite">
                              <BookOpen size={11} />
                              <span>
                                <strong>{s.name}</strong> ·{' '}
                                {s.pages ? `${s.pages} pages` : s.publisher ?? s.fileType}
                              </span>
                            </div>
                            <div className="aiws-source-card-foot">
                              {shared ? (
                                <span>
                                  <Share2 size={11} /> Sanitised knowledge asset
                                </span>
                              ) : (
                                <span>
                                  <Lock size={11} /> Private vault · not shared
                                </span>
                              )}
                              {s.progress < 100 ? <span>{s.progress}% indexed</span> : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <EmptyState
                  title={t('No course in context', '没有选中的课程')}
                  body="Choose a course in the explorer to review its sources."
                />
              )
            ) : null}
          </div>
        </Card>

        <Card className={cn('chat-card aiws-chat', mobilePane !== 'chat' && 'aiws-pane-hidden')}>
          <div className="chat-head">
            <div className="chat-identity">
              <span className="chat-avatar">
                <Sparkles size={18} />
              </span>
              <div>
                <div className="chat-name">Loop AI</div>
                <div className="chat-status">
                  <span className="pulse" /> Course-aware · {state.courses.length} courses · {totalSources} indexed
                  sources
                </div>
              </div>
            </div>
            <Badge tone="slate">Level {level} context</Badge>
          </div>

          <div className="chat-scroll">
            {state.chat.map((m) => (
              <div key={m.id} className={cn('chat-msg', m.role)}>
                {m.role === 'ai' ? (
                  <span className="msg-avatar">
                    <Sparkles size={14} />
                  </span>
                ) : null}
                <div className="msg-bubble">
                  <p className="msg-text">{m.text}</p>
                  {m.bullets ? (
                    <ul className="msg-bullets">
                      {m.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  ) : null}
                  {m.citations ? (
                    <div className="msg-cites">
                      {m.citations.map((c) => (
                        <span key={`${c.label}-${c.detail}`} className="cite">
                          <BookOpen size={11} />
                          <span>
                            <strong>{c.label}</strong> · {c.detail}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {m.actions ? (
                    <div className="msg-actions">
                      {m.actions.map((a) =>
                        a.action === 'resolveConflict' ? (
                          <button
                            key={a.label}
                            type="button"
                            className="btn sm primary"
                            onClick={() => sendChatAction()}
                          >
                            {a.label} <ArrowRight size={13} />
                          </button>
                        ) : (
                          <Link key={a.label} href={a.href ?? '/planner'} className="btn sm ghost">
                            {a.label} <ArrowRight size={13} />
                          </Link>
                        ),
                      )}
                    </div>
                  ) : null}
                  <span className="msg-time">{m.at}</span>
                </div>
              </div>
            ))}
            {pending ? (
              <div className="chat-msg ai">
                <span className="msg-avatar">
                  <Sparkles size={14} />
                </span>
                <div className="msg-bubble typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <div className="chat-suggestions">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>

          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a course, a deadline, a concept or your plan…"
              aria-label="Message Loop AI"
            />
            <button type="submit" className="btn primary" disabled={!input.trim()}>
              <Send size={16} /> <span>Send</span>
            </button>
          </form>
          <p className="composer-note">
            Demonstration mode: replies are generated locally from your demo data, with source citations. A live
            deployment routes this through the server-side provider abstraction only when credentials are
            configured.
          </p>
        </Card>
      </div>

      {contextOpen ? (
        <div className="aiws-overlay">
          <button
            type="button"
            className="aiws-overlay-backdrop"
            onClick={() => setContextOpen(false)}
            aria-label="Close context panel"
          />
          <div className="aiws-sheet" role="dialog" aria-modal="true" aria-label="Context explorer">
            {renderExplorer(true)}
          </div>
        </div>
      ) : null}
    </div>
  );
}
