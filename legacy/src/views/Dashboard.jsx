import React from 'react';
import { useApp } from '../store.jsx';
import { Icon, Ring, Bar, Chip, CourseTag, CourseDot, SectionHead, formatMinutes } from '../ui.jsx';
import { COURSES, DEMO, EVENTS, EXAM, INSIGHT_FREE_WINDOW, TODAY_INDEX, DAYS } from '../data.js';

const URGENCY = {
  critical: { label: 'Due in 1d', tone: 'danger' },
  high: { label: 'Due in 2d', tone: 'warn' },
  medium: { label: 'Due in 4d', tone: 'neutral' },
  low: { label: 'Due in 6d', tone: 'neutral' },
};

function PageHead() {
  const { state, dispatch } = useApp();
  const active = state.planStatus === 'active';

  return (
    <div className="page-head">
      <div>
        <p className="eyebrow">{DEMO.dateLong} · 09:42</p>
        <h1>Good morning, Maya.</h1>
        <p className="page-sub">Here is the honest version of your week — and what actually needs you.</p>
      </div>
      <div className="head-actions">
        {active ? (
          <button type="button" className="btn btn-primary" onClick={() => dispatch({ type: 'nav', view: 'plan' })}>
            <Icon name="calendar" size={15} /> View plan
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => dispatch({ type: 'nav', view: 'plan', autoRun: true })}
          >
            <Icon name="wand" size={15} /> Build my plan
          </button>
        )}
      </div>
    </div>
  );
}

function InsightStrip() {
  const { state, dispatch, readiness, nextBlock, plannedMinutes } = useApp();
  const active = state.planStatus === 'active';

  return (
    <div className={`insight-strip ${active ? 'calm' : ''}`}>
      <div className="orb orb-sm"><Icon name="spark" size={13} /></div>
      <p>
        {active ? (
          <>
            <strong>Plan is live.</strong> {formatMinutes(plannedMinutes)} of study time protected. Next:{' '}
            {nextBlock ? `${nextBlock.title} at ${nextBlock.start}` : 'everything scheduled is done'}.
          </>
        ) : (
          <>
            <strong>One real conflict, not a lost week.</strong> I found 4h 05m of usable study time before Friday and a
            Thursday double-booking. Chem readiness is {readiness}% — let’s sequence it properly.
          </>
        )}
      </p>
      <button
        type="button"
        className="strip-action"
        onClick={() =>
          active
            ? dispatch({ type: 'nav', view: 'focus' })
            : dispatch({ type: 'nav', view: 'plan', autoRun: true })
        }
      >
        {active ? 'Start a session' : 'Sort my week'} <Icon name="arrowRight" size={13} />
      </button>
    </div>
  );
}

function StatCard({ label, children, foot, accent }) {
  return (
    <div className={`card stat-card ${accent ? 'stat-accent' : ''}`}>
      <p className="stat-label">{label}</p>
      {children}
      <p className="stat-foot">{foot}</p>
    </div>
  );
}

function Stats() {
  const { readiness, focusMinutes, focusGoal, tasksDone, tasksTotal, state } = useApp();
  const next = state.assignments
    .filter((a) => a.status !== 'done')
    .sort((a, b) => a.dueOrder - b.dueOrder)[0];
  const nextCourse = next ? COURSES[next.courseId] : null;

  return (
    <div className="stats-grid">
      <StatCard label="Chem midterm readiness" foot="2 weak topics · 35% weight">
        <div className="stat-flex">
          <Ring value={readiness} size={62} stroke={6} color="#6E5BD8" track="#EEEBF9">
            <span className="ring-value">{readiness}<em>%</em></span>
          </Ring>
          <div>
            <p className="stat-big">{readiness < 50 ? 'Needs work' : readiness < 75 ? 'On track' : 'Exam ready'}</p>
            <p className="stat-mini">Midterm Fri · 09:00</p>
          </div>
        </div>
      </StatCard>

      <StatCard label="Focus time today" foot={focusMinutes >= focusGoal ? 'Daily goal reached' : `${focusGoal - focusMinutes} min left in today’s goal`}>
        <div className="stat-big-row">
          <span className="stat-big">{focusMinutes}</span>
          <span className="stat-unit">/ {focusGoal} min</span>
        </div>
        <Bar value={(focusMinutes / focusGoal) * 100} color="#5A66F2" height={7} />
      </StatCard>

      <StatCard label="Tasks completed" foot={state.planStatus === 'active' ? 'Assignments + plan blocks' : '4 assignments this week'}>
        <div className="stat-big-row">
          <span className="stat-big">{tasksDone}</span>
          <span className="stat-unit">of {tasksTotal}</span>
        </div>
        <Bar value={tasksTotal ? (tasksDone / tasksTotal) * 100 : 0} color="#0E8A68" height={7} />
      </StatCard>

      <StatCard
        label="Next deadline"
        foot={next ? `${nextCourse.code} · ${formatMinutes(next.estMinutes)} of work` : 'No open assignments left'}
        accent
      >
        <div className="stat-deadline">
          <span className="stat-big">{next ? next.dueIn : 'Clear'}</span>
          {next ? (
            <Chip tone={URGENCY[next.urgency].tone}>{next.dueLabel}</Chip>
          ) : (
            <Chip tone="success">All submitted</Chip>
          )}
        </div>
        <p className="stat-mini">{next ? next.short : 'You are caught up'}</p>
      </StatCard>
    </div>
  );
}

