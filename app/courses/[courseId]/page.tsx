'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Cloud,
  FileText,
  Globe2,
  GraduationCap,
  Lock,
  MapPin,
  Network,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Swords,
  Upload,
  Users,
  Wand2,
} from 'lucide-react';
import { useApp, useDerived } from '@/lib/store';
import { Badge, Card, DemoNote, EmptyState, Field, Modal, Progress, SectionHead, cn } from '@/components/ui';
import { BossArt } from '@/components/BossArt';
import { DEMO_WEEK } from '@/lib/demo-data';
import type { AttendanceStatus, LearningGoal } from '@/lib/types';

const GOAL_LABEL: Record<LearningGoal, string> = {
  mastery: 'Complete mastery',
  exam: 'Exam preparation',
  coursework: 'Assignment / coursework',
  quick: 'Quick learning',
};

const PIPELINE = ['Upload', 'Validate', 'Extract', 'Normalise', 'Chunk', 'Index', 'Analyse', 'Curriculum'];

const ATTENDANCE_TONE: Record<AttendanceStatus, 'emerald' | 'rose' | 'slate' | 'blue'> = {
  present: 'emerald',
  absent: 'rose',
  canceled: 'slate',
  upcoming: 'blue',
};

type TabId =
  | 'overview'
  | 'syllabus'
  | 'instructor'
  | 'textbooks'
  | 'schedule'
  | 'exams'
  | 'assignments'
  | 'materials'
  | 'path'
  | 'ai'
  | 'exam'
  | 'class';

function statusTone(status: 'indexed' | 'processing' | 'error' | 'selected') {
  if (status === 'indexed') return 'emerald' as const;
  if (status === 'processing') return 'amber' as const;
  return 'blue' as const;
}

