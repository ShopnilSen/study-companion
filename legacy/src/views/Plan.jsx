import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../store.jsx';
import { Icon, Ring, Bar, Chip, CourseDot, SectionHead, formatMinutes, toMinutes } from '../ui.jsx';
import { CONFLICT, COURSES, DAYS, EVENTS, PLANS, PRIORITIES, REASONING_STEPS, TODAY_INDEX } from '../data.js';

const HOUR_START = 7;
const HOUR_END = 23;
const PX_PER_HOUR = 40;

// Survives remounts so a live demo jumps to the planner only once per request.
let autoRunHandled = 0;

const EVENT_STYLE = {
  class: { bg: '#F4F4EF', border: '#D8D7CF', text: '#3F424B' },
  lab: { bg: '#EFECFF', border: '#6E5BD8', text: '#3A2E86' },
  exam: { bg: '#221F3E', border: '#6E5BD8', text: '#FFFFFF' },
  club: { bg: '#FBF1E2', border: '#C58A2C', text: '#6B4A12' },
  work: { bg: '#EDF0F4', border: '#6D7A8C', text: '#3D4756' },
};

function PageHead({ onRebuild }) {
  const { state } = useApp();
  const status = state.planStatus;
  const label = status === 'active' ? 'Plan active' : status === 'draft' ? 'Draft plan' : 'No plan yet';

  return (
    <div className="page-head">
      <div>
        <p className="eyebrow">AI study planner</p>
        <h1>Turn this week into a plan.</h1>
        <p className="page-sub">
          Ranked by urgency and grade weight, then fitted around classes, shifts, and your actual energy.
        </p>
      </div>
      <div className="head-actions">
        <Chip tone={status === 'active' ? 'success' : status === 'draft' ? 'accent' : 'neutral'} icon={status === 'active' ? 'check' : 'spark'}>
          {label}
        </Chip>
        {status !== 'empty' ? (
          <button type="button" className="btn btn-ghost" onClick={onRebuild}>
            <Icon name="rotate" size={14} /> Rebuild
          </button>
        ) : null}
      </div>
    </div>
  );
}

