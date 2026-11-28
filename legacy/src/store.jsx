import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { ASSIGNMENTS, EXAM, PLANS, TODAY_INDEX, NOTES } from './data.js';

const AppContext = createContext(null);

const uid = () => Math.random().toString(36).slice(2, 9);

const introMessage = () => ({
  id: uid(),
  role: 'ai',
  text: 'Hey Maya. I looked at your week: 3 deadlines in 72 hours, a 35%-weighted Chem midterm on Friday, and one calendar collision on Thursday. You are not behind — your week is just unsorted. Want me to build the plan?',
  action: { label: 'Build my study plan', type: 'openPlan' },
});

export const initialState = {
  view: ['dashboard', 'plan', 'notes', 'focus'].includes(window.location.hash.replace('#', ''))
    ? window.location.hash.replace('#', '')
    : 'dashboard',
  assistantOpen: false,
  demoOpen: false,
  assignments: ASSIGNMENTS.map((a) => ({ ...a })),
  planStatus: 'empty', // empty | draft | active
  planVariant: 'balanced',
  blocks: [],
  conflictResolution: null,
  focusTarget: null,
  focusMinutesToday: 0,
  sessions: [],
  notes: Object.fromEntries(NOTES.map((n) => [n.id, { organized: false, reviewed: [], answers: {} }])),
  chat: [introMessage()],
  toasts: [],
  planBuildCount: 0,
  planAutoRun: 0,
};

function addToast(toasts, text, tone = 'success') {
  return [...toasts, { id: uid(), text, tone }];
}

