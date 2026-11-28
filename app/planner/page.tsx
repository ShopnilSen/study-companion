'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BellOff,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { CONFLICT, DEMO_WEEK } from '@/lib/demo-data';
import { minutesLabel } from '@/lib/logic';
import { Badge, Card, Modal, Progress, SectionHead, cn } from '@/components/ui';
import type { AttendanceStatus } from '@/lib/types';

export default function PlannerPage() {
  const {
    state,
    resolveConflict,
    markAttendance,
    toggleTask,
    toggleMilestone,
    toggleAssignment,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const [view, setView] = useState<'week' | 'attendance' | 'tasks'>('week');
  const [conflictOpen, setConflictOpen] = useState(false);

  const absentSessions = state.sessions.filter((s) => state.attendance[s.id] === 'absent');
  const catchUps = state.tasks.filter((t) => t.kind === 'catchup');

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1 className="page-title">Planner</h1>
          <p className="page-sub">
            Week of {DEMO_WEEK.label} · timetable, attendance, assignments and the study blocks that make the
            week survivable.
          </p>
        </div>
        <div className="btn-row">
          <Link href="/ai" className="btn ghost">
            <Sparkles size={15} /> Ask for a replan
          </Link>
          <button type="button" className="btn primary" onClick={() => setView('tasks')}>
            <CalendarClock size={15} /> Review tasks
          </button>
        </div>
      </div>

      {!state.conflictResolved ? (
        <Card className="conflict-banner">
          <span className="conflict-icon">
            <AlertTriangle size={17} />
          </span>
          <div className="conflict-banner-copy">
            <strong>{CONFLICT.title}</strong>
            <span>Thursday 16:30 · CHM 201 Lab overlaps debate rehearsal · 1 recommended fix</span>
          </div>
          <Link href="/ai" className="btn ghost sm">
            <Sparkles size={13} /> Discuss in Loop AI
          </Link>
          <button type="button" className="btn primary sm" onClick={() => setConflictOpen(true)}>
            Review fix
          </button>
        </Card>
      ) : (
        <Card className="conflict-resolved">
          <CheckCircle2 size={18} />
          <div>
            <strong>Calendar collision resolved</strong>
            <p>{state.conflictChoice ? CONFLICT.outcomes[state.conflictChoice] : 'Thursday is sorted.'}</p>
          </div>
          <Link href="/ai" className="btn ghost sm">
            <Sparkles size={14} /> Ask for a variant
          </Link>
        </Card>
      )}

      <Modal
        open={conflictOpen}
        onClose={() => setConflictOpen(false)}
        title={CONFLICT.title}
        sub="Detailed conflict discussion lives in Loop AI. Confirm a fix here."
        wide
      >
        <p className="conflict-detail">{CONFLICT.detail}</p>
        <div className="conflict-slots">
          <span>
            <Clock size={13} /> CHM 201 Lab · Thu 16:00–18:00 · Science Hall 340
          </span>
          <span>
            <Clock size={13} /> Debate rehearsal · Thu 16:30–18:00 · Union 204
          </span>
        </div>
        <div className="conflict-options">
          {CONFLICT.options.map((o) => (
            <button
              key={o.id}
              type="button"
              className={cn('conflict-option', o.recommended && 'recommended')}
              onClick={() => {
                resolveConflict(o.id);
                setConflictOpen(false);
              }}
            >
              <span className="conflict-option-top">
                {o.label}
                {o.recommended ? <Badge tone="emerald">Recommended</Badge> : null}
              </span>
              <span className="conflict-option-desc">{o.desc}</span>
            </button>
          ))}
        </div>
        <Link href="/ai" className="btn ghost sm">
          <Sparkles size={13} /> Continue in Loop AI instead
        </Link>
      </Modal>

      <div className="tabs">
        {[
          { id: 'week' as const, label: 'Week', count: state.sessions.length + state.tasks.length },
          { id: 'attendance' as const, label: 'Attendance', count: absentSessions.length },
          { id: 'tasks' as const, label: 'Tasks & assignments', count: state.tasks.filter((t) => !t.done).length },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={cn('tab', view === t.id && 'active')}
            onClick={() => setView(t.id)}
          >
            {t.label} <em>{t.count}</em>
          </button>
        ))}
      </div>

      {view === 'week' ? (
        <Card className="week-card">
          <SectionHead
            title="Weekly schedule"
            sub="Classes and study blocks in one view. Study blocks are placed around fixed commitments."
            action={<Badge tone="emerald">{minutesLabel(state.tasks.reduce((s, t) => s + t.minutes, 0))} planned</Badge>}
          />
          <div className="week-grid">
            {DEMO_WEEK.days.map((d, i) => {
              const sessions = state.sessions.filter((s) => s.day === i);
              const tasks = state.tasks.filter((t) => t.day === i);
              return (
                <div key={d.short} className={cn('day-col', i === DEMO_WEEK.todayIndex && 'today')}>
                  <div className="day-head">
                    <span>{d.short}</span>
                    <strong>{d.num}</strong>
                  </div>
                  <div className="day-body">
                    {sessions.map((s) => {
                      const c = state.courses.find((x) => x.id === s.courseId);
                      const status = state.attendance[s.id];
                      return (
                        <div
                          key={s.id}
                          className={cn('day-event class', status === 'absent' && 'absent')}
                          style={{ borderLeftColor: c?.color ?? '#6b7772' }}
                        >
                          <span className="day-time">{s.start}</span>
                          <span className="day-title">{s.title}</span>
                          {s.title.toLowerCase().includes('midterm') ? <Badge tone="rose">Exam</Badge> : null}
                          {status === 'absent' ? <Badge tone="rose">Missed</Badge> : null}
                        </div>
                      );
                    })}
                    {tasks.map((t) => {
                      const c = state.courses.find((x) => x.id === t.courseId);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={cn('day-event task', t.done && 'done', t.kind === 'catchup' && 'catchup')}
                          style={{ borderLeftColor: c?.color ?? '#3FBF9A' }}
                          onClick={() => toggleTask(t.id)}
                        >
                          <span className="day-time">{t.start}</span>
                          <span className="day-title">{t.title}</span>
                          <span className="day-min">{t.minutes}m</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="week-legend">
            <span className="legend"><i className="swatch class" /> Class / exam</span>
            <span className="legend"><i className="swatch study" /> Study block</span>
            <span className="legend"><i className="swatch catchup" /> Catch-up</span>
            <span className="muted small">Click a study block to mark it complete.</span>
          </div>
        </Card>
      ) : null}

      {view === 'attendance' ? (
        <div className="grid g-2">
          <Card>
            <SectionHead
              title="Attendance"
              sub="Self-reported only. WS AI never assumes absence without your confirmation."
              action={<Badge tone="slate">No covert tracking</Badge>}
            />
            <div className="attendance-list">
              {state.sessions.map((s) => {
                const c = state.courses.find((x) => x.id === s.courseId);
                const status = (state.attendance[s.id] ?? 'upcoming') as AttendanceStatus;
                return (
                  <div key={s.id} className="attendance-row">
                    <div className="attendance-day">
                      {DEMO_WEEK.days[s.day]?.short} {DEMO_WEEK.days[s.day]?.num}
                      <em>{s.start}</em>
                    </div>
                    <div className="attendance-body">
                      <div className="attendance-title">{s.title}</div>
                      <div className="attendance-meta">
                        {c?.code ?? 'Activity'} · <MapPin size={11} /> {s.location}
                      </div>
                    </div>
                    <div className="attendance-actions">
                      {(['present', 'absent', 'canceled'] as AttendanceStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={cn('mini-btn', status === st && 'on')}
                          onClick={() => markAttendance(s.id, st)}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="stack">
            <Card>
              <SectionHead
                title="Missed-class recovery"
                sub="Built from approved class material, not invented lecture content."
              />
              {absentSessions.length === 0 ? (
                <p className="muted">No absences recorded. Nothing to recover.</p>
              ) : (
                <div className="recovery-list">
                  {absentSessions.map((s) => {
                    const c = state.courses.find((x) => x.id === s.courseId);
                    return (
                      <div key={s.id} className="recovery">
                        <Badge tone="rose">Missed</Badge>
                        <div>
                          <div className="recovery-title">{s.title}</div>
                          <div className="recovery-meta">
                            {DEMO_WEEK.days[s.day]?.long} {s.start} · {c?.code}
                          </div>
                        </div>
                        <div className="recovery-steps">
                          <span>1. Class library notes found</span>
                          <span>2. Summary generated</span>
                          <span>3. 25-minute catch-up added</span>
                          <span>4. Practice questions ready</span>
                        </div>
                        {catchUps.length > 0 ? (
                          <Link href={`/courses/${c?.id}`} className="btn ghost sm">
                            Open catch-up material <ArrowRight size={14} />
                          </Link>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="notice compact">
                <Users size={14} />
                <div>
                  If no approved material exists, WS AI says so and offers web discovery — it never invents
                  what the professor taught.
                </div>
              </div>
            </Card>

            <Card>
              <SectionHead title="Notifications" sub="In-app delivery in this demo. Scheduling is deterministic." action={<Badge tone="slate">{state.notifications.filter((n) => !n.read).length} unread</Badge>} />
              <div className="notif-list">
                {state.notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={cn('notif', !n.read && 'unread')}
                    onClick={() => markNotificationRead(n.id)}
                  >
                    <span className="notif-icon">
                      <Bell size={14} />
                    </span>
                    <span className="notif-body">
                      <span className="notif-title">{n.title}</span>
                      <span className="notif-text">{n.body}</span>
                      <span className="notif-at">{n.at}</span>
                    </span>
                    {!n.read ? <span className="notif-dot" /> : null}
                  </button>
                ))}
              </div>
              <div className="btn-row">
                <button type="button" className="btn ghost sm" onClick={markAllNotificationsRead}>
                  <BellOff size={14} /> Mark all read
                </button>
                <Link href="/profile" className="btn ghost sm">
                  Preferences
                </Link>
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {view === 'tasks' ? (
        <div className="grid g-2-1">
          <div className="stack">
            <Card>
              <SectionHead
                title="Planned study blocks"
                sub="Generated from deadlines, exam weight and your available time. Click to complete."
                action={
                  <Badge tone="gold">
                    {state.tasks.filter((t) => t.done).length}/{state.tasks.length} done
                  </Badge>
                }
              />
              <Progress
                value={(state.tasks.filter((t) => t.done).length / Math.max(1, state.tasks.length)) * 100}
                height={7}
              />
              {DEMO_WEEK.days.map((d, i) => {
                const tasks = state.tasks.filter((t) => t.day === i);
                if (tasks.length === 0) return null;
                return (
                  <div key={d.long} className="task-day">
                    <div className="task-day-head">
                      <strong>
                        {d.long} {d.num}
                      </strong>
                      <span>{minutesLabel(tasks.reduce((s, t) => s + t.minutes, 0))}</span>
                    </div>
                    {tasks.map((t) => {
                      const c = state.courses.find((x) => x.id === t.courseId);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          className={cn('task-row', t.done && 'done')}
                          onClick={() => toggleTask(t.id)}
                        >
                          <span className={cn('check', t.done && 'on')}>
                            {t.done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                          </span>
                          <span className="task-text">
                            <span className="task-title">{t.title}</span>
                            <span className="task-meta">
                              {t.start}–{t.end} · {c?.code ?? 'General'} · {t.kind}
                            </span>
                          </span>
                          <span className="task-dot" style={{ background: c?.color ?? '#3FBF9A' }} />
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </Card>

            <Card>
              <SectionHead title="Assignments" sub="Milestones extracted from each brief." />
              <div className="assignment-list">
                {state.assignments.map((a) => {
                  const c = state.courses.find((x) => x.id === a.courseId);
                  return (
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
                            {c?.code} · due {a.dueLabel} · {minutesLabel(a.minutes)} · {a.detail}
                          </div>
                        </div>
                        <Badge tone={a.status === 'done' ? 'emerald' : a.dueOrder <= 2 ? 'rose' : 'slate'}>
                          {a.status === 'done' ? 'Submitted' : a.dueLabel}
                        </Badge>
                      </div>
                      <div className="milestones">
                        {a.milestones.map((m, i) => (
                          <button
                            key={m.label}
                            type="button"
                            className={cn('milestone', m.done && 'done')}
                            onClick={() => toggleMilestone(a.id, i)}
                          >
                            {m.done ? <CheckCircle2 size={14} /> : <Circle size={14} />} {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="stack">
            <Card>
              <SectionHead title="Week feasibility" sub="Planned load versus realistic capacity." />
              {[
                ['Planned', minutesLabel(state.tasks.reduce((s, t) => s + t.minutes, 0))],
                ['Completed', minutesLabel(state.tasks.filter((t) => t.done).reduce((s, t) => s + t.minutes, 0))],
                [
                  'Remaining',
                  minutesLabel(state.tasks.filter((t) => !t.done).reduce((s, t) => s + t.minutes, 0)),
                ],
              ].map(([label, value]) => (
                <div key={label} className="feas-row">
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
              <div className="feas-bar">
                <Progress
                  value={(state.tasks.filter((t) => t.done).length / Math.max(1, state.tasks.length)) * 100}
                  tone="gold"
                  height={7}
                />
              </div>
              <p className="muted small">
                Capacity is three focused hours per day across five days. If the plan exceeds it, Loop AI will
                tell you what to cut instead of silently overloading you.
              </p>
            </Card>

            <Card>
              <SectionHead title="Exam countdown" />
              {state.courses
                .slice()
                .sort((a, b) => a.examDate.localeCompare(b.examDate))
                .slice(0, 3)
                .map((c) => (
                  <div key={c.id} className="countdown-row">
                    <span className="context-dot" style={{ background: c.color }} />
                    <div>
                      <div className="countdown-name">{c.title}</div>
                      <div className="countdown-meta">{c.examDate}</div>
                    </div>
                    <Badge tone="amber">{c.examLabel.split('·')[0]}</Badge>
                  </div>
                ))}
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