function ScheduleRow({ item, onStart, onToggle }) {
  const isStudy = item.type === 'study';
  const course = COURSES[item.courseId];
  const done = item.done;

  return (
    <div className={`tl-row ${isStudy ? 'tl-study' : ''} ${done ? 'tl-done' : ''}`}>
      <div className="tl-time">
        <span>{item.start}</span>
        <small>{item.end}</small>
      </div>
      <div className="tl-rail">
        <span
          className="tl-dot"
          style={{ background: isStudy ? '#5A66F2' : course ? course.color : '#9A9DA6' }}
        />
      </div>
      <div className="tl-card">
        <div className="tl-top">
          <div className="tl-title">
            {isStudy ? <Icon name="spark" size={12} className="tl-spark" /> : null}
            <strong>{item.title}</strong>
          </div>
          {isStudy ? (
            <button type="button" className={`mini-check ${done ? 'on' : ''}`} onClick={() => onToggle(item.id)} aria-label="Toggle block complete">
              {done ? <Icon name="check" size={11} strokeWidth={2.6} /> : null}
            </button>
          ) : (
            <span className={`tl-kind kind-${item.kind}`}>
              {item.kind === 'exam' ? 'Exam' : item.kind === 'lab' ? 'Lab' : item.kind === 'work' ? 'Work' : item.kind === 'club' ? 'Club' : 'Class'}
            </span>
          )}
        </div>
        <div className="tl-meta">
          {course ? <CourseTag courseId={item.courseId} /> : <span className="tl-meta-plain">Personal</span>}
          <span className="tl-loc">{item.location}</span>
          {isStudy ? <span className="tl-min">{formatMinutes(item.minutes)}</span> : null}
        </div>
        {isStudy && !done ? (
          <button type="button" className="tl-start" onClick={() => onStart(item.id)}>
            <Icon name="play" size={10} /> Start
          </button>
        ) : null}
      </div>
    </div>
  );
}

