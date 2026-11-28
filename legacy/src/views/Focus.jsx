import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../store.jsx';
import { Icon, Ring, Bar, Chip, CourseDot, formatMinutes } from '../ui.jsx';
import { COURSES, DAYS, EXAM } from '../data.js';

const PRESETS = [25, 45, 60];

function timeLabel(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Focus() {
  const { state, dispatch, blocks, openAssignments, readiness, focusMinutes, focusGoal, streak } = useApp();
  const [preset, setPreset] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(null);
  const [value, setValue] = useState('free');
  const beforeRef = useRef(readiness);

  const blockOptions = blocks;
  const assignmentOptions = openAssignments;

  // Hydrate the selected task from the dashboard / planner.
  useEffect(() => {
    const ft = state.focusTarget;
    let next = null;
    if (ft && ft.kind === 'block') {
      const target = blocks.find((b) => b.id === ft.id);
      if (target && !target.done) next = `block:${target.id}`;
    } else if (ft && ft.kind === 'assignment') {
      const target = assignmentOptions.find((a) => a.id === ft.id);
      if (target) next = `assignment:${target.id}`;
    }
    if (!next) {
      const firstOpen = blocks.find((b) => !b.done);
      if (firstOpen) next = `block:${firstOpen.id}`;
      else if (assignmentOptions[0]) next = `assignment:${assignmentOptions[0].id}`;
      else next = 'free';
    }
    setValue(next);
    setFinished(null);
    setRunning(false);
    setLeft(preset * 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.focusTarget]);

  const selectedBlock = value.startsWith('block:') ? blocks.find((b) => b.id === value.slice(6)) : null;
  const selectedAssignment = value.startsWith('assignment:')
    ? assignmentOptions.find((a) => a.id === value.slice(11))
    : null;
  const courseId = selectedBlock ? selectedBlock.courseId : selectedAssignment ? selectedAssignment.courseId : null;
  const label = selectedBlock ? selectedBlock.title : selectedAssignment ? selectedAssignment.short : 'Free focus';
  const total = preset * 60;
  const elapsedPct = ((total - left) / total) * 100;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (left === 0 && running) {
      setRunning(false);
      logSession(preset, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, running]);

  const logSession = (minutes, full) => {
    dispatch({
      type: 'focus/log',
      minutes,
      blockId: selectedBlock ? selectedBlock.id : null,
      label,
      courseId,
    });
    setFinished({
      minutes,
      label,
      before: beforeRef.current,
      wasBlock: Boolean(selectedBlock),
      isChem: courseId === 'chm',
    });
    setLeft(preset * 60);
  };

  const start = () => {
    if (finished) {
      setFinished(null);
      setLeft(preset * 60);
    }
    beforeRef.current = readiness;
    if (left === 0) setLeft(preset * 60);
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setLeft(preset * 60);
    setFinished(null);
  };

  const choosePreset = (m) => {
    if (running) return;
    setPreset(m);
    setLeft(m * 60);
    setFinished(null);
  };

  const endEarly = () => {
    const spent = Math.max(1, Math.round((total - left) / 60));
    setRunning(false);
    logSession(spent, false);
  };

  const queue = blockOptions.filter((b) => b.day >= 2).slice(0, 6);
  const todaySessions = state.sessions;
  const nextOpen = blocks.find((b) => !b.done);

  const activeBlockCourse = selectedBlock ? COURSES[selectedBlock.courseId] : null;

  return (
    <div className="page focus-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Focus · deep work</p>
          <h1>One block. One thing.</h1>
          <p className="page-sub">
            {blocks.length === 0
              ? 'No plan yet — pick a task below and log a free session.'
              : nextOpen
              ? `Next in your plan: ${nextOpen.title} · ${nextOpen.minutes} min.`
              : 'No planned blocks left — a free session still counts.'}
          </p>
        </div>
        <div className="head-actions">
          <Chip tone="warn" icon="flame">{streak} day streak</Chip>
          <Chip tone={focusMinutes >= focusGoal ? 'success' : 'neutral'} icon="timer">
            {focusMinutes} / {focusGoal} min today
          </Chip>
        </div>
      </div>

      <div className="focus-shell">
        <div className="focus-top">
          <div className="focus-top-label">
            <span className="live-dot" /> {running ? 'Session in progress' : 'Focus room · ready'}
          </div>
          <button type="button" className="focus-skip" onClick={() => logSession(preset, true)}>
            Skip ahead · demo
          </button>
        </div>

        <div className="focus-grid">
          <div className="focus-left">
            <div className="focus-task">
              <label htmlFor="focus-task-select">Working on</label>
              <div className="select-wrap dark">
                <select
                  id="focus-task-select"
                  value={value}
                  onChange={(e) => {
                    if (running) return;
                    setValue(e.target.value);
                    setFinished(null);
                    setLeft(preset * 60);
                  }}
                  disabled={running}
                >
                  {blockOptions.map((b) => (
                    <option key={b.id} value={`block:${b.id}`}>
                      {DAYS[b.day].short} {b.start} · {b.title}{b.done ? ' ✓' : ''}
                    </option>
                  ))}
                  {assignmentOptions.map((a) => (
                    <option key={a.id} value={`assignment:${a.id}`}>
                      {COURSES[a.courseId].code} · {a.short}
                    </option>
                  ))}
                  <option value="free">Free focus — no linked task</option>
                </select>
                <Icon name="chevronDown" size={15} />
              </div>
            </div>

            <div className="timer-wrap">
              <Ring value={finished ? 100 : elapsedPct} size={286} stroke={9} color="#8C96FF" track="rgba(255,255,255,.14)">
                <div className="timer-center">
                  <span className="timer-time">{timeLabel(finished ? 0 : left)}</span>
                  <span className="timer-sub">{finished ? 'Session complete' : running ? 'Focusing' : 'Ready when you are'}</span>
                </div>
              </Ring>
              <div className="timer-glow" style={{ opacity: running ? 0.75 : 0.3, background: activeBlockCourse ? activeBlockCourse.color : '#5A66F2' }} />
            </div>

            <div className="preset-row">
              {PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`preset ${preset === m ? 'on' : ''}`}
                  onClick={() => choosePreset(m)}
                  disabled={running}
                >
                  {m} min
                </button>
              ))}
              <span className="preset-hint">{selectedBlock ? `Planned ${selectedBlock.minutes}m` : 'One focused block'}</span>
            </div>

            <div className="timer-controls">
              {running ? (
                <button type="button" className="btn-focus-main" onClick={() => setRunning(false)}>
                  <Icon name="pause" size={15} /> Pause
                </button>
              ) : (
                <button type="button" className="btn-focus-main" onClick={start}>
                  <Icon name="play" size={13} /> {left < total ? 'Resume' : finished ? 'Go again' : 'Start focus'}
                </button>
              )}
              <button type="button" className="btn-focus-ghost" onClick={reset} aria-label="Reset timer">
                <Icon name="rotate" size={15} />
              </button>
              {running ? (
                <button type="button" className="btn-focus-text" onClick={endEarly}>
                  End &amp; log
                </button>
              ) : null}
            </div>
            <p className="focus-note">
              {selectedBlock
                ? selectedBlock.note
                : selectedAssignment
                ? `${selectedAssignment.title} · ${selectedAssignment.detail}`
                : 'Phone in another room. One tab. The plan can wait 25 minutes.'}
            </p>
          </div>

          <div className="focus-right">
            <div className="focus-panel why">
              <div className="fp-head">
                <Icon name="spark" size={13} />
                <span>Why this now</span>
              </div>
              <p>
                {selectedBlock ? (
                  <>
                    {COURSES[selectedBlock.courseId].code} carries the closest high-stakes deadline.
                    {selectedBlock.covered === 'chem'
                      ? ` Your readiness is ${readiness}% with ${EXAM.topics.filter((t) => t.level === 'weak').length} weak topics — active recall beats re-reading.`
                      : ' Finishing this block removes the next decision from tomorrow.'}
                  </>
                ) : selectedAssignment ? (
                  <>
                    {selectedAssignment.short} is due {selectedAssignment.dueLabel} and needs about{' '}
                    {formatMinutes(selectedAssignment.estMinutes)}. Starting is the hardest part; a 25-minute dent is enough.
                  </>
                ) : (
                  'Free focus is still progress. Pick one concrete outcome before you start, and stop when the ring closes.'
                )}
              </p>
              <div className="why-actions">
                <button type="button" className="fp-action" onClick={() => dispatch({ type: 'assistant', open: true })}>
                  Ask why <Icon name="arrowUpRight" size={11} />
                </button>
                {selectedBlock ? (
                  <span className="fp-meta"><CourseDot courseId={selectedBlock.courseId} /> {COURSES[selectedBlock.courseId].code} · {selectedBlock.start}</span>
                ) : null}
              </div>
            </div>

            <div className="focus-panel">
              <div className="fp-head">
                <Icon name="timer" size={13} />
                <span>Today</span>
              </div>
              <div className="focus-stat-row">
                <div>
                  <strong>{focusMinutes}</strong>
                  <small>minutes</small>
                </div>
                <div>
                  <strong>{todaySessions.length}</strong>
                  <small>sessions</small>
                </div>
                <div>
                  <strong>{streak}</strong>
                  <small>day streak</small>
                </div>
              </div>
              <Bar value={(focusMinutes / focusGoal) * 100} color="#8C96FF" track="rgba(255,255,255,.1)" height={6} />
              <p className="fp-sub">{focusMinutes >= focusGoal ? 'Daily focus goal reached.' : `${focusGoal - focusMinutes} min to hit today's goal`}</p>
            </div>

            <div className="focus-panel">
              <div className="fp-head">
                <Icon name="calendar" size={13} />
                <span>Queue</span>
              </div>
              <div className="queue">
                {queue.length === 0 ? (
                  <div>
                    <p className="fp-sub">No plan blocks yet. Build a plan to fill this queue.</p>
                    <button
                      type="button"
                      className="fp-action"
                      style={{ marginTop: 7 }}
                      onClick={() => dispatch({ type: 'nav', view: 'plan', autoRun: true })}
                    >
                      Build a plan <Icon name="arrowUpRight" size={11} />
                    </button>
                  </div>
                ) : (
                  queue.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`queue-row ${selectedBlock && selectedBlock.id === b.id ? 'on' : ''} ${b.done ? 'done' : ''}`}
                      onClick={() => {
                        if (running) return;
                        setValue(`block:${b.id}`);
                        setFinished(null);
                        setLeft(preset * 60);
                      }}
                    >
                      <CourseDot courseId={b.courseId} size={7} />
                      <span className="queue-title">{b.title}</span>
                      <span className="queue-meta">{DAYS[b.day].short} {b.start}</span>
                      {b.done ? <Icon name="check" size={12} /> : <span className="queue-min">{b.minutes}m</span>}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="focus-panel log-panel">
              <div className="fp-head">
                <Icon name="list" size={13} />
                <span>Session log</span>
              </div>
              {todaySessions.length === 0 ? (
                <p className="fp-sub">No sessions logged yet. The first one changes the whole dashboard.</p>
              ) : (
                <div className="log-list">
                  {todaySessions.slice(0, 4).map((s) => (
                    <div className="log-row" key={s.id}>
                      <span className="log-check"><Icon name="check" size={10} strokeWidth={3} /></span>
                      <span className="log-label">{s.label}</span>
                      <span className="log-meta">{s.at} · {s.minutes}m</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {finished ? (
          <div className="done-overlay">
            <div className="done-card">
              <span className="done-check"><Icon name="check" size={24} strokeWidth={2.6} /></span>
              <p className="eyebrow">Session complete</p>
              <h2>{finished.minutes} focused minutes</h2>
              <p className="done-sub">{finished.label}</p>
              <div className="done-stats">
                <div><span>Focus today</span><strong>{focusMinutes}<em> min</em></strong></div>
                {finished.isChem ? (
                  <div><span>Chem readiness</span><strong>{finished.before}% → {readiness}%</strong></div>
                ) : (
                  <div><span>Focus goal</span><strong>{Math.min(100, Math.round((focusMinutes / focusGoal) * 100))}%</strong></div>
                )}
                <div><span>{finished.wasBlock ? 'Plan block' : 'Streak'}</span><strong>{finished.wasBlock ? 'Done' : `${streak} days`}</strong></div>
              </div>
              <div className="done-actions">
                <button type="button" className="btn-focus-main" onClick={start}>
                  <Icon name="play" size={12} /> Another session
                </button>
                <button type="button" className="btn-focus-ghost wide" onClick={() => dispatch({ type: 'nav', view: 'dashboard' })}>
                  Back to dashboard
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <p className="focus-foot">
        <Icon name="info" size={12} /> Sessions update your plan, focus goal, streak, and Chem readiness. Demo tip:
        use “Skip ahead” to jump to the feedback screen.
      </p>
    </div>
  );
}