function reducer(state, action) {
  switch (action.type) {
    case 'nav':
      return {
        ...state,
        view: action.view,
        assistantOpen: false,
        demoOpen: false,
        planAutoRun: action.autoRun ? Date.now() : state.planAutoRun,
        focusTarget: action.focusTarget !== undefined ? action.focusTarget : state.focusTarget,
      };

    case 'assistant':
      return { ...state, assistantOpen: action.open };

    case 'demo':
      return { ...state, demoOpen: action.open };

    case 'plan/build': {
      const variant = action.variant || state.planVariant;
      return {
        ...state,
        planVariant: variant,
        planStatus: 'draft',
        blocks: PLANS[variant].blocks.map((b) => ({ ...b, done: false })),
        planBuildCount: state.planBuildCount + 1,
      };
    }

    case 'plan/adjust': {
      if (state.planStatus === 'empty') return state;
      return {
        ...state,
        planVariant: action.variant,
        planStatus: 'draft',
        blocks: PLANS[action.variant].blocks.map((b) => ({ ...b, done: false })),
      };
    }

    case 'plan/apply': {
      const total = state.blocks.reduce((sum, b) => sum + b.minutes, 0);
      const label = `${Math.floor(total / 60)}h${total % 60 ? ` ${total % 60}m` : ''}`;
      return {
        ...state,
        planStatus: 'active',
        conflictResolution: state.conflictResolution,
        toasts: addToast(state.toasts, `Plan applied — ${label} of study time protected`),
      };
    }

    case 'plan/remove':
      return { ...state, blocks: state.blocks.filter((b) => b.id !== action.id) };

    case 'block/toggle': {
      const target = state.blocks.find((b) => b.id === action.id);
      if (!target) return state;
      const blocks = state.blocks.map((b) => (b.id === action.id ? { ...b, done: !b.done } : b));
      return {
        ...state,
        blocks,
        toasts: target.done
          ? state.toasts
          : addToast(
              state.toasts,
              target.covered === 'chem'
                ? `Done: ${target.title} · Chem readiness up`
                : `Done: ${target.title}`
            ),
      };
    }

    case 'conflict/resolve':
      return {
        ...state,
        conflictResolution: action.option,
        toasts: addToast(
          state.toasts,
          action.option === 'move'
            ? 'Rehearsal moved to 18:30 — double-booking cleared'
            : 'Calendar updated — Thursday is sorted',
          'info'
        ),
      };

    case 'assignment/toggle': {
      const target = state.assignments.find((a) => a.id === action.id);
      if (!target) return state;
      const assignments = state.assignments.map((a) =>
        a.id === action.id ? { ...a, status: a.status === 'done' ? 'open' : 'done' } : a
      );
      return {
        ...state,
        assignments,
        toasts: target.status !== 'done' ? addToast(state.toasts, `Submitted: ${target.short}`) : state.toasts,
      };
    }

    case 'focus/start':
      return { ...state, focusTarget: action.target };

    case 'focus/log': {
      const session = {
        id: uid(),
        minutes: action.minutes,
        label: action.label,
        courseId: action.courseId,
        at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      const blocks = action.blockId
        ? state.blocks.map((b) => (b.id === action.blockId ? { ...b, done: true } : b))
        : state.blocks;
      return {
        ...state,
        focusMinutesToday: state.focusMinutesToday + action.minutes,
        sessions: [session, ...state.sessions],
        blocks,
        toasts: addToast(
          state.toasts,
          `${action.minutes} min logged · ${action.label}${action.blockId ? ' marked complete' : ''}`
        ),
      };
    }

    case 'note/organize':
      return {
        ...state,
        notes: {
          ...state.notes,
          [action.id]: { ...state.notes[action.id], organized: true },
        },
        toasts: addToast(state.toasts, 'Study kit ready — key points, cards, and practice questions'),
      };

    case 'note/review': {
      const note = state.notes[action.id];
      if (!note || note.reviewed.includes(action.index)) return state;
      return {
        ...state,
        notes: {
          ...state.notes,
          [action.id]: { ...note, reviewed: [...note.reviewed, action.index] },
        },
      };
    }

    case 'note/answer': {
      const note = state.notes[action.id];
      return {
        ...state,
        notes: {
          ...state.notes,
          [action.id]: { ...note, answers: { ...note.answers, [action.qIndex]: action.choice } },
        },
      };
    }

    case 'chat/add':
      return { ...state, chat: [...state.chat, action.message] };

    case 'toast/add':
      return { ...state, toasts: addToast(state.toasts, action.text, action.tone) };

    case 'toast/remove':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };

    case 'demo/reset':
      return {
        ...initialState,
        view: 'dashboard',
        chat: [introMessage()],
        toasts: addToast([], 'Demo reset to the overwhelmed Wednesday morning', 'info'),
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const derived = useMemo(() => {
    const blocks = state.blocks;
    const completedBlocks = blocks.filter((b) => b.done);
    const openAssignments = state.assignments.filter((a) => a.status !== 'done');
    const doneAssignments = state.assignments.filter((a) => a.status === 'done');
    const chemBlocksDone = completedBlocks.filter((b) => b.covered === 'chem').length;
    const chemCardsReviewed = state.notes.chem.reviewed.length;
    const readiness = Math.min(95, EXAM.baseReadiness + chemBlocksDone * 6 + chemCardsReviewed * 2);
    const tasksTotal = state.assignments.length + blocks.length;
    const tasksDone = doneAssignments.length + completedBlocks.length;
    const todayBlocks = blocks.filter((b) => b.day === TODAY_INDEX);
    const plannedMinutes = blocks.reduce((sum, b) => sum + b.minutes, 0);
    const nextBlock = blocks.find((b) => !b.done) || null;
    const conflictOpen = state.conflictResolution === null;

    return {
      blocks,
      completedBlocks,
      openAssignments,
      doneAssignments,
      tasksTotal,
      tasksDone,
      chemBlocksDone,
      chemCardsReviewed,
      readiness,
      todayBlocks,
      plannedMinutes,
      nextBlock,
      conflictOpen,
      streak: 6 + (state.focusMinutesToday > 0 ? 1 : 0),
      focusGoal: 120,
      focusMinutes: state.focusMinutesToday,
    };
  }, [state]);

  const value = useMemo(() => ({ state, dispatch, ...derived }), [state, derived]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