function TodayCard() {
  const { state, dispatch, blocks } = useApp();
  const active = state.planStatus === 'active';

  const items = [
    ...EVENTS.filter((e) => e.day === TODAY_INDEX).map((e) => ({ ...e, type: 'event' })),
    ...(active ? blocks.filter((b) => b.day === TODAY_INDEX).map((b) => ({ ...b, type: 'study' })) : []),
  ].sort((a, b) => a.start.localeCompare(b.start));

  return (
    <section className="card sched-card">
      <SectionHead
        title="Today"
        hint={`${DEMO.dateShort} · ${items.length} things on your calendar`}
        action={<Chip tone="accent" icon="clock">Now · 09:42</Chip>}
      />
      <div className="timeline">
        {items.map((item) => (
          <ScheduleRow
            key={`${item.type}-${item.id}`}
            item={item}
            onStart={(id) =>
              dispatch({
                type: 'nav',
                view: 'focus',
                focusTarget: { kind: 'block', id },
              })
            }
            onToggle={(id) => dispatch({ type: 'block/toggle', id })}
          />
        ))}
        {!active ? (
          <div className="tl-gap">
            <Icon name="spark" size={14} />
            <div>
              <strong>20:00 – 23:00 is unscheduled</strong>
              <small>2h 30m of usable time before Thursday. Want me to place it?</small>
            </div>
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => dispatch({ type: 'nav', view: 'plan', autoRun: true })}>
              Fill it
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function AssignmentsCard() {
  const { state, dispatch } = useApp();
  const open = state.assignments.filter((a) => a.status !== 'done');
  const done = state.assignments.filter((a) => a.status === 'done');
  const ordered = [...open, ...done];

  return (
    <section className="card assign-card">
      <SectionHead
        title="Assignments"
        hint={`${open.length} open · ${formatMinutes(open.reduce((s, a) => s + a.estMinutes, 0))} of work`}
        action={<button type="button" className="link-btn" onClick={() => dispatch({ type: 'nav', view: 'plan' })}>See plan <Icon name="chevronRight" size={12} /></button>}
      />
      <div className="assign-list">
        {ordered.map((a) => {
          const isDone = a.status === 'done';
          const course = COURSES[a.courseId];
          return (
            <div className={`assign-row ${isDone ? 'done' : ''}`} key={a.id}>
              <button
                type="button"
                className={`assign-check ${isDone ? 'on' : ''}`}
                onClick={() => dispatch({ type: 'assignment/toggle', id: a.id })}
                aria-label={isDone ? 'Mark as open' : 'Mark as submitted'}
              >
                {isDone ? <Icon name="check" size={12} strokeWidth={2.8} /> : null}
              </button>
              <div className="assign-main">
                <div className="assign-title">{a.title}</div>
                <div className="assign-meta">
                  <span className="assign-course">
                    <CourseDot courseId={a.courseId} size={7} /> {course.code}
                  </span>
                  <span>{a.detail}</span>
                </div>
              </div>
              <div className="assign-right">
                <span className="assign-due">
                  <Icon name="clock" size={12} /> {a.dueLabel}
                </span>
                <Chip tone={URGENCY[a.urgency].tone}>{a.dueIn}</Chip>
              </div>
              {!isDone ? (
                <button
                  type="button"
                  className="assign-focus"
                  onClick={() =>
                    dispatch({ type: 'nav', view: 'focus', focusTarget: { kind: 'assignment', id: a.id } })
                  }
                >
                  <Icon name="play" size={9} /> Focus
                </button>
              ) : (
                <span className="assign-done-tag">Submitted</span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ExamCard() {
  const { readiness, dispatch } = useApp();
  const weak = EXAM.topics.filter((t) => t.level === 'weak').length;

  return (
    <section className="exam-card">
      <div className="exam-top">
        <span className="exam-eyebrow"><span className="pulse-dot" /> Upcoming exam</span>
        <span className="exam-chip">35% of grade</span>
      </div>
      <h2>{EXAM.title}</h2>
      <p className="exam-sub">{EXAM.subtitle}</p>

      <div className="exam-count">
        <span className="exam-count-num">2d 04h</span>
        <span className="exam-count-label">until Fri, Nov 28 · 09:00</span>
      </div>

      <div className="exam-ready">
        <div className="exam-ready-row">
          <span>Readiness</span>
          <strong>{readiness}%</strong>
        </div>
        <Bar value={readiness} color="#8C96FF" track="rgba(255,255,255,.12)" height={6} />
        <div className="exam-topics">
          {EXAM.topics.map((t) => (
            <span key={t.name} className={`topic topic-${t.level}`}>
              <span className="topic-dot" /> {t.name}
            </span>
          ))}
        </div>
      </div>

      <div className="exam-foot">
        <span>{weak} weak topics · 2 days</span>
        <button type="button" className="exam-btn" onClick={() => dispatch({ type: 'nav', view: 'notes' })}>
          <Icon name="book" size={13} /> Open Chem kit
        </button>
      </div>
    </section>
  );
}

function InsightsCard() {
  const { state, dispatch, conflictOpen, readiness, nextBlock, plannedMinutes } = useApp();
  const rawNotes = Object.values(state.notes).filter((n) => !n.organized).length;

  return (
    <section className="card insights-card">
      <SectionHead
        title="What I noticed"
        hint="Grounded in your calendar and syllabi"
        action={<span className="ai-tag"><Icon name="spark" size={11} /> AI</span>}
      />
      <div className="insight-list">
        <div className={`insight-row ${conflictOpen ? 'insight-warn' : 'insight-ok'}`}>
          <span className="insight-icon"><Icon name={conflictOpen ? 'alert' : 'check'} size={14} /></span>
          <div>
            <strong>{conflictOpen ? 'Thursday double-booking' : 'Thursday is fixed'}</strong>
            <p>
              {conflictOpen
                ? 'Lab (16:00) and debate rehearsal (16:30) overlap by 90 min.'
                : state.conflictResolution === 'move'
                ? 'Rehearsal moved to 18:30 — your Chem block at 20:15 is safe.'
                : 'Conflict cleared and the plan still holds.'}
            </p>
          </div>
          <button type="button" className="link-btn" onClick={() => dispatch({ type: 'nav', view: 'plan' })}>
            {conflictOpen ? 'Fix' : 'View'}
          </button>
        </div>

        <div className="insight-row">
          <span className="insight-icon insight-icon-ai"><Icon name="wand" size={14} /></span>
          <div>
            <strong>{state.planStatus === 'active' ? `${formatMinutes(plannedMinutes)} protected` : 'No study blocks scheduled'}</strong>
            <p>
              {state.planStatus === 'active'
                ? nextBlock
                  ? `Next: ${nextBlock.title} · ${nextBlock.start}`
                  : 'Every planned block is complete. Well done.'
                : 'Your evenings are open. I can place Chem prep and writing around your shifts.'}
            </p>
          </div>
          <button
            type="button"
            className="link-btn"
            onClick={() =>
              state.planStatus === 'active'
                ? dispatch({ type: 'nav', view: 'focus' })
                : dispatch({ type: 'nav', view: 'plan', autoRun: true })
            }
          >
            {state.planStatus === 'active' ? 'Focus' : 'Plan'}
          </button>
        </div>

        <div className="insight-row">
          <span className="insight-icon insight-icon-note"><Icon name="layers" size={14} /></span>
          <div>
            <strong>{rawNotes} raw note{rawNotes === 1 ? '' : 's'} to organize</strong>
            <p>Chem readiness is {readiness}%. Turn the messy chapter 6 note into cards and practice.</p>
          </div>
          <button type="button" className="link-btn" onClick={() => dispatch({ type: 'nav', view: 'notes' })}>
            Build kit
          </button>
        </div>

        <div className="insight-row insight-quiet">
          <span className="insight-icon"><Icon name="clock" size={14} /></span>
          <div>
            <strong>{INSIGHT_FREE_WINDOW.title}</strong>
            <p>Shift ends at 20:00. Tonight is the only free block before Thursday.</p>
          </div>
          <button type="button" className="link-btn" onClick={() => dispatch({ type: 'nav', view: 'plan' })}>
            Use it
          </button>
        </div>
      </div>
    </section>
  );
}

function WeekLoad() {
  const { state, blocks } = useApp();
  const max = 480;

  const data = DAYS.map((d, i) => {
    const fixed = EVENTS.filter((e) => e.day === i).reduce((s, e) => {
      const [sh, sm] = e.start.split(':').map(Number);
      const [eh, em] = e.end.split(':').map(Number);
      return s + (eh * 60 + em - (sh * 60 + sm));
    }, 0);
    const planned =
      state.planStatus === 'active'
        ? blocks.filter((b) => b.day === i).reduce((s, b) => s + b.minutes, 0)
        : 0;
    return { ...d, fixed, planned };
  });

  return (
    <section className="card weekload">
      <SectionHead
        title="Weekly load"
        hint="Fixed commitments vs. protected study"
        action={
          <span className="legend">
            <span><i className="legend-fixed" /> Fixed</span>
            <span><i className="legend-plan" /> Study</span>
          </span>
        }
      />
      <div className="load-chart">
        {data.map((d, i) => (
          <div className={`load-col ${i === TODAY_INDEX ? 'today' : ''}`} key={d.short}>
            <div className="load-stack">
              <div className="load-bar-fixed" style={{ height: `${(d.fixed / max) * 100}%` }} />
              <div className="load-bar-plan" style={{ height: `${(d.planned / max) * 100}%` }} />
            </div>
            <span className="load-day">{d.short}</span>
            <span className="load-min">{formatMinutes(d.fixed + d.planned)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Dashboard() {
  return (
    <div className="page">
      <PageHead />
      <InsightStrip />
      <Stats />
      <div className="dash-grid">
        <div className="dash-left">
          <TodayCard />
          <AssignmentsCard />
        </div>
        <div className="dash-right">
          <ExamCard />
          <InsightsCard />
          <WeekLoad />
        </div>
      </div>
    </div>
  );
}
