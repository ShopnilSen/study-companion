'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  Network,
  Plus,
  Search,
  Swords,
  Users,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { Badge, Card, DemoNote, Field, Modal, Progress, SectionHead, cn } from '@/components/ui';
import type { LearningGoal } from '@/lib/types';

const GOALS: Array<{ id: LearningGoal; label: string; hint: string }> = [
  { id: 'mastery', label: 'Complete mastery', hint: 'Beginner → advanced across the whole subject' },
  { id: 'exam', label: 'Exam preparation', hint: 'Prioritise the examinable core' },
  { id: 'coursework', label: 'Assignment / coursework', hint: 'Structured guidance to finish the deliverable' },
  { id: 'quick', label: 'Quick learning', hint: 'Selected concepts under time pressure' },
];

export default function CoursesPage() {
  const router = useRouter();
  const { state, createCourse } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subject: '',
    description: '',
    goal: 'exam' as LearningGoal,
    examDate: '',
    credits: 3,
  });

  const submit = () => {
    if (!form.title.trim() || !form.subject.trim()) return;
    const id = createCourse({
      title: form.title.trim(),
      subject: form.subject.trim(),
      description: form.description.trim() || 'Created in the course workspace.',
      goal: form.goal,
      examDate: form.examDate,
      credits: form.credits,
    });
    setOpen(false);
    setForm({ title: '', subject: '', description: '', goal: 'exam', examDate: '', credits: 3 });
    router.push(`/courses/${id}`);
  };

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1 className="page-title">Your courses</h1>
          <p className="page-sub">
            WS AI does not use a fixed catalog. Each workspace is built from the sources you provide — or
            discover — and adapts to your goal.
          </p>
        </div>
        <button type="button" className="btn primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> New course
        </button>
      </div>

      <div className="notice-row">
        <div className="notice">
          <Network size={16} />
          <div>
            <strong>Course-aware by design.</strong> Loop AI, the learning path and the Arena all read from the
            same indexed sources and cite them back.
          </div>
        </div>
        <Link href="/rooms" className="notice-link">
          <Users size={16} /> Browse class study rooms <ArrowRight size={14} />
        </Link>
      </div>

      <div className="course-grid">
        {state.courses.map((c) => {
          const lessons = c.modules.flatMap((m) => m.lessons);
          const done = lessons.filter((l) => l.completed).length;
          const next = lessons.find((l) => !l.completed);
          return (
            <Card key={c.id} className="course-card" as="article">
              <div className="course-accent" style={{ background: c.color }} aria-hidden />
              <div className="course-card-top">
                <div>
                  <div className="course-code" style={{ color: c.color }}>
                    {c.code}
                  </div>
                  <h2 className="course-title">{c.title}</h2>
                  <div className="course-meta">
                    {c.instructor.name} · {c.credits} credits · {c.semester}
                  </div>
                </div>
                <Badge tone="slate">{c.subject}</Badge>
              </div>

              <p className="course-desc">{c.description}</p>

              <div className="course-stats">
                <div>
                  <span>Path progress</span>
                  <strong>{lessons.length ? Math.round((done / lessons.length) * 100) : 0}%</strong>
                </div>
                <div>
                  <span>Mastery</span>
                  <strong>{c.mastery}%</strong>
                </div>
                <div>
                  <span>Sources</span>
                  <strong>{c.sources.length}</strong>
                </div>
              </div>
              <Progress value={lessons.length ? (done / lessons.length) * 100 : 0} tone="emerald" height={6} />

              <div className="course-exam">
                <span>
                  <GraduationCap size={13} /> {c.examDate}
                </span>
                <span>{c.examLabel}</span>
              </div>

              <div className="course-actions">
                <Link href={`/courses/${c.id}`} className="btn primary">
                  <BookOpen size={15} /> Open workspace
                </Link>
                {c.bossId ? (
                  <Link href={`/arena/${c.id}`} className="btn ghost" aria-label={`Arena for ${c.code}`}>
                    <Swords size={15} /> Arena
                  </Link>
                ) : null}
              </div>
              {next ? (
                <Link href={`/courses/${c.id}/lesson/${next.id}`} className="course-next">
                  <FileText size={13} /> Next: {next.title} <ArrowRight size={13} />
                </Link>
              ) : (
                <div className={cn('course-next', 'muted')}>
                  <FileText size={13} /> Learning path not generated yet
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Card>
        <SectionHead
          title="Shared class library"
          sub="Approved material from verified classmates. Restricted by university, program and class."
        />
        <div className="library-preview">
          {state.courses
            .flatMap((c) => c.classLibrary.map((lib) => ({ ...lib, course: c })))
            .slice(0, 4)
            .map((lib) => (
              <Link key={lib.id} href={`/courses/${lib.course.id}`} className="library-item">
                <span className="library-icon" style={{ color: lib.course.color }}>
                  <BookOpen size={16} />
                </span>
                <span>
                  <span className="library-name">{lib.name}</span>
                  <span className="library-meta">
                    {lib.course.code} · {lib.type} · {lib.contributor}
                  </span>
                </span>
                {lib.verified ? <Badge tone="emerald">Verified</Badge> : null}
              </Link>
            ))}
        </div>
        <div className="library-foot">
          <Search size={14} /> Search across the shared network is limited to courses you are enrolled in.
          Cross-class access is denied by policy and will be enforced server-side in live mode.
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create a course workspace"
        sub="You define the course. WS AI adapts to it — no catalog assumptions."
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={submit}
              disabled={!form.title.trim() || !form.subject.trim()}
            >
              Create course
            </button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Course title">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Database Systems"
            />
          </Field>
          <Field label="Academic subject">
            <input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Computer Science"
            />
          </Field>
          <Field label="Description" hint="What the course covers and what you need from it.">
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Relational modelling, SQL, transactions, indexing…"
            />
          </Field>
          <div className="form-two">
            <Field label="Exam date (optional)">
              <input
                type="date"
                value={form.examDate}
                onChange={(e) => setForm({ ...form, examDate: e.target.value })}
              />
            </Field>
            <Field label="Credits">
              <input
                type="number"
                min={1}
                max={12}
                value={form.credits}
                onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })}
              />
            </Field>
          </div>
          <Field label="Learning goal" hint="You can change this at any time in the workspace.">
            <div className="goal-grid">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={cn('goal-option', form.goal === g.id && 'active')}
                  onClick={() => setForm({ ...form, goal: g.id })}
                >
                  <span className="goal-label">{g.label}</span>
                  <span className="goal-hint">{g.hint}</span>
                </button>
              ))}
            </div>
          </Field>
        </div>
        <DemoNote>
          In this demonstration the new workspace persists locally. Source ingestion, curriculum generation and
          professor extraction are simulated with clearly labelled fixtures — no document is uploaded anywhere.
        </DemoNote>
      </Modal>
    </div>
  );
}