function WeekGrid() {
  const { state, blocks } = useApp();
  const hours = [];
  for (let h = HOUR_START; h <= HOUR_END; h += 1) hours.push(h);
  const totalH = (HOUR_END - HOUR_START) * PX_PER_HOUR;

  const events = EVENTS.map((e) => {
    if (e.id === 'ev-debate-thu' && state.conflictResolution === 'move') {
      return { ...e, start: '18:30', end: '20:00', moved: true };
    }
    return e;
  });

  const showPlan = state.planStatus !== 'empty';

  return (
    <section className="card week-card">
      <SectionHead
        title="This week"
        hint="Nov 24 – 30 · classes, shifts, clubs"
        action={
          <div className="wg-legend">
            <span><i className="lg-dot" style={{ background: '#6E5BD8' }} /> Course</span>
            <span><i className="lg-dot" style={{ background: '#C58A2C' }} /> Club</span>
            <span><i className="lg-dot" style={{ background: '#5A66F2' }} /> AI block</span>
            {state.conflictResolution === null ? (
              <span className="wg-conflict"><Icon name="alert" size={11} /> 1 conflict</span>
            ) : null}
          </div>
        }
      />
      <div className="weekgrid-scroll">
        <div className="weekgrid">
          <div className="wg-head">
            <div className="wg-gutter" />
            {DAYS.map((d, i) => (
              <div className={`wg-day ${i === TODAY_INDEX ? 'today' : ''}`} key={d.short}>
                <span>{d.short}</span>
                <strong>{d.num}</strong>
              </div>
            ))}
          </div>
          <div className="wg-body" style={{ height: totalH }}>
            <div className="wg-gutter">
              {hours.map((h) => (
                <span key={h} className="wg-hour" style={{ top: (h - HOUR_START) * PX_PER_HOUR }}>
                  {String(h).padStart(2, '0')}:00
                </span>
              ))}
            </div>
            {DAYS.map((d, i) => {
              const dayEvents = events.filter((e) => e.day === i);
              const dayBlocks = showPlan ? blocks.filter((b) => b.day === i) : [];
              return (
                <div className={`wg-col ${i === TODAY_INDEX ? 'today' : ''}`} key={d.short}>
                  <div className="wg-lines" />
                  {dayEvents.map((e) => {
                    const style = EVENT_STYLE[e.kind] || EVENT_STYLE.class;
                    const top = ((toMinutes(e.start) - HOUR_START * 60) / 60) * PX_PER_HOUR;
                    const height = Math.max(20, ((toMinutes(e.end) - toMinutes(e.start)) / 60) * PX_PER_HOUR - 3);
                    const isConflict = e.id === 'ev-debate-thu' && state.conflictResolution === null;
                    return (
                      <div
                        key={e.id}
                        className={`wg-event ${isConflict ? 'is-conflict' : ''} ${e.moved ? 'is-moved' : ''}`}
                        style={{
                          top,
                          height,
                          background: style.bg,
                          borderLeftColor: style.border,
                          color: style.text,
                        }}
                        title={`${e.title} · ${e.start}–${e.end} · ${e.location}`}
                      >
                        <strong>{e.title}</strong>
                        <span>{e.start} · {e.location}</span>
                        {isConflict ? <em className="wg-badge">!</em> : null}
                        {e.moved ? <em className="wg-moved">moved</em> : null}
                      </div>
                    );
                  })}
                  {dayBlocks.map((b) => {
                    const course = COURSES[b.courseId];
                    const top = ((toMinutes(b.start) - HOUR_START * 60) / 60) * PX_PER_HOUR;
                    const height = Math.max(18, (b.minutes / 60) * PX_PER_HOUR - 2);
                    return (
                      <div
                        key={b.id}
                        className={`wg-event wg-plan ${state.planStatus === 'active' ? 'live' : 'draft'} ${b.done ? 'done' : ''}`}
                        style={{
                          top,
                          height,
                          borderLeftColor: course.color,
                          background: course.tint,
                          color: '#2A2C36',
                        }}
                        title={`${b.title} · ${b.start}–${b.end}`}
                      >
                        <strong>{b.title}</strong>
                        <span>{b.start} · {formatMinutes(b.minutes)}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function EmptyPlan({ onBuild }) {
  return (
    <section className="card empty-plan">
      <div className="empty-orb"><Icon name="spark" size={22} /></div>
      <h2>I can turn this week into a plan you can actually follow.</h2>
      <p>
        Four open assignments, 9h 20m of work, a midterm in two days, and one calendar collision. I’ll order it,
        protect the important parts, and leave Thursday breathing room.
      </p>
      <div className="empty-stats">
        <div><span>Workload</span><strong>9h 20m</strong><small>across 4 tasks</small></div>
        <div><span>Usable time</span><strong>4h 05m</strong><small>before Friday</small></div>
        <div><span>Conflict</span><strong>1</strong><small>Thu 16:30</small></div>
      </div>
      <div className="empty-actions">
        <button type="button" className="btn btn-primary" onClick={onBuild}>
          <Icon name="wand" size={15} /> Build my plan
        </button>
        <span className="empty-note">You can edit or remove any block after.</span>
      </div>
    </section>
  );
}

function Building({ step }) {
  return (
    <section className="card building-card">
      <div className="building-head">
        <div className="orb"><Icon name="spark" size={15} /></div>
        <div>
          <strong>Working through your week…</strong>
          <small>Ranking tasks · checking collisions · reserving blocks</small>
        </div>
        <span className="building-count">{Math.min(step + 1, 4)}/4</span>
      </div>
      <div className="building-steps">
        {REASONING_STEPS.map((s, i) => (
          <div key={s.label} className={`bstep ${i < step ? 'done' : i === step ? 'active' : ''}`}>
            <span className="bstep-dot">
              {i < step ? <Icon name="check" size={10} strokeWidth={3} /> : i === step ? <span className="spinner" /> : i + 1}
            </span>
            <div>
              <strong>{s.label}</strong>
              <small>{s.detail}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="skeleton-plan">
        {[84, 62, 74].map((w, i) => (
          <div className="sk-row" key={i}>
            <span className="sk-dot" />
            <span className="sk-line" style={{ width: `${w}%` }} />
            <span className="sk-pill" />
          </div>
        ))}
      </div>
    </section>
  );
}

function ConflictCard() {
  const { state, dispatch, conflictOpen } = useApp();
  const [choice, setChoice] = useState('move');

  if (!conflictOpen) {
    const chosen = CONFLICT.options.find((o) => o.id === state.conflictResolution);
    return (
      <section className="card conflict-card resolved">
        <span className="conflict-icon"><Icon name="check" size={15} /></span>
        <div className="conflict-main">
          <div className="conflict-title">
            <strong>Thursday conflict resolved</strong>
            <Chip tone="success">No overlap</Chip>
          </div>
          <p>{CONFLICT.outcomes[state.conflictResolution]}</p>
          <span className="conflict-choice">Applied: {chosen ? chosen.label : 'Calendar adjusted'}</span>
        </div>
      </section>
    );
  }

  return (
    <section className="card conflict-card">
      <div className="conflict-head">
        <span className="conflict-icon"><Icon name="alert" size={15} /></span>
        <div>
          <div className="conflict-title">
            <strong>{CONFLICT.title}</strong>
            <Chip tone="danger">90 min overlap</Chip>
          </div>
          <p>{CONFLICT.detail}</p>
        </div>
      </div>
      <div className="conflict-options">
        {CONFLICT.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`conflict-opt ${choice === opt.id ? 'selected' : ''}`}
            onClick={() => setChoice(opt.id)}
          >
            <span className="radio">{choice === opt.id ? <span className="radio-fill" /> : null}</span>
            <span className="conflict-opt-copy">
              <span className="conflict-opt-top">
                {opt.label}
                {opt.recommended ? <Chip tone="accent">Recommended</Chip> : null}
              </span>
              <small>{opt.desc}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="conflict-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => dispatch({ type: 'conflict/resolve', option: choice })}>
          <Icon name="calendar" size={13} /> Apply fix
        </button>
        <span>Keeps both commitments · no new conflicts</span>
      </div>
    </section>
  );
}

function PlanBlocks() {
  const { state, dispatch } = useApp();
  const active = state.planStatus === 'active';
  const grouped = [2, 3, 4].map((day) => ({
    day,
    info: DAYS[day],
    list: state.blocks.filter((b) => b.day === day),
  }));

  return (
    <section className="card plan-blocks">
      <SectionHead
        title={active ? 'Your active plan' : 'Proposed plan'}
        hint={active ? 'Check off blocks as you finish them' : 'Remove anything that does not work — the plan recalculates'}
        action={<Chip tone={active ? 'success' : 'accent'} icon={active ? 'check' : 'wand'}>{active ? 'Live' : 'Draft'}</Chip>}
      />
      <div className="pb-days">
        {grouped.map(({ day, info, list }) => {
          if (list.length === 0) return null;
          const total = list.reduce((s, b) => s + b.minutes, 0);
          return (
            <div className="pb-day" key={day}>
              <div className="pb-day-head">
                <span className="pb-day-name">{info.long}</span>
                <span className="pb-day-date">Nov {info.num}</span>
                <span className="pb-day-total">{formatMinutes(total)}</span>
              </div>
              <div className="pb-list">
                {list.map((b) => {
                  const course = COURSES[b.courseId];
                  return (
                    <div className={`pb-row ${b.done ? 'done' : ''}`} key={b.id}>
                      {active ? (
                        <button
                          type="button"
                          className={`assign-check sm ${b.done ? 'on' : ''}`}
                          onClick={() => dispatch({ type: 'block/toggle', id: b.id })}
                          aria-label="Toggle complete"
                        >
                          {b.done ? <Icon name="check" size={11} strokeWidth={2.8} /> : null}
                        </button>
                      ) : (
                        <span className="pb-course-dot" style={{ background: course.color }} />
                      )}
                      <span className="pb-time">{b.start}</span>
                      <div className="pb-main">
                        <strong>{b.title}</strong>
                        <span>{course.code} · {b.note}</span>
                      </div>
                      <span className="pb-min">{b.minutes}m</span>
                      {!active ? (
                        <button
                          type="button"
                          className="pb-remove"
                          onClick={() => dispatch({ type: 'plan/remove', id: b.id })}
                          aria-label={`Remove ${b.title}`}
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {state.blocks.length === 0 ? (
          <div className="pb-empty">Every block removed. Rebuild to start again.</div>
        ) : null}
      </div>
    </section>
  );
}

function ReasoningCard({ step, building }) {
  const { state, dispatch } = useApp();
  return (
    <section className="card reason-card">
      <SectionHead title="How I got here" action={<span className="ai-tag"><Icon name="spark" size={11} /> AI</span>} />
      <div className="reason-list">
        {REASONING_STEPS.map((s, i) => {
          const done = !building && state.planStatus !== 'empty';
          const isDone = building ? i < step : done;
          const isActive = building && i === step;
          return (
            <div className={`reason-step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`} key={s.label}>
              <span className="reason-dot">
                {isDone ? <Icon name="check" size={10} strokeWidth={3} /> : isActive ? <span className="spinner dark" /> : i + 1}
              </span>
              <div>
                <strong>{s.label}</strong>
                <p>{s.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="reason-foot">
        <span>{state.planStatus === 'empty' ? 'Ready when you are' : 'Re-ran in 2.4s'}</span>
        <span>5 courses · 4 tasks · 1 exam</span>
      </div>
      {state.planStatus === 'empty' ? (
        <button type="button" className="btn btn-ai btn-sm reason-cta" onClick={() => dispatch({ type: 'nav', view: 'plan', autoRun: true })}>
          <Icon name="spark" size={14} /> Run the analysis
        </button>
      ) : null}
    </section>
  );
}

function PriorityCard() {
  return (
    <section className="card priority-card">
      <SectionHead title="Urgency × weight" hint="Higher is sooner and heavier" />
      <div className="matrix">
        <div className="matrix-grid">
          <div className="quad q-tl" />
          <div className="quad q-tr" />
          <div className="quad q-bl" />
          <div className="quad q-br" />
          {PRIORITIES.map((p) => {
            const left = 12 + (p.urgency / 10) * 72;
            const top = 88 - (p.importance / 10) * 72;
            return (
              <span
                key={p.id}
                className={`matrix-dot ${p.size}`}
                style={{ left: `${left}%`, top: `${top}%` }}
                title={`${p.label} · urgency ${p.urgency} · weight ${p.importance}`}
              >
                <span style={{ background: COURSES[p.courseId].color }} />
              </span>
            );
          })}
          <span className="matrix-label label-do">Do first</span>
          <span className="matrix-label label-plan">Schedule</span>
          <span className="matrix-label label-defer">Defer</span>
          <span className="matrix-label label-drop">Low value</span>
          <span className="axis axis-x">Urgency →</span>
          <span className="axis axis-y">Weight →</span>
        </div>
      </div>
      <div className="matrix-legend">
        {PRIORITIES.map((p) => (
          <span key={p.id}>
            <i style={{ background: COURSES[p.courseId].color }} />
            {COURSES[p.courseId].code}
          </span>
        ))}
      </div>
      <p className="matrix-note">
        <Icon name="spark" size={12} /> Chem wins on both axes. The essay is next because its deadline lands first.
      </p>
    </section>
  );
}

function CoverageCard() {
  const { state, dispatch } = useApp();
  const plan = PLANS[state.planVariant];
  const active = state.planStatus !== 'empty';
  const have = (key) => state.blocks.filter((b) => b.covered === key).reduce((s, b) => s + b.minutes, 0);
  const items = [
    { id: 'essay', courseId: 'eng', label: 'Essay draft', need: 150, have: have('essay'), color: COURSES.eng.color },
    { id: 'chem', courseId: 'chm', label: 'Chem midterm', need: 180, have: have('chem'), color: COURSES.chm.color },
    { id: 'cs', courseId: 'cs', label: 'CS project', need: 210, have: have('cs'), color: COURSES.cs.color },
  ];
  const minPct = Math.min(...items.map((it) => (it.have / it.need) * 100));
  const status =
    !active || state.blocks.length === 0
      ? { label: 'No plan', tone: 'neutral', note: plan.note }
      : minPct < 50
      ? { label: 'At risk', tone: 'danger', note: plan.note }
      : minPct < 85
      ? { label: 'Tight', tone: 'warn', note: plan.note }
      : { label: 'Covered', tone: 'success', note: plan.note };
  const removed = PLANS[state.planVariant].blocks.length - state.blocks.length;

  return (
    <section className="card coverage-card">
      <SectionHead
        title="Coverage"
        hint="Planned minutes vs. what each task needs"
        action={<Chip tone={status.tone}>{status.label}</Chip>}
      />
      {!active ? (
        <div className="coverage-empty">
          <p>Run the planner to see how much of each task actually fits.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => dispatch({ type: 'nav', view: 'plan', autoRun: true })}>
            <Icon name="wand" size={13} /> Build plan
          </button>
        </div>
      ) : (
        <>
          <div className="coverage-list">
            {items.map((it) => {
              const pct = Math.min(100, (it.have / it.need) * 100);
              return (
                <div className="cov-row" key={it.id}>
                  <div className="cov-top">
                    <span><CourseDot courseId={it.courseId} /> {it.label}</span>
                    <strong className={pct < 60 ? 'low' : ''}>{Math.round(pct)}%</strong>
                  </div>
                  <Bar value={pct} color={pct < 60 ? '#C25557' : it.color} height={6} />
                  <small>{formatMinutes(it.have)} planned · {formatMinutes(it.need)} needed</small>
                </div>
              );
            })}
          </div>
          <div className={`feas-note ${minPct >= 85 ? '' : 'warn'}`}>
            <Icon name={minPct >= 85 ? 'check' : 'alert'} size={13} />
            <p>
              {removed > 0 ? `You removed ${removed} block${removed === 1 ? '' : 's'} — coverage recalculated. ` : ''}
              {status.note}
            </p>
          </div>
        </>
      )}
    </section>
  );
}

function PlanBar({ onApply }) {
  const { state, dispatch } = useApp();
  const plan = PLANS[state.planVariant];
  const active = state.planStatus === 'active';
  const done = state.blocks.filter((b) => b.done).length;
  const totalMinutes = state.blocks.reduce((s, b) => s + b.minutes, 0);
  const feasibility = plan.total ? Math.round((totalMinutes / plan.total) * plan.feasibility) : 0;

  return (
    <div className="plan-bar">
      <div className="plan-bar-left">
        <Ring value={feasibility} size={40} stroke={4.5} color={feasibility >= 80 ? '#0E8A68' : feasibility >= 55 ? '#C58A2C' : '#C25557'} track="#E9E9E3">
          <span className="plan-bar-pct">{feasibility}</span>
        </Ring>
        <div>
          <strong>{plan.label} · {formatMinutes(totalMinutes)}</strong>
          <small>{active ? `${done}/${state.blocks.length} blocks complete · plan live` : `${state.blocks.length} blocks · ${plan.tagline}`}</small>
        </div>
      </div>
      <div className="plan-bar-mid">
        {[
          { key: 'balanced', label: 'Balanced' },
          { key: 'lighter', label: 'Lighter' },
          { key: 'sprint', label: 'Exam sprint' },
        ].map((p) => (
          <button
            key={p.key}
            type="button"
            className={`seg ${state.planVariant === p.key ? 'on' : ''}`}
            onClick={() => dispatch({ type: 'plan/adjust', variant: p.key })}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="plan-bar-right">
        {active ? (
          <>
            <Chip tone="success" icon="check">Applied</Chip>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => dispatch({ type: 'nav', view: 'focus' })}>
              <Icon name="play" size={11} /> Start next session
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onApply} disabled={state.blocks.length === 0}>
            <Icon name="check" size={15} /> Apply plan
          </button>
        )}
      </div>
    </div>
  );
}

export default function Plan() {
  const { state, dispatch } = useApp();
  const [building, setBuilding] = useState(false);
  const [step, setStep] = useState(0);
  const buildingRef = useRef(false);

  const startBuild = (variant) => {
    if (buildingRef.current) return;
    buildingRef.current = true;
    setBuilding(true);
    setStep(0);
    const timers = [];
    [1, 2, 3].forEach((s, i) => {
      timers.push(setTimeout(() => setStep(s), 620 * (i + 1)));
    });
    timers.push(
      setTimeout(() => {
        dispatch({ type: 'plan/build', variant: variant || state.planVariant });
        setBuilding(false);
        buildingRef.current = false;
        setStep(4);
      }, 2600)
    );
  };

  useEffect(() => {
    if (state.planAutoRun > 0 && autoRunHandled !== state.planAutoRun) {
      autoRunHandled = state.planAutoRun;
      startBuild(state.planVariant);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.planAutoRun]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const hasPlan = state.planStatus !== 'empty';

  return (
    <div className="page plan-page">
      <PageHead onRebuild={() => startBuild(state.planVariant)} />
      <div className="plan-grid">
        <div className="plan-main">
          <WeekGrid />
          {building ? <Building step={step} /> : null}
          {!building && !hasPlan ? <EmptyPlan onBuild={() => startBuild(state.planVariant)} /> : null}
          {!building && hasPlan ? (
            <>
              <ConflictCard />
              <PlanBlocks />
            </>
          ) : null}
        </div>
        <aside className="plan-side">
          <ReasoningCard step={step} building={building} />
          {hasPlan ? <PriorityCard /> : null}
          <CoverageCard />
        </aside>
      </div>
      {hasPlan && !building ? (
        <PlanBar onApply={() => dispatch({ type: 'plan/apply' })} />
      ) : null}
    </div>
  );
}