export default function CourseWorkspacePage() {
  const params = useParams<{ courseId: string }>();
  const { state, updateGoal, addSource, toggleAssignment, toggleContribution, pushToast } = useApp();
  const { readiness } = useDerived();
  const course = state.courses.find((c) => c.id === params.courseId);
  const boss = state.bosses.find((b) => b.courseId === params.courseId);
  const [tab, setTab] = useState<TabId>('overview');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [webTopic, setWebTopic] = useState('');
  const [mockOpen, setMockOpen] = useState<number | null>(null);
  const [mockGenerated, setMockGenerated] = useState(false);

  const lessons = useMemo(
    () => course?.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m.title }))) ?? [],
    [course],
  );
  const done = lessons.filter((l) => l.completed).length;
  const nextLesson = lessons.find((l) => !l.completed);

  if (!course) {
    return (
      <div className="stack">
        <Link href="/courses" className="back-link">
          <ArrowLeft size={15} /> All courses
        </Link>
        <EmptyState title="Course not found" body="It may have been removed from this demo workspace." />
      </div>
    );
  }

  const submitUpload = () => {
    if (!fileName.trim()) return;
    addSource(course.id, fileName.trim(), 'upload');
    setFileName('');
    setUploadOpen(false);
  };

  const submitDiscover = () => {
    if (!webTopic.trim()) return;
    addSource(course.id, `Open courseware · ${webTopic.trim()}`, 'web');
    setWebTopic('');
    setDiscoverOpen(false);
  };

  const selectTab = (id: TabId) => {
    setTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const courseReadiness = readiness[course.id] ?? course.mastery;
  const courseAssignments = state.assignments.filter((a) => a.courseId === course.id);
  const openAssignments = courseAssignments.filter((a) => a.status !== 'done');
  const nextAssignment = openAssignments.slice().sort((a, b) => a.dueOrder - b.dueOrder)[0];
  const courseSessions = state.sessions.filter((s) => s.courseId === course.id);
  const orderedSessions = courseSessions
    .slice()
    .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  const nextSession =
    orderedSessions.find((s) => s.day >= DEMO_WEEK.todayIndex) ?? orderedSessions[0];
  const courseTasks = state.tasks.filter((t) => t.courseId === course.id);
  const weakest = course.concepts.slice().sort((a, b) => a.mastery - b.mastery);
  const examSession = courseSessions.find((s) => /exam|midterm|final|test/i.test(s.title));
  const textbookSources = course.sources.filter((s) =>
    /textbook|reference|book|chapter|ch\.|edition|press|openstax|libretexts|clrs/i.test(
      `${s.name} ${s.fileType} ${s.note ?? ''}`,
    ),
  );
  const syllabusSources = course.sources.filter((s) => /syllab/i.test(s.name));
  const pastPaperSources = course.sources.filter((s) =>
    /past.?paper|exam.*20\d\d|midterm|final/i.test(s.name),
  );
  const instructorSource = course.sources.find((s) => course.instructor.sourceRef.includes(s.name));
  const instructorReady = course.instructor.name !== 'Unassigned';

  const attendanceCounts: Record<AttendanceStatus, number> = {
    present: 0,
    absent: 0,
    upcoming: 0,
    canceled: 0,
  };
  courseSessions.forEach((s) => {
    attendanceCounts[(state.attendance[s.id] ?? 'upcoming') as AttendanceStatus] += 1;
  });

  const assignmentMinutes = courseAssignments.reduce((sum, a) => sum + a.minutes, 0);
  const remainingMinutes = openAssignments.reduce((sum, a) => sum + a.minutes, 0);

  const suggestedQuestions = [
    `Explain ${weakest[0]?.name ?? 'my weakest topic'} with a worked example`,
    `Quiz me on ${course.concepts[0]?.name ?? course.subject} using my indexed sources`,
    `What should I revise before ${course.examDate}?`,
    nextLesson ? `Summarise ${nextLesson.title} in five points` : 'Propose the next block for my learning path',
  ];

  const quickLinks: Array<{ id: TabId; label: string; hint: string }> = [
    { id: 'syllabus', label: 'Syllabus', hint: `${course.concepts.length} topics extracted` },
    {
      id: 'textbooks',
      label: 'Textbooks',
      hint: textbookSources.length ? `${textbookSources.length} references` : 'Not extracted yet',
    },
    { id: 'schedule', label: 'Schedule', hint: `${courseSessions.length} sessions this week` },
    {
      id: 'assignments',
      label: 'Assignments',
      hint: openAssignments.length ? `${openAssignments.length} open` : 'Nothing open',
    },
    { id: 'materials', label: 'Materials', hint: `${course.sources.length} sources` },
    { id: 'path', label: 'Learning Path', hint: `${done}/${lessons.length} lessons complete` },
    { id: 'exam', label: 'Exam Intelligence', hint: `${courseReadiness}% readiness` },
    { id: 'ai', label: 'AI Tutor', hint: `${course.code} in context` },
    { id: 'class', label: 'Class Resources', hint: `${course.classLibrary.length} approved` },
  ];

  const tabs: Array<{ id: TabId; label: string; count?: string | number }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'syllabus', label: 'Syllabus', count: course.concepts.length },
    { id: 'instructor', label: 'Instructor' },
    { id: 'textbooks', label: 'Textbooks', count: textbookSources.length },
    { id: 'schedule', label: 'Schedule', count: courseSessions.length },
    { id: 'exams', label: 'Exams' },
    { id: 'assignments', label: 'Assignments', count: courseAssignments.length },
    { id: 'materials', label: 'Materials', count: course.sources.length },
    { id: 'path', label: 'Learning Path', count: `${done}/${lessons.length}` },
    { id: 'ai', label: 'AI Tutor' },
    { id: 'exam', label: 'Exam Intelligence', count: course.concepts.length },
    { id: 'class', label: 'Class Resources', count: course.classLibrary.length },
  ];

  return (
    <div className="stack">
      <div className="battle-breadcrumb">
        <Link href="/courses" className="back-link">
          <ArrowLeft size={15} /> Courses
        </Link>
        <span>{course.code}</span>
        <span className="demo-pill">Demonstration Mode</span>
      </div>

      <Card className="workspace-head">
        <div className="workspace-head-main">
          <div className="workspace-code" style={{ color: course.color }}>
            {course.code}
          </div>
          <h1 className="workspace-title">{course.title}</h1>
          <div className="workspace-meta">
            <span>
              <ShieldCheck size={14} /> {course.instructor.name}
            </span>
            <span>{course.instructor.title}</span>
            <Badge tone={course.instructor.confirmed ? 'emerald' : 'amber'}>
              {course.instructor.confirmed ? 'Source verified' : 'Needs confirmation'}
            </Badge>
            <span className="muted small">{course.instructor.sourceRef}</span>
          </div>
          <div className="workspace-actions">
            {nextLesson ? (
              <Link href={`/courses/${course.id}/lesson/${nextLesson.id}`} className="btn primary">
                <Sparkles size={16} /> Continue: {nextLesson.title}
              </Link>
            ) : null}
            {boss ? (
              <Link href={`/arena/${course.id}`} className="btn ghost">
                <Swords size={16} /> Arena
              </Link>
            ) : null}
            <Link href="/ai" className="btn ghost">
              <Sparkles size={16} /> Ask Loop AI
            </Link>
          </div>
        </div>
        <div className="workspace-side">
          <label className="field compact">
            <span className="field-label">Learning goal</span>
            <select value={course.goal} onChange={(e) => updateGoal(course.id, e.target.value as LearningGoal)}>
              {(Object.keys(GOAL_LABEL) as LearningGoal[]).map((g) => (
                <option key={g} value={g}>
                  {GOAL_LABEL[g]}
                </option>
              ))}
            </select>
          </label>
          <div className="workspace-stats">
            <div>
              <span>Readiness</span>
              <strong>{courseReadiness}%</strong>
            </div>
            <div>
              <span>Path</span>
              <strong>{lessons.length ? Math.round((done / lessons.length) * 100) : 0}%</strong>
            </div>
            <div>
              <span>Sources</span>
              <strong>{course.sources.length}</strong>
            </div>
          </div>
          <div className="exam-mini">
            <GraduationCap size={14} />
            <span>
              {course.examDate} · {course.examLabel}
            </span>
          </div>
        </div>
      </Card>

      <div className="tabs workspace-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={cn('tab', tab === t.id && 'active')}
            onClick={() => selectTab(t.id)}
          >
            {t.label}
            {t.count !== undefined ? <em>{t.count}</em> : null}
          </button>
        ))}
      </div>

      {tab === 'overview' ? (
        <div className="grid g-2-1">
          <div className="stack">
            <Card>
              <SectionHead
                title="Course at a glance"
                sub={`${course.code} · ${course.semester}`}
                action={<Badge tone="emerald">{course.progress}% complete</Badge>}
              />
              <div className="fact-grid">
                {[
                  ['Code', course.code],
                  ['Title', course.title],
                  ['Instructor', course.instructor.name],
                  ['Semester', course.semester],
                  ['Credits', `${course.credits}`],
                  ['Progress', `${course.progress}%`],
                  ['Mastery', `${course.mastery}%`],
                  ['Readiness', `${courseReadiness}%`],
                  ['Next lesson', nextLesson ? nextLesson.title : 'All lessons complete'],
                  ['Next exam', `${course.examDate} · ${course.examLabel}`],
                  ['Sources', `${course.sources.length}`],
                ].map(([label, value]) => (
                  <div key={label} className="fact">
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="overview-progress">
                <div>
                  <span>Path progress</span>
                  <Progress value={lessons.length ? (done / lessons.length) * 100 : 0} height={6} />
                </div>
                <div>
                  <span>Concept mastery</span>
                  <Progress value={course.mastery} tone="gold" height={6} />
                </div>
              </div>
            </Card>

            <Card>
              <SectionHead
                title={nextLesson ? 'Continue your path' : 'Learning path complete'}
                sub={
                  nextLesson
                    ? `${nextLesson.module} · checkpoint on ${
                        course.concepts.find((c) => c.id === nextLesson.conceptId)?.name ?? 'core concept'
                      }`
                    : 'Every lesson in this demo path is marked complete.'
                }
                action={
                  <Badge tone={nextLesson ? 'emerald' : 'gold'}>
                    {nextLesson ? `${nextLesson.minutes} min` : 'Complete'}
                  </Badge>
                }
              />
              {nextLesson ? (
                <div className="continue-card">
                  <span className="continue-glow" style={{ background: course.color }} />
                  <div className="continue-code">
                    {course.code} · {nextLesson.stageLabel}
                  </div>
                  <div className="continue-title">{nextLesson.title}</div>
                  <div className="continue-meta">{nextLesson.minutes} min · six-stage lesson</div>
                  <Link href={`/courses/${course.id}/lesson/${nextLesson.id}`} className="btn primary sm">
                    <Sparkles size={14} /> Start lesson
                  </Link>
                </div>
              ) : (
                <p className="muted">
                  Add another module or revisit completed lessons. Your readiness still benefits from review.
                </p>
              )}
            </Card>
          </div>

          <div className="stack">
            <Card>
              <SectionHead title="Quick links" sub="Jump straight to this course workspace." />
              <div className="quick-links">
                {quickLinks.map((q) => (
                  <button key={q.id} type="button" className="quick-link" onClick={() => selectTab(q.id)}>
                    <span>
                      <strong>{q.label}</strong>
                      <em>{q.hint}</em>
                    </span>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>
            </Card>

            <Card>
              <SectionHead title="This week" sub="Exam, deadline and next class from your timetable." />
              <div className="mini-facts">
                <div className="mini-fact">
                  <GraduationCap size={14} />
                  <div>
                    <strong>{course.examDate}</strong>
                    <span>{course.examLabel}</span>
                  </div>
                </div>
                <div className="mini-fact">
                  <FileText size={14} />
                  <div>
                    <strong>
                      {nextAssignment ? `${nextAssignment.dueLabel} · ${nextAssignment.short}` : 'No open assignments'}
                    </strong>
                    <span>
                      {nextAssignment
                        ? `${nextAssignment.minutes} min estimated · ${nextAssignment.detail}`
                        : 'Nothing due for this course.'}
                    </span>
                  </div>
                </div>
                <div className="mini-fact">
                  <CalendarClock size={14} />
                  <div>
                    <strong>
                      {nextSession
                        ? `${DEMO_WEEK.days[nextSession.day]?.short ?? 'Day'} ${nextSession.start}–${nextSession.end}`
                        : 'No sessions scheduled'}
                    </strong>
                    <span>{nextSession ? `${nextSession.title} · ${nextSession.location}` : 'Add a class slot in the planner.'}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'syllabus' ? (
        <div className="grid g-2-1">
          <div className="stack">
            <Card>
              <SectionHead
                title="Course description"
                sub={`${course.code} · ${course.semester} · ${course.credits} credits`}
                action={<Badge tone="slate">Syllabus</Badge>}
              />
              <p className="syllabus-desc">{course.description}</p>
              <div className="notice compact">
                <FileText size={15} />
                <div>
                  Description comes from this course record. Topics below are extracted from indexed sources, not
                  invented.
                </div>
              </div>
            </Card>

            <Card>
              <SectionHead
                title="Extracted topics"
                sub="Concepts found in your indexed material, with current mastery."
                action={
                  <button type="button" className="btn ghost sm" onClick={() => setUploadOpen(true)}>
                    <Upload size={14} /> Upload syllabus
                  </button>
                }
              />
              {course.concepts.length === 0 ? (
                <EmptyState
                  icon={<FileText size={22} />}
                  title="No topics extracted yet"
                  body="Upload a syllabus, lecture deck or reading list. Loop AI extracts chapters, concepts and prerequisites — simulated and labelled in this demo."
                  action={
                    <button type="button" className="btn primary sm" onClick={() => setUploadOpen(true)}>
                      <Upload size={14} /> Upload a syllabus
                    </button>
                  }
                />
              ) : (
                <>
                  <div className="chip-row">
                    {course.concepts.map((c) => (
                      <span key={c.id} className="topic-chip">
                        {c.name} <em>{c.mastery}%</em>
                      </span>
                    ))}
                  </div>
                  <p className="muted small">
                    Percentages are your current mastery from practice and battles, not exam weight.
                  </p>
                </>
              )}
            </Card>

            <Card>
              <SectionHead
                title="Learning objectives"
                sub="Objectives and grading weights from an uploaded syllabus."
              />
              <EmptyState
                icon={<FileText size={22} />}
                title="Not extracted yet — upload a syllabus"
                body="No learning objectives are present in the indexed text for this course. Upload a syllabus to extract objectives and weekly topics; nothing is inferred in this demo."
                action={
                  <button type="button" className="btn primary sm" onClick={() => setUploadOpen(true)}>
                    <Upload size={14} /> Upload a syllabus
                  </button>
                }
              />
            </Card>
          </div>

          <div className="stack">
            <Card>
              <SectionHead title="Extracted outline" sub="Modules currently in your learning path." />
              {course.modules.length === 0 ? (
                <p className="muted">No outline yet. Add a source to generate modules and lessons.</p>
              ) : (
                <div className="library-list">
                  {course.modules.map((m, mi) => (
                    <div key={m.id} className="library-row">
                      <span className="library-icon" style={{ color: course.color }}>
                        <BookOpen size={16} />
                      </span>
                      <div>
                        <div className="library-name">
                          {mi + 1}. {m.title}
                        </div>
                        <div className="library-meta">
                          {m.level} · {m.lessons.length} lessons
                        </div>
                      </div>
                      <Badge tone="slate">{m.lessons.filter((l) => l.completed).length}/{m.lessons.length}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <SectionHead title="Syllabus document" sub="Files matched by name in your sources." />
              {syllabusSources.length === 0 ? (
                <EmptyState
                  icon={<FileText size={22} />}
                  title="No syllabus file indexed yet"
                  body="Upload the course syllabus so citations and objectives can point at real pages."
                  action={
                    <button type="button" className="btn ghost sm" onClick={() => setUploadOpen(true)}>
                      <Upload size={14} /> Upload
                    </button>
                  }
                />
              ) : (
                <div className="library-list">
                  {syllabusSources.map((s) => (
                    <div key={s.id} className="library-row">
                      <span className="library-icon" style={{ color: course.color }}>
                        <FileText size={16} />
                      </span>
                      <div>
                        <div className="library-name">{s.name}</div>
                        <div className="library-meta">
                          {s.fileType}
                          {s.pages ? ` · ${s.pages} pages` : ''}
                        </div>
                      </div>
                      <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'instructor' ? (
        <div className="grid g-2">
          <Card>
            <SectionHead
              title="Instructor"
              sub="Extracted from course material and matched to a cited page."
              action={
                <Badge tone={course.instructor.confirmed ? 'emerald' : 'amber'}>
                  {course.instructor.confirmed ? 'Source verified' : 'Needs confirmation'}
                </Badge>
              }
            />
            {instructorReady ? (
              <>
                <div className="instructor-card">
                  <span className="instructor-avatar">
                    <GraduationCap size={22} />
                  </span>
                  <div className="instructor-body">
                    <div className="instructor-name">{course.instructor.name}</div>
                    <div className="instructor-title">{course.instructor.title}</div>
                  </div>
                  <Badge tone={course.instructor.confirmed ? 'emerald' : 'amber'}>
                    {course.instructor.confirmed ? 'Verified' : 'Pending'}
                  </Badge>
                </div>
                <div className="mini-facts">
                  <div className="mini-fact">
                    <FileText size={14} />
                    <div>
                      <strong>{course.instructor.sourceRef}</strong>
                      <span>Reference extracted from the indexed course material.</span>
                    </div>
                  </div>
                  <div className="mini-fact">
                    <ShieldCheck size={14} />
                    <div>
                      <strong>Confirmation state: {course.instructor.confirmed ? 'confirmed' : 'pending'}</strong>
                      <span>
                        {course.instructor.confirmed
                          ? 'The name and title were matched to the cited page.'
                          : 'Confirm the instructor before relying on this record.'}
                      </span>
                    </div>
                  </div>
                  <div className="mini-fact">
                    <GraduationCap size={14} />
                    <div>
                      <strong>{course.code} · {course.semester}</strong>
                      <span>{course.credits} credits · {course.subject}</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <EmptyState
                icon={<GraduationCap size={22} />}
                title="No instructor extracted yet"
                body="Upload a syllabus or course outline. Loop AI extracts the instructor with a page reference — this demo never invents a name."
                action={
                  <button type="button" className="btn primary sm" onClick={() => setUploadOpen(true)}>
                    <Upload size={14} /> Upload a syllabus
                  </button>
                }
              />
            )}
          </Card>

          <div className="stack">
            <Card>
              <SectionHead title="Source reference" sub={course.instructor.sourceRef} />
              {instructorSource ? (
                <div className="source-item">
                  <span className="source-icon">
                    <FileText size={17} />
                  </span>
                  <div className="source-body">
                    <div className="source-name">{instructorSource.name}</div>
                    <div className="source-meta">
                      <Badge tone={statusTone(instructorSource.status)}>{instructorSource.status}</Badge>
                      {instructorSource.pages ? <span>{instructorSource.pages} pages</span> : null}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <p className="muted small">
                    The cited file is not among your indexed sources yet. Upload it to verify the citation.
                  </p>
                  <button type="button" className="btn ghost sm" onClick={() => setUploadOpen(true)}>
                    <Upload size={14} /> Upload the source
                  </button>
                </>
              )}
            </Card>

            <Card>
              <SectionHead title="Verification rules" sub="Instructor identity is never guessed." />
              <ul className="check-list">
                <li>
                  <FileText size={14} /> Every instructor claim points at a file and page.
                </li>
                <li>
                  <ShieldCheck size={14} /> You confirm the match before it is treated as verified.
                </li>
                <li>
                  <Lock size={14} /> Private sources stay private until you contribute them.
                </li>
              </ul>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'textbooks' ? (
        <div className="grid g-2-1">
          <Card>
            <SectionHead
              title="Textbooks & references"
              sub="Derived from sources marked as textbooks, references or book chapters."
              action={<Badge tone="slate">{textbookSources.length} found</Badge>}
            />
            {textbookSources.length === 0 ? (
              <EmptyState
                icon={<BookMarked size={22} />}
                title="Not extracted yet"
                body="No textbook or reference source is indexed for this course. Upload a reading list or textbook chapter, or discover an open textbook — nothing is invented here."
                action={
                  <div className="btn-row">
                    <button type="button" className="btn ghost sm" onClick={() => setDiscoverOpen(true)}>
                      <Globe2 size={14} /> Discover
                    </button>
                    <button type="button" className="btn primary sm" onClick={() => setUploadOpen(true)}>
                      <Upload size={14} /> Upload
                    </button>
                  </div>
                }
              />
            ) : (
              <div className="book-list">
                {textbookSources.map((s) => (
                  <div key={s.id} className="book-row">
                    <span className="book-icon">
                      <BookOpen size={17} />
                    </span>
                    <div className="book-body">
                      <div className="book-name">{s.name}</div>
                      <div className="book-meta">
                        <Badge tone={s.kind === 'web' ? 'blue' : 'slate'}>{s.fileType}</Badge>
                        {s.publisher ? <span>{s.publisher}</span> : null}
                        {s.pages ? <span>{s.pages} pages</span> : null}
                        {s.note ? <span className="muted">{s.note}</span> : null}
                      </div>
                    </div>
                    <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="stack">
            <Card>
              <SectionHead title="How textbooks are detected" sub="Metadata, not guesswork." />
              <p className="muted small">
                Only sources whose name, file type or note marks them as a textbook, reference, book chapter or
                publisher are listed. Everything else stays in Materials.
              </p>
              <div className="btn-row">
                <button type="button" className="btn ghost sm" onClick={() => setUploadOpen(true)}>
                  <Upload size={14} /> Upload
                </button>
                <button type="button" className="btn ghost sm" onClick={() => selectTab('materials')}>
                  <FileText size={14} /> All materials
                </button>
              </div>
            </Card>
            <Card>
              <SectionHead title="Reading status" sub="Based on the sources above." />
              <div className="feas-row">
                <span>Indexed</span>
                <strong>{textbookSources.filter((s) => s.status === 'indexed').length}</strong>
              </div>
              <div className="feas-row">
                <span>Processing</span>
                <strong>{textbookSources.filter((s) => s.status === 'processing').length}</strong>
              </div>
              <div className="feas-row">
                <span>Open/web</span>
                <strong>{textbookSources.filter((s) => s.kind === 'web').length}</strong>
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'schedule' ? (
        <div className="grid g-2-1">
          <Card>
            <SectionHead
              title="Weekly schedule"
              sub={`${course.code} sessions grouped by day. Attendance is self-reported.`}
              action={
                <Link href="/planner" className="btn ghost sm">
                  <CalendarClock size={14} /> Planner
                </Link>
              }
            />
            {courseSessions.length === 0 ? (
              <EmptyState
                icon={<CalendarClock size={22} />}
                title="No sessions scheduled"
                body="This course has no class slots in the demo timetable yet. Add one from the planner."
                action={
                  <Link href="/planner" className="btn primary sm">
                    Open planner
                  </Link>
                }
              />
            ) : (
              <div className="sched-list">
                {DEMO_WEEK.days.map((d, i) => {
                  const daySessions = orderedSessions.filter((s) => s.day === i);
                  if (daySessions.length === 0) return null;
                  return (
                    <div key={d.short}>
                      <div className="sched-day-head">
                        <strong>
                          {d.long} {d.num}
                        </strong>
                        <span>
                          {daySessions.length} session{daySessions.length === 1 ? '' : 's'}
                        </span>
                      </div>
                      {daySessions.map((s) => {
                        const status: AttendanceStatus = state.attendance[s.id] ?? 'upcoming';
                        return (
                          <div key={s.id} className={cn('sched-row', status === 'absent' && 'missed')}>
                            <span className="sched-time">
                              {s.start}
                              <em>{s.end}</em>
                            </span>
                            <div className="sched-body">
                              <div className="sched-title">{s.title}</div>
                              <div className="sched-meta">
                                <MapPin size={11} /> {s.location}
                              </div>
                            </div>
                            <Badge tone={ATTENDANCE_TONE[status]}>{status}</Badge>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <div className="stack">
            <Card>
              <SectionHead title="Attendance snapshot" sub="Your own records for this course." />
              {courseSessions.length === 0 ? (
                <p className="muted">No sessions to track yet.</p>
              ) : (
                <>
                  <div className="feas-row">
                    <span>Present</span>
                    <strong>{attendanceCounts.present}</strong>
                  </div>
                  <div className="feas-row">
                    <span>Absent</span>
                    <strong>{attendanceCounts.absent}</strong>
                  </div>
                  <div className="feas-row">
                    <span>Upcoming</span>
                    <strong>{attendanceCounts.upcoming}</strong>
                  </div>
                  <div className="feas-row">
                    <span>Canceled</span>
                    <strong>{attendanceCounts.canceled}</strong>
                  </div>
                  <div className="feas-bar">
                    <Progress
                      value={(attendanceCounts.present / Math.max(1, courseSessions.length)) * 100}
                      tone="emerald"
                      height={7}
                    />
                  </div>
                  <p className="muted small">Mark attendance in the planner; nothing is inferred automatically.</p>
                </>
              )}
            </Card>

            <Card>
              <SectionHead title="Planner" sub={`${courseTasks.filter((t) => !t.done).length} open study blocks for this course.`} />
              <p className="muted small">
                Study blocks are placed around fixed commitments. Open the planner to log attendance or adjust the
                week.
              </p>
              <Link href="/planner" className="btn primary full">
                <CalendarClock size={15} /> Open planner
              </Link>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'exams' ? (
        <div className="grid g-2-1">
          <div className="stack">
            <Card>
              <SectionHead
                title={course.examLabel}
                sub={`${course.code} · ${course.examDate}`}
                action={<Badge tone="rose">Exam</Badge>}
              />
              <div className="exam-big">
                <div className="readiness">
                  <span className="readiness-value">{courseReadiness}%</span>
                  <span className="readiness-label">readiness</span>
                </div>
                <div className="exam-big-copy">
                  <div className="exam-big-title">
                    {weakest[0] ? `Weakest topic: ${weakest[0].name}` : 'No concept data yet'}
                  </div>
                  <p className="muted small">
                    {weakest.length
                      ? `Start with ${weakest
                          .slice(0, 2)
                          .map((c) => c.name)
                          .join(' and ')}. Readiness combines mastery, completed lessons and arena wins.`
                      : 'Add a source so exam topics and practice questions can be extracted.'}
                  </p>
                </div>
              </div>
              <div className="mini-facts">
                <div className="mini-fact">
                  <CalendarClock size={14} />
                  <div>
                    <strong>{course.examDate}</strong>
                    <span>{course.examLabel}</span>
                  </div>
                </div>
                <div className="mini-fact">
                  <MapPin size={14} />
                  <div>
                    <strong>{examSession ? examSession.location : 'Location not scheduled yet'}</strong>
                    <span>
                      {examSession
                        ? `${DEMO_WEEK.days[examSession.day]?.long ?? 'Day'} · ${examSession.start}–${examSession.end}`
                        : 'Add the exam slot in the planner.'}
                    </span>
                  </div>
                </div>
                <div className="mini-fact">
                  <FileText size={14} />
                  <div>
                    <strong>{course.sources.length} sources indexed</strong>
                    <span>Practice is generated only from these sources.</span>
                  </div>
                </div>
              </div>
              <Link href="/planner" className="btn ghost full">
                <CalendarClock size={15} /> Add a review block
              </Link>
            </Card>

            <Card>
              <SectionHead
                title="Mock examination"
                sub="Original questions generated from this course&apos;s sources."
                action={
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => {
                      setMockGenerated(true);
                      pushToast('Mock exam generated · 4 questions · 15 minutes', 'info');
                    }}
                  >
                    <Wand2 size={15} /> Generate
                  </button>
                }
              />
              {!mockGenerated ? (
                <p className="muted">
                  4 questions · mixed format · answer key and explanations included. Past-paper frequency is
                  shown as historical context only and never presented as a prediction.
                </p>
              ) : boss ? (
                <div className="mock-list">
                  {boss.questions.slice(0, 4).map((q, i) => (
                    <div key={q.id} className="mock-item">
                      <button
                        type="button"
                        className="mock-head"
                        onClick={() => setMockOpen(mockOpen === i ? null : i)}
                      >
                        <span>
                          Q{i + 1} · {q.concept}
                        </span>
                        <span className="mock-toggle">{mockOpen === i ? 'Hide answer' : 'Show answer'}</span>
                      </button>
                      <div className="mock-prompt">{q.prompt}</div>
                      {mockOpen === i ? (
                        <div className="mock-answer">
                          <div>
                            <strong>{q.options[q.answer]}</strong>
                          </div>
                          <p>{q.explanation}</p>
                          <div className="feedback-source">
                            <BookOpen size={12} /> {q.sourceRef}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ))}
                  <p className="muted small">
                    Demo output. Questions are original practice items, not reproductions of restricted past
                    papers.
                  </p>
                </div>
              ) : (
                <EmptyState
                  icon={<Wand2 size={22} />}
                  title="No question bank available"
                  body="This course has no generated question bank yet. Add a source so practice questions can be grounded in your material."
                  action={
                    <button type="button" className="btn primary sm" onClick={() => setUploadOpen(true)}>
                      <Upload size={14} /> Upload a source
                    </button>
                  }
                />
              )}
            </Card>
          </div>

          <div className="stack">
            <Card>
              <SectionHead title="Readiness by concept" sub="Weakest concepts first." />
              {course.concepts.length === 0 ? (
                <p className="muted">No concepts extracted yet.</p>
              ) : (
                <div className="concept-list">
                  {weakest.map((c) => (
                    <div key={c.id} className="concept-row">
                      <div className="concept-head">
                        <span>{c.name}</span>
                        <span className={cn('concept-pct', c.mastery < 45 && 'weak')}>{c.mastery}%</span>
                      </div>
                      <Progress
                        value={c.mastery}
                        tone={c.mastery < 45 ? 'rose' : c.mastery < 65 ? 'gold' : 'emerald'}
                        height={6}
                      />
                    </div>
                  ))}
                </div>
              )}
              <Link href="/planner" className="btn ghost full">
                Plan revision around weak topics
              </Link>
            </Card>

            <Card>
              <SectionHead title="Exam preparation" sub="Grounded in this course only." />
              <ul className="check-list">
                <li>
                  <Wand2 size={14} /> Generate a mock exam from the question bank.
                </li>
                <li>
                  <FileText size={14} /> Review the weakest concepts before the date.
                </li>
                <li>
                  <CalendarClock size={14} /> Reserve a planner block; estimates are guidance, not a guarantee.
                </li>
              </ul>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'assignments' ? (
        <div className="grid g-2-1">
          <Card>
            <SectionHead
              title="Assignments"
              sub={`${course.code} only · milestones read from the indexed brief.`}
              action={<Badge tone="slate">{courseAssignments.length - openAssignments.length}/{courseAssignments.length} submitted</Badge>}
            />
            {courseAssignments.length === 0 ? (
              <EmptyState
                icon={<FileText size={22} />}
                title="No assignments for this course"
                body="Assignments appear here when a brief is indexed for this course. Add one from the planner or upload the brief."
                action={
                  <Link href="/planner" className="btn primary sm">
                    Open planner
                  </Link>
                }
              />
            ) : (
              <div className="assignment-list">
                {courseAssignments.map((a) => (
                  <div key={a.id} className={cn('assignment', a.status === 'done' && 'done')}>
                    <div className="assignment-head">
                      <button
                        type="button"
                        className="assignment-check"
                        onClick={() => toggleAssignment(a.id)}
                        aria-label={a.status === 'done' ? 'Reopen assignment' : 'Mark submitted'}
                      >
                        {a.status === 'done' ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                      </button>
                      <div>
                        <div className="assignment-title">{a.title}</div>
                        <div className="assignment-meta">
                          due {a.dueLabel} · {a.minutes} min · {a.detail}
                        </div>
                      </div>
                      <Badge tone={a.status === 'done' ? 'emerald' : a.dueOrder <= 2 ? 'rose' : 'slate'}>
                        {a.status === 'done' ? 'Submitted' : a.dueLabel}
                      </Badge>
                    </div>
                    <div className="milestones">
                      {a.milestones.map((m) => (
                        <span key={m.label} className={cn('milestone', m.done && 'done')}>
                          {m.done ? <CheckCircle2 size={14} /> : <Circle size={14} />} {m.label}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <DemoNote>
              Assignment metadata is demo data stored locally. Marking an assignment submitted updates this
              browser only.
            </DemoNote>
          </Card>

          <div className="stack">
            <Card>
              <SectionHead title="Workload" sub="Estimated minutes from the assignment briefs." />
              <div className="feas-row">
                <span>Total estimated</span>
                <strong>{assignmentMinutes} min</strong>
              </div>
              <div className="feas-row">
                <span>Remaining</span>
                <strong>{remainingMinutes} min</strong>
              </div>
              <div className="feas-row">
                <span>Open</span>
                <strong>{openAssignments.length}</strong>
              </div>
              <div className="feas-bar">
                <Progress
                  value={
                    courseAssignments.length
                      ? ((courseAssignments.length - openAssignments.length) / courseAssignments.length) * 100
                      : 0
                  }
                  tone="gold"
                  height={7}
                />
              </div>
              <Link href="/planner" className="btn ghost full">
                <CalendarClock size={15} /> Plan the week
              </Link>
            </Card>
            <Card>
              <SectionHead title="Next deadline" sub="Nearest open assignment for this course." />
              {nextAssignment ? (
                <div className="mini-facts">
                  <div className="mini-fact">
                    <FileText size={14} />
                    <div>
                      <strong>{nextAssignment.title}</strong>
                      <span>
                        {nextAssignment.dueLabel} · {nextAssignment.minutes} min
                      </span>
                    </div>
                  </div>
                  <div className="mini-fact">
                    <CheckCircle2 size={14} />
                    <div>
                      <strong>
                        {nextAssignment.milestones.filter((m) => m.done).length}/{nextAssignment.milestones.length}{' '}
                        milestones done
                      </strong>
                      <span>{nextAssignment.detail}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="muted small">Nothing open. All assignments for this course are submitted.</p>
              )}
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'materials' ? (
        <div className="grid g-2-1">
          <Card>
            <SectionHead
              title="Course materials"
              sub="Private by default. Nothing is shared unless you explicitly contribute it."
              action={
                <div className="btn-row">
                  <button type="button" className="btn ghost sm" onClick={() => setDiscoverOpen(true)}>
                    <Globe2 size={15} /> Discover
                  </button>
                  <button type="button" className="btn primary sm" onClick={() => setUploadOpen(true)}>
                    <Upload size={15} /> Upload
                  </button>
                </div>
              }
            />
            <div className="pipeline">
              {PIPELINE.map((step, i) => (
                <span key={step} className={cn('pipe-step', i < 7 && 'done')}>
                  {step}
                  {i < PIPELINE.length - 1 ? <ArrowRight size={11} /> : null}
                </span>
              ))}
            </div>

            {course.sources.length === 0 ? (
              <EmptyState
                icon={<FileText size={22} />}
                title="No sources yet"
                body="Upload a PDF, PPTX, DOCX or TXT, or discover open courseware. The learning path and professor reference are generated from what you add."
              />
            ) : (
              <div className="source-list">
                {course.sources.map((s) => (
                  <div key={s.id} className="source-item">
                    <span className={cn('source-icon', s.kind)}>
                      {s.kind === 'upload' ? <FileText size={17} /> : <Globe2 size={17} />}
                    </span>
                    <div className="source-body">
                      <div className="source-name">{s.name}</div>
                      <div className="source-meta">
                        <Badge tone={s.kind === 'upload' ? 'slate' : 'blue'}>
                          {s.kind === 'upload' ? s.fileType : 'WEB RESOURCE'}
                        </Badge>
                        {s.pages ? <span>{s.pages} pages</span> : null}
                        {s.publisher ? <span>{s.publisher}</span> : null}
                        <span className="muted">{s.note}</span>
                      </div>
                      {s.status === 'processing' ? (
                        <div className="source-progress">
                          <Progress value={s.progress} tone="gold" height={4} />
                          <span>{s.progress}% · extracting and chunking</span>
                        </div>
                      ) : null}
                    </div>
                    <div className="source-actions">
                      <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                      {s.kind === 'upload' ? (
                        <button
                          type="button"
                          className={cn('mini-btn ghost', state.contributions.includes(s.id) && 'on')}
                          onClick={() => toggleContribution(s.id)}
                        >
                          {state.contributions.includes(s.id) ? <CheckCircle2 size={13} /> : <Lock size={13} />}
                          {state.contributions.includes(s.id) ? 'Contributed' : 'Private'}
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <DemoNote>
              Upload, OCR, chunking, embeddings and professor extraction are simulated locally. No file leaves
              this browser. Live mode requires Supabase Storage plus a document-processing worker.
            </DemoNote>
          </Card>

          <div className="stack">
            <Card>
              <SectionHead title="Source modes" sub="All three modes are supported in the product design." />
              <div className="mode-list">
                <div className="mode-item active">
                  <span className="mode-tag">A</span>
                  <div>
                    <strong>Student uploads</strong>
                    <p>PDF · PPTX · DOCX · TXT · images. Multiple files per course, with page references.</p>
                  </div>
                </div>
                <div className="mode-item">
                  <span className="mode-tag">B</span>
                  <div>
                    <strong>Web discovery</strong>
                    <p>Open textbooks, courseware and official docs. Results are demo fixtures, not live search.</p>
                  </div>
                </div>
                <div className="mode-item">
                  <span className="mode-tag">C</span>
                  <div>
                    <strong>Mixed sources</strong>
                    <p>Your university material stays primary unless you choose otherwise.</p>
                  </div>
                </div>
              </div>
            </Card>
            <Card>
              <SectionHead title="Privacy model" sub="Two layers, explicitly separated." />
              <ul className="check-list">
                <li>
                  <Lock size={14} /> Private vault: your originals, only you and the processing service.
                </li>
                <li>
                  <Network size={14} /> Shared network: sanitised knowledge assets after explicit contribution.
                </li>
                <li>
                  <ShieldCheck size={14} /> Withdrawal removes the shared asset, not your original.
                </li>
                <li>
                  <Users size={14} /> Class library access is checked against verified enrollment.
                </li>
              </ul>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'path' ? (
        <div className="grid g-2-1">
          <div className="stack">
            {course.modules.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<Wand2 size={22} />}
                  title="No learning path yet"
                  body="Add a syllabus, lecture deck or reading list. Loop AI extracts chapters, concepts and prerequisites, then generates the path — in this demo the extraction is simulated and labelled."
                  action={
                    <button type="button" className="btn primary" onClick={() => selectTab('materials')}>
                      <Plus size={15} /> Add a source
                    </button>
                  }
                />
              </Card>
            ) : (
              course.modules.map((m, mi) => (
                <Card key={m.id} className="module-card">
                  <div className="module-head">
                    <div>
                      <span className="module-index">Module {mi + 1}</span>
                      <h2 className="module-title">{m.title}</h2>
                    </div>
                    <div className="module-meta">
                      <Badge tone="slate">{m.level}</Badge>
                      <span>
                        {m.lessons.filter((l) => l.completed).length}/{m.lessons.length} lessons
                      </span>
                    </div>
                  </div>
                  <div className="lesson-list">
                    {m.lessons.map((l, li) => (
                      <div key={l.id} className={cn('lesson-row', l.completed && 'done')}>
                        <span className="lesson-state">
                          {l.completed ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                        </span>
                        <div className="lesson-body">
                          <Link href={`/courses/${course.id}/lesson/${l.id}`} className="lesson-title">
                            {mi + 1}.{li + 1} {l.title}
                          </Link>
                          <div className="lesson-meta">
                            {l.stageLabel} · {l.minutes} min · checkpoint on{' '}
                            {course.concepts.find((c) => c.id === l.conceptId)?.name ?? 'core concept'}
                          </div>
                        </div>
                        <Link href={`/courses/${course.id}/lesson/${l.id}`} className="mini-btn">
                          {l.completed ? 'Revisit' : 'Start'}
                        </Link>
                      </div>
                    ))}
                  </div>
                </Card>
              ))
            )}
          </div>

          <div className="stack">
            <Card>
              <SectionHead title="Six-stage lesson" sub="Every lesson follows the same rhythm." />
              <div className="stage-list">
                {[
                  ['Learn', 'Short, sourced explanation'],
                  ['Explore', 'Read the original page or slide'],
                  ['Practice', 'Apply it with guided exercises'],
                  ['Get help', 'Hints and Loop AI tutoring'],
                  ['Prove it', 'Checkpoint question under pressure'],
                  ['Unlock', 'XP, skill progress, next lesson'],
                ].map(([s, d], i) => (
                  <div key={s} className="stage-item">
                    <span className="stage-num">{i + 1}</span>
                    <div>
                      <div className="stage-name">{s}</div>
                      <div className="stage-desc">{d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <SectionHead title="Concept mastery" sub="Weakest concepts drive the next review block." />
              <div className="concept-list">
                {course.concepts.map((c) => (
                  <div key={c.id} className="concept-row">
                    <div className="concept-head">
                      <span>{c.name}</span>
                      <span className={cn('concept-pct', c.mastery < 45 && 'weak')}>{c.mastery}%</span>
                    </div>
                    <Progress
                      value={c.mastery}
                      tone={c.mastery < 45 ? 'rose' : c.mastery < 65 ? 'gold' : 'emerald'}
                      height={6}
                    />
                  </div>
                ))}
              </div>
              {boss ? (
                <div className="boss-mini">
                  <BossArt sigil={boss.sigil} color={course.color} size={54} dim={false} />
                  <div>
                    <div className="boss-mini-name">{boss.name}</div>
                    <div className="boss-mini-sub">{boss.designation}</div>
                  </div>
                  <Link href={`/arena/${course.id}`} className="mini-btn">
                    Battle
                  </Link>
                </div>
              ) : null}
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'ai' ? (
        <div className="grid g-2-1">
          <Card>
            <SectionHead
              title="Loop AI tutor"
              sub={`Course-aware help for ${course.code} — ${course.title}.`}
              action={<Badge tone="emerald">Context: {course.code}</Badge>}
            />
            <p className="muted">
              Loop AI answers with citations from this course&apos;s indexed sources and your current mastery.
              The full companion lives on the AI page — this panel does not fake a conversation.
            </p>
            <div className="tutor-context">
              <div>
                <span>Sources in context</span>
                <strong>{course.sources.length}</strong>
              </div>
              <div>
                <span>Concepts tracked</span>
                <strong>{course.concepts.length}</strong>
              </div>
              <div>
                <span>Weakest topic</span>
                <strong>{weakest[0]?.name ?? 'Not assessed'}</strong>
              </div>
              <div>
                <span>Next lesson</span>
                <strong>{nextLesson?.title ?? 'Path complete'}</strong>
              </div>
            </div>
            <Link href="/ai" className="btn primary">
              <Sparkles size={16} /> Open Loop AI
            </Link>
          </Card>

          <div className="stack">
            <Card>
              <SectionHead title="Suggested questions" sub="Each opens the companion; nothing is answered here." />
              <div className="suggest-list">
                {suggestedQuestions.map((q) => (
                  <Link key={q} href="/ai" className="suggest-q">
                    <Sparkles size={13} />
                    <span>{q}</span>
                    <ArrowRight size={13} />
                  </Link>
                ))}
              </div>
            </Card>
            <Card>
              <SectionHead title="Grounding rules" sub="How the tutor stays honest." />
              <ul className="check-list">
                <li>
                  <FileText size={14} /> Answers cite the indexed source and page when available.
                </li>
                <li>
                  <ShieldCheck size={14} /> No source means it says so instead of inventing content.
                </li>
                <li>
                  <Lock size={14} /> Private sources are not shared unless you contribute them.
                </li>
              </ul>
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'exam' ? (
        <div className="grid g-2">
          <div className="stack">
            <Card>
              <SectionHead
                title="Examination intelligence"
                sub={course.examLabel}
                action={<Badge tone="rose">{course.examDate}</Badge>}
              />
              <div className="exam-big">
                <div className="readiness">
                  <span className="readiness-value">{courseReadiness}%</span>
                  <span className="readiness-label">readiness</span>
                </div>
                <div className="exam-big-copy">
                  <div className="exam-big-title">Readiness is estimated from mastery, lessons and battles.</div>
                  <p className="muted small">
                    {weakest.length
                      ? `Weakest first: ${weakest
                          .slice(0, 2)
                          .map((c) => c.name)
                          .join(', ')}.`
                      : 'No concepts extracted yet.'}{' '}
                    Estimates are practice guidance, never a guarantee of exam content.
                  </p>
                </div>
              </div>
              <div className="concept-list">
                {course.concepts.map((c) => (
                  <div key={c.id} className="concept-row">
                    <div className="concept-head">
                      <span>{c.name}</span>
                      <span className={cn('concept-pct', c.mastery < 45 && 'weak')}>{c.mastery}%</span>
                    </div>
                    <Progress
                      value={c.mastery}
                      tone={c.mastery < 45 ? 'rose' : c.mastery < 65 ? 'gold' : 'emerald'}
                      height={6}
                    />
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="stack">
            <Card>
              <SectionHead title="Past-paper analysis" sub="Only approved papers are analysed." />
              {pastPaperSources.length === 0 ? (
                <EmptyState
                  icon={<FileText size={22} />}
                  title="No past paper analysed yet"
                  body="Upload an approved past paper to analyse recurring topics. Historic frequency is never presented as a prediction."
                  action={
                    <button type="button" className="btn ghost sm" onClick={() => setUploadOpen(true)}>
                      <Upload size={14} /> Upload past paper
                    </button>
                  }
                />
              ) : (
                <div className="source-list">
                  {pastPaperSources.map((s) => (
                    <div key={s.id} className="source-item">
                      <span className="source-icon">
                        <FileText size={17} />
                      </span>
                      <div className="source-body">
                        <div className="source-name">{s.name}</div>
                        <div className="source-meta">
                          <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                          {s.pages ? <span>{s.pages} pages</span> : null}
                          {s.note ? <span className="muted">{s.note}</span> : null}
                        </div>
                        {s.status === 'processing' ? (
                          <div className="source-progress">
                            <Progress value={s.progress} tone="gold" height={4} />
                            <span>{s.progress}% · analysing recurring topics</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="muted small">
                Historic frequency is shown as context only, never as a prediction. No percentages are invented
                for papers that were not analysed.
              </p>
              <Link href="/planner" className="btn ghost full">
                Add a review block for weak topics
              </Link>
            </Card>

            <Card className="arena-cta">
              {boss ? <BossArt sigil={boss.sigil} color={course.color} size={110} /> : null}
              <h3 className="arena-cta-title">Turn revision into a battle</h3>
              <p className="muted small">
                {boss ? `${boss.name} · ${boss.designation}` : 'No guardian available for this course yet.'}
              </p>
              {boss ? (
                <Link href={`/arena/${course.id}`} className="btn primary full">
                  <Swords size={16} /> Enter the Arena
                </Link>
              ) : (
                <p className="muted small">Add a source so an instructor reference can be extracted.</p>
              )}
            </Card>
          </div>
        </div>
      ) : null}

      {tab === 'class' ? (
        <div className="grid g-2">
          <Card>
            <SectionHead
              title="Class resource library"
              sub={`${course.code} · restricted to verified enrollment.`}
              action={<Badge tone="emerald">Class only</Badge>}
            />
            {course.classLibrary.length === 0 ? (
              <EmptyState title="No approved material yet" body="Contribute a summary to start the class library." />
            ) : (
              <div className="library-list">
                {course.classLibrary.map((lib) => (
                  <div key={lib.id} className="library-row">
                    <span className="library-icon" style={{ color: course.color }}>
                      <BookOpen size={16} />
                    </span>
                    <div>
                      <div className="library-name">{lib.name}</div>
                      <div className="library-meta">
                        {lib.type} · {lib.contributor}
                      </div>
                    </div>
                    <Badge tone="emerald">Approved</Badge>
                  </div>
                ))}
              </div>
            )}
            <div className="notice compact">
              <ShieldCheck size={15} />
              <div>
                Access is denied for other universities or classes. Demo shows only your own eligible library.
              </div>
            </div>
          </Card>

          <Card>
            <SectionHead
              title="Study rooms"
              sub="Real-time group study with Loop AI inside the room."
              action={
                <Link href="/rooms" className="link-btn">
                  All rooms <ArrowRight size={14} />
                </Link>
              }
            />
            <div className="room-list">
              {state.rooms
                .filter((r) => r.courseId === course.id)
                .map((r) => (
                  <Link key={r.id} href="/rooms" className="room-row">
                    <span className="room-icon">
                      <Users size={16} />
                    </span>
                    <div>
                      <div className="room-name">{r.name}</div>
                      <div className="room-meta">
                        {r.members}/{r.limit} members · {r.access} access · key {r.key}
                      </div>
                    </div>
                    {r.joined ? <Badge tone="emerald">Joined</Badge> : <Badge tone="slate">Open</Badge>}
                  </Link>
                ))}
              {state.rooms.filter((r) => r.courseId === course.id).length === 0 ? (
                <EmptyState
                  title="No study rooms yet"
                  body="Create one from the study rooms hub and invite verified classmates with a key."
                />
              ) : null}
            </div>
            <Link href="/rooms" className="btn primary full">
              <Users size={16} /> Open study rooms
            </Link>
          </Card>
        </div>
      ) : null}

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload a course source"
        sub="Demonstration ingestion — nothing is transmitted."
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setUploadOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn primary" onClick={submitUpload} disabled={!fileName.trim()}>
              Ingestion (demo)
            </button>
          </>
        }
      >
        <Field label="File name" hint="Use a real-looking name to see how citations render.">
          <input
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder={`${course.code.replace(' ', '')}_Lecture06.pdf`}
          />
        </Field>
        <div className="upload-drop">
          <Cloud size={20} />
          <div>
            <strong>PDF, PPTX, DOCX, TXT or images</strong>
            <p className="muted small">
              Live mode validates type and size, stores the file in a private bucket, then extracts, chunks and
              indexes it. This demo only records metadata locally.
            </p>
          </div>
        </div>
        <DemoNote>Max file size, virus scanning and OCR are enforced server-side in a live deployment.</DemoNote>
      </Modal>

      <Modal
        open={discoverOpen}
        onClose={() => setDiscoverOpen(false)}
        title="Discover web resources"
        sub="Demo results — clearly not a live search."
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setDiscoverOpen(false)}>
              Close
            </button>
            <button type="button" className="btn primary" onClick={submitDiscover} disabled={!webTopic.trim()}>
              Add selected resource
            </button>
          </>
        }
      >
        <Field label="Academic topic">
          <div className="input-with-icon">
            <Search size={15} />
            <input
              value={webTopic}
              onChange={(e) => setWebTopic(e.target.value)}
              placeholder="e.g. stereochemistry R/S assignment"
            />
          </div>
        </Field>
        <div className="discover-results">
          {[
            { name: 'OpenStax · Organic Chemistry', publisher: 'OpenStax (CC BY)', type: 'Open textbook', rel: '0.91' },
            { name: 'MIT OpenCourseWare · 5.12 Organic Chemistry', publisher: 'MIT OCW', type: 'Open courseware', rel: '0.86' },
            { name: 'Chemistry LibreTexts · Chirality', publisher: 'LibreTexts', type: 'Reference', rel: '0.82' },
          ].map((r) => (
            <div key={r.name} className="discover-item">
              <Globe2 size={16} />
              <div>
                <div className="discover-name">{r.name}</div>
                <div className="discover-meta">
                  {r.publisher} · {r.type} · relevance {r.rel}
                </div>
              </div>
              <Badge tone="slate">Demo</Badge>
            </div>
          ))}
        </div>
        <DemoNote>
          Live discovery requires a configured search provider. Results are never presented as live, and
          copyright/terms are respected.
        </DemoNote>
      </Modal>
    </div>
  );
}
