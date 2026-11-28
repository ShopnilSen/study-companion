import React, { useEffect, useRef, useState } from 'react';
import { useApp } from './store.jsx';
import { Icon, Avatar, Bar } from './ui.jsx';
import { DEMO } from './data.js';
import { getReply } from './assistant.js';
import Dashboard from './views/Dashboard.jsx';
import Plan from './views/Plan.jsx';
import Notes from './views/Notes.jsx';
import Focus from './views/Focus.jsx';

const NAV = [
  { view: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { view: 'plan', label: 'Study plan', icon: 'calendar', ai: true },
  { view: 'notes', label: 'Notes', icon: 'book' },
  { view: 'focus', label: 'Focus', icon: 'timer' },
];

const PAGE = {
  dashboard: { crumb: 'Workspace', title: 'Dashboard' },
  plan: { crumb: 'Workspace', title: 'Study plan' },
  notes: { crumb: 'Workspace', title: 'Notes' },
  focus: { crumb: 'Workspace', title: 'Focus' },
};

function Sidebar() {
  const { state, dispatch, readiness, streak } = useApp();
  const rawNotes = Object.values(state.notes).filter((n) => !n.organized).length;

  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => dispatch({ type: 'nav', view: 'dashboard' })}>
        <div className="brand-mark">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
            <path d="M5 16.5c0-5 3.1-8.2 7-8.2s7 3.2 7 8.2" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="12" cy="18.6" r="1.7" fill="#8C96FF" />
          </svg>
        </div>
        <div className="brand-copy">
          <span className="brand-name">studybuddy</span>
          <span className="brand-sub">AI learning companion</span>
        </div>
      </div>

      <div className="nav-group">
        <p className="nav-label">Workspace</p>
        <nav>
          {NAV.map((item) => {
            const active = state.view === item.view;
            return (
              <button
                key={item.view}
                type="button"
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => dispatch({ type: 'nav', view: item.view })}
              >
                <Icon name={item.icon} size={17.5} />
                <span>{item.label}</span>
                {item.view === 'notes' && rawNotes > 0 ? <span className="nav-count">{rawNotes}</span> : null}
                {item.ai && state.planStatus === 'active' ? <span className="nav-dot" title="Plan active" /> : null}
                {item.ai && state.planStatus !== 'active' ? <span className="nav-ai">AI</span> : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="nav-group">
        <p className="nav-label">Assist</p>
        <button type="button" className="nav-item" onClick={() => dispatch({ type: 'assistant', open: true })}>
          <Icon name="spark" size={17.5} />
          <span>Ask StudyBuddy</span>
          <span className="kbd-mini">Ctrl K</span>
        </button>
        <button type="button" className="nav-item" onClick={() => dispatch({ type: 'demo', open: true })}>
          <Icon name="list" size={17.5} />
          <span>Demo flow</span>
        </button>
      </div>

      <div className="sidebar-spacer" />

      <div className="side-exam">
        <div className="side-exam-top">
          <span className="side-exam-label">
            <span className="pulse-dot" /> Next up
          </span>
          <span className="side-exam-time">{DEMO.examCountdown}</span>
        </div>
        <p className="side-exam-title">CHM 201 Midterm</p>
        <p className="side-exam-meta">Fri · 09:00 · Exam Hall B</p>
        <div className="side-exam-bar">
          <Bar value={readiness} color="#8C96FF" track="rgba(255,255,255,.14)" height={5} />
          <span>{readiness}% ready</span>
        </div>
      </div>

      <div className="profile">
        <Avatar initials={DEMO.initials} size={32} />
        <div className="profile-copy">
          <span>{DEMO.student}</span>
          <small>{DEMO.year}</small>
        </div>
        <span className="streak-mini">
          <Icon name="flame" size={12} /> {streak}
        </span>
      </div>
    </aside>
  );
}

function TopBar({ onMenu }) {
  const { state, dispatch, streak } = useApp();
  const meta = PAGE[state.view] || PAGE.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open navigation">
          <Icon name="menu" size={18} />
        </button>
        <span className="crumb">{meta.crumb}</span>
        <Icon name="chevronRight" size={12} className="crumb-sep" />
        <span className="crumb-current">{meta.title}</span>
      </div>
      <div className="topbar-right">
        <span className="date-chip">
          <Icon name="calendar" size={14} /> {DEMO.dateShort}
        </span>
        <span className="streak-chip" title="Study streak">
          <Icon name="flame" size={14} /> {streak} day streak
        </span>
        <button type="button" className="btn btn-ai btn-sm" onClick={() => dispatch({ type: 'assistant', open: true })}>
          <Icon name="spark" size={15} />
          Ask StudyBuddy
          <span className="kbd-dark">Ctrl K</span>
        </button>
        <Avatar initials={DEMO.initials} size={30} />
      </div>
    </header>
  );
}

function TypingDots() {
  return (
    <div className="typing">
      <span /><span /><span />
    </div>
  );
}

function Message({ message, onAction }) {
  const isAI = message.role === 'ai';
  return (
    <div className={`msg ${isAI ? 'msg-ai' : 'msg-user'}`}>
      {isAI ? (
        <div className="orb orb-sm">
          <Icon name="spark" size={12} />
        </div>
      ) : null}
      <div className="msg-body">
        <div className="msg-bubble">
          {message.text.split('\n').map((line, i) => (
            <p key={i} className={line.trim() === '' ? 'gap' : ''}>{line}</p>
          ))}
        </div>
        {message.action ? (
          <button type="button" className="msg-action" onClick={() => onAction(message.action.type)}>
            {message.action.label}
            <Icon name="arrowRight" size={13} />
          </button>
        ) : null}
        {message.chips ? (
          <div className="msg-chips">
            {message.chips.map((c) => (
              <button key={c} type="button" className="chip chip-btn" onClick={() => onAction('ask', c)}>
                {c}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function AssistantPanel() {
  const { state, dispatch, ...derived } = useApp();
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [state.chat, typing, state.assistantOpen]);

  useEffect(() => {
    if (state.assistantOpen) setTimeout(() => inputRef.current && inputRef.current.focus(), 260);
  }, [state.assistantOpen]);

  const send = (text) => {
    const clean = text.trim();
    if (!clean || typing) return;
    dispatch({ type: 'chat/add', message: { id: Math.random().toString(36).slice(2), role: 'user', text: clean } });
    setDraft('');
    setTyping(true);
    const reply = getReply(clean, { state, derived });
    setTimeout(() => {
      dispatch({ type: 'chat/add', message: { id: Math.random().toString(36).slice(2), role: 'ai', ...reply } });
      setTyping(false);
    }, 700);
  };

  const handleAction = (type, payload) => {
    switch (type) {
      case 'ask':
        send(payload);
        return;
      case 'openPlan':
        dispatch({ type: 'nav', view: 'plan' });
        break;
      case 'openPlanBuild':
        dispatch({ type: 'nav', view: 'plan', autoRun: true });
        break;
      case 'lighterPlan':
        dispatch({ type: 'plan/adjust', variant: 'lighter' });
        dispatch({ type: 'nav', view: 'plan' });
        break;
      case 'resolveConflict':
        dispatch({ type: 'conflict/resolve', option: 'move' });
        dispatch({ type: 'nav', view: 'plan' });
        break;
      case 'startFocus':
        dispatch({ type: 'nav', view: 'focus' });
        break;
      case 'openNotes':
        dispatch({ type: 'nav', view: 'notes' });
        break;
      default:
        break;
    }
  };

  const chips = ['Where do I start?', 'Why Chem first?', 'I only have 2 hours tonight', 'Show the Thursday conflict'];

  return (
    <>
      <div className="asst-scrim" onClick={() => dispatch({ type: 'assistant', open: false })} />
      <aside className="assistant">
        <header className="asst-head">
          <div className="orb">
            <Icon name="spark" size={16} />
          </div>
          <div className="asst-title">
            <div>
              <strong>StudyBuddy</strong>
              <span className="live-dot" />
            </div>
            <small>Reading your week · 8 live sources</small>
          </div>
          <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'assistant', open: false })} aria-label="Close assistant">
            <Icon name="x" size={17} />
          </button>
        </header>

        <div className="asst-context">
          <span><Icon name="calendar" size={12} /> 4 events</span>
          <span><Icon name="layers" size={12} /> {derived.openAssignments.length} open tasks</span>
          <span><Icon name="target" size={12} /> {derived.readiness}% Chem</span>
          <span className="asst-context-plan">
            {state.planStatus === 'active' ? 'Plan active' : state.planStatus === 'draft' ? 'Plan draft' : 'No plan yet'}
          </span>
        </div>

        <div className="asst-body" ref={bodyRef}>
          <div className="asst-day">Today</div>
          {state.chat.map((m) => (
            <Message key={m.id} message={m} onAction={handleAction} />
          ))}
          {typing ? (
            <div className="msg msg-ai">
              <div className="orb orb-sm"><Icon name="spark" size={12} /></div>
              <div className="msg-bubble"><TypingDots /></div>
            </div>
          ) : null}
        </div>

        <div className="asst-foot">
          <div className="asst-chips">
            {chips.map((c) => (
              <button key={c} type="button" className="chip chip-btn" onClick={() => send(c)}>
                {c}
              </button>
            ))}
          </div>
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about your week, a deadline, a plan…"
              aria-label="Message StudyBuddy"
            />
            <button type="submit" className="send-btn" disabled={!draft.trim() || typing} aria-label="Send">
              <Icon name="arrowRight" size={16} />
            </button>
          </form>
          <p className="asst-note">Local demo · grounded in your sample schedule · no API keys</p>
        </div>
      </aside>
    </>
  );
}

function Toasts() {
  const { state, dispatch } = useApp();
  return (
    <div className="toasts">
      {state.toasts.map((t) => (
        <Toast key={t.id} toast={t} onDone={() => dispatch({ type: 'toast/remove', id: t.id })} />
      ))}
    </div>
  );
}

function Toast({ toast, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4200);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className={`toast toast-${toast.tone}`} role="status">
      <span className="toast-icon">
        <Icon name={toast.tone === 'info' ? 'info' : 'check'} size={13} />
      </span>
      <span>{toast.text}</span>
    </div>
  );
}

function DemoModal() {
  const { state, dispatch } = useApp();
  if (!state.demoOpen) return null;

  const steps = [
    { n: 1, title: 'The chaotic week', desc: 'Show the dashboard: 4 open assignments, 1 exam in 2 days, a Thursday collision.', view: 'dashboard' },
    { n: 2, title: 'Ask for help', desc: 'Open the assistant and say “I don’t know where to start.”', view: 'dashboard', assistant: true },
    { n: 3, title: 'AI sorts + plans', desc: 'Watch it rank by urgency × weight, flag the conflict, and propose a plan.', view: 'plan', autoRun: true },
    { n: 4, title: 'Review + adjust', desc: 'Resolve the conflict, switch to Lighter, then apply the plan.', view: 'plan' },
    { n: 5, title: 'Focus + feedback', desc: 'Run a session. Readiness, focus minutes, and tasks update live.', view: 'focus' },
  ];

  const go = (step) => {
    dispatch({ type: 'nav', view: step.view, autoRun: step.autoRun });
    if (step.assistant) dispatch({ type: 'assistant', open: true });
  };

  return (
    <div className="modal-scrim" onClick={() => dispatch({ type: 'demo', open: false })}>
      <div className="modal demo-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">Hackathon run-through</span>
            <h3>Learning Buddy · live demo</h3>
          </div>
          <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'demo', open: false })} aria-label="Close demo guide">
            <Icon name="x" size={17} />
          </button>
        </div>
        <div className="demo-steps">
          {steps.map((s) => (
            <button key={s.n} type="button" className="demo-step" onClick={() => go(s)}>
              <span className="demo-n">{s.n}</span>
              <span className="demo-copy">
                <strong>{s.title}</strong>
                <small>{s.desc}</small>
              </span>
              <Icon name="arrowRight" size={15} />
            </button>
          ))}
        </div>
        <div className="modal-foot">
          <span>5 minutes · fully local · no API keys</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { dispatch({ type: 'demo/reset' }); }}>
            <Icon name="rotate" size={14} /> Reset demo
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { state, dispatch } = useApp();
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch({ type: 'assistant', open: !state.assistantOpen });
      }
      if (e.key === 'Escape') {
        if (state.demoOpen) dispatch({ type: 'demo', open: false });
        else if (state.assistantOpen) dispatch({ type: 'assistant', open: false });
        else if (mobileNav) setMobileNav(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.assistantOpen, state.demoOpen, mobileNav, dispatch]);

  useEffect(() => {
    setMobileNav(false);
  }, [state.view]);

  useEffect(() => {
    if (window.location.hash !== `#${state.view}`) {
      window.history.replaceState(null, '', `#${state.view}`);
    }
  }, [state.view]);

  useEffect(() => {
    const onHash = () => {
      const next = window.location.hash.replace('#', '');
      if (['dashboard', 'plan', 'notes', 'focus'].includes(next) && next !== state.view) {
        dispatch({ type: 'nav', view: next });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [state.view, dispatch]);

  const views = {
    dashboard: <Dashboard />,
    plan: <Plan />,
    notes: <Notes />,
    focus: <Focus />,
  };

  return (
    <div className="app">
      <div className={`sidebar-wrap ${mobileNav ? 'open' : ''}`}>
        <Sidebar />
        <button type="button" className="sidebar-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />
      </div>
      <div className="main">
        <TopBar onMenu={() => setMobileNav((v) => !v)} />
        <main className="content" key={state.view}>
          {views[state.view]}
        </main>
      </div>
      {state.assistantOpen ? <AssistantPanel /> : null}
      <Toasts />
      <DemoModal />
    </div>
  );
}
