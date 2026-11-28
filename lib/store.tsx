'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildAgentContext,
  demoReply,
  roomCommandReply,
  type AgentReply,
} from './ai/demo-agent';
import { createInitialState } from './demo-data';
import { battleXp, accuracy, levelFromXp, xpProgress } from './game/engine';
import { detectConflicts } from './logic';
import type {
  Achievement,
  AttendanceStatus,
  ChatMessage,
  Course,
  DemoState,
  LearningGoal,
  PrivacySettings,
  Room,
  VerificationStatus,
} from './types';

const STORAGE_KEY = 'studyloop.demo.v1';

export interface Toast {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warn';
}

export interface BattleInput {
  bossId: string;
  result: 'victory' | 'defeat';
  rounds: number;
  correct: number;
  total: number;
}

const uid = () => Math.random().toString(36).slice(2, 9);

function unlockAchievement(list: Achievement[], id: string, at = 'Just now'): Achievement[] {
  return list.map((a) => (a.id === id && !a.unlocked ? { ...a, unlocked: true, unlockedAt: at } : a));
}

interface NewCourseInput {
  title: string;
  subject: string;
  description: string;
  goal: LearningGoal;
  examDate: string;
  credits: number;
}

interface AppValue {
  state: DemoState;
  hydrated: boolean;
  toasts: Toast[];
  level: number;
  xpPct: number;
  xpInto: number;
  xpSpan: number;
  aiMode: 'demo' | 'live';
  pushToast: (text: string, tone?: Toast['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemo: () => void;
  completeOnboarding: (patch: Partial<DemoState['profile']>) => void;
  updateProfile: (patch: Partial<DemoState['profile']>) => void;
  requestVerification: () => void;
  setVerification: (status: VerificationStatus) => void;
  completeLesson: (courseId: string, lessonId: string) => void;
  awardXp: (amount: number, reason: string) => void;
  recordBattle: (input: BattleInput) => void;
  toggleAssignment: (id: string) => void;
  toggleMilestone: (assignmentId: string, index: number) => void;
  toggleTask: (id: string) => void;
  markAttendance: (sessionId: string, status: AttendanceStatus) => void;
  resolveConflict: (choice: 'move' | 'skip' | 'ta') => void;
  sendChat: (text: string) => void;
  sendChatAction: () => void;
  createCourse: (input: NewCourseInput) => string;
  updateGoal: (courseId: string, goal: LearningGoal) => void;
  addSource: (courseId: string, name: string, kind: 'upload' | 'web') => void;
  toggleContribution: (sourceId: string) => void;
  createRoom: (input: { name: string; courseId: string; purpose: string; access: Room['access']; limit: number }) => string;
  joinRoom: (id: string) => void;
  leaveRoom: (id: string) => void;
  setActiveRoom: (id: string) => void;
  sendRoomMessage: (roomId: string, text: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  logFocus: (minutes: number, label: string, courseId: string | null) => void;
  togglePrivacy: (key: keyof PrivacySettings) => void;
  setGuideDismissed: (dismissed: boolean) => void;
  claimStreakMilestone: (days: number) => void;
}

const AppCtx = createContext<AppValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [aiMode, setAiMode] = useState<'demo' | 'live'>('demo');
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed && parsed.profile && Array.isArray(parsed.courses)) setState(parsed);
      }
    } catch {
      // Corrupt local demo state is ignored; the seeded state is used instead.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota errors must not break the demo.
    }
  }, [state, hydrated]);

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const pushToast = (text: string, tone: Toast['tone'] = 'success') => {
    const id = uid();
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => dismissToast(id), 4200);
  };

  const awardXp = (amount: number, reason: string) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, xp: prev.profile.xp + amount },
      totalXpEarned: prev.totalXpEarned + amount,
    }));
    if (amount > 0) pushToast(`+${amount} XP · ${reason}`);
  };

  const completeLesson = (courseId: string, lessonId: string) => {
    const before = stateRef.current;
    const course = before.courses.find((c) => c.id === courseId);
    const lesson = course?.modules.flatMap((m) => m.lessons).find((l) => l.id === lessonId);
    if (!course || !lesson || lesson.completed) return;

    const updatedCourses = before.courses.map((c) => {
      if (c.id !== courseId) return c;
      const modules = c.modules.map((m) => ({
        ...m,
        lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, completed: true } : l)),
      }));
      const all = modules.flatMap((m) => m.lessons);
      const done = all.filter((l) => l.completed).length;
      return {
        ...c,
        modules,
        progress: Math.round((done / Math.max(1, all.length)) * 100),
        mastery: Math.min(96, c.mastery + 2),
      };
    });

    const totalDone = updatedCourses
      .find((c) => c.id === courseId)!
      .modules.flatMap((m) => m.lessons)
      .filter((l) => l.completed).length;

    setState((prev) => ({
      ...prev,
      courses: updatedCourses,
      profile: { ...prev.profile, xp: prev.profile.xp + 25 },
      totalXpEarned: prev.totalXpEarned + 25,
      achievements:
        totalDone >= 3 ? unlockAchievement(prev.achievements, 'pathfinder') : prev.achievements,
    }));
    pushToast(`Lesson complete · ${lesson.title} · +25 XP`);
  };

  const recordBattle = ({ bossId, result, rounds, correct, total }: BattleInput) => {
    const prev = stateRef.current;
    const boss = prev.bosses.find((b) => b.id === bossId);
    if (!boss) return;
    const xp = battleXp(result, correct, total);
    const hadLoss = prev.battles.some((b) => b.bossId === bossId && b.result === 'defeat');
    const record = {
      id: uid(),
      bossId,
      courseId: boss.courseId,
      result,
      rounds,
      correct,
      total,
      accuracy: accuracy(correct, total),
      xp,
      at: 'Just now',
      defeated: result === 'victory',
    };

    let achievements = prev.achievements;
    if (result === 'victory') {
      achievements = unlockAchievement(achievements, 'first-blood');
      if (correct === total) achievements = unlockAchievement(achievements, 'flawless');
      if (hadLoss) achievements = unlockAchievement(achievements, 'comeback');
    }

    let skills = prev.skills;
    let unlockedSkillName: string | null = null;
    if (result === 'victory') {
      const next = prev.skills.find((s) => s.courseId === boss.courseId && !s.unlocked);
      if (next) {
        skills = prev.skills.map((s) => (s.id === next.id ? { ...s, unlocked: true, level: 1 } : s));
        unlockedSkillName = next.name;
      }
    }

    const courses = prev.courses.map((c) =>
      c.id === boss.courseId && result === 'victory'
        ? { ...c, mastery: Math.min(96, c.mastery + 4) }
        : c,
    );

    setState((s) => ({
      ...s,
      battles: [record, ...s.battles],
      achievements,
      skills,
      courses,
      profile: { ...s.profile, xp: s.profile.xp + xp },
      totalXpEarned: s.totalXpEarned + xp,
      notifications: [
        {
          id: uid(),
          title: result === 'victory' ? `Victory against ${boss.name}` : `Defeat against ${boss.name}`,
          body:
            result === 'victory'
              ? `+${xp} XP · ${correct}/${total} concepts demonstrated · mistake review saved.`
              : `+${xp} XP for the attempt. Course progress untouched — review the misses and retry.`,
          kind: 'quest',
          at: 'Just now',
          read: false,
          href: `/arena/${boss.courseId}`,
        },
        ...s.notifications,
      ],
    }));
    pushToast(
      result === 'victory' ? `Victory · +${xp} XP${unlockedSkillName ? ` · ${unlockedSkillName} unlocked` : ''}` : `Defeat · +${xp} XP · progress preserved`,
      result === 'victory' ? 'success' : 'info',
    );
  };

  const toggleAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id ? { ...a, status: a.status === 'done' ? 'open' : 'done' } : a,
      ),
    }));
    const a = stateRef.current.assignments.find((x) => x.id === id);
    if (a) pushToast(a.status === 'done' ? `Reopened: ${a.short}` : `Submitted: ${a.short}`);
  };

  const toggleMilestone = (assignmentId: string, index: number) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              milestones: a.milestones.map((m, i) => (i === index ? { ...m, done: !m.done } : m)),
            }
          : a,
      ),
    }));
  };

  const toggleTask = (id: string) => {
    const task = stateRef.current.tasks.find((t) => t.id === id);
    if (!task) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      profile: !task.done ? { ...prev.profile, xp: prev.profile.xp + 10 } : prev.profile,
      totalXpEarned: !task.done ? prev.totalXpEarned + 10 : prev.totalXpEarned,
    }));
    pushToast(task.done ? `Reopened: ${task.title}` : `Block complete · ${task.title} · +10 XP`);
  };

  const markAttendance = (sessionId: string, status: AttendanceStatus) => {
    const prev = stateRef.current;
    const session = prev.sessions.find((s) => s.id === sessionId);
    setState((s) => ({ ...s, attendance: { ...s.attendance, [sessionId]: status } }));

    if (status === 'absent' && session) {
      const course = prev.courses.find((c) => c.id === session.courseId);
      const catchUpId = `catch-${sessionId}`;
      if (!prev.tasks.some((t) => t.id === catchUpId)) {
        setState((s) => ({
          ...s,
          tasks: [
            {
              id: catchUpId,
              courseId: session.courseId,
              title: `Catch-up: ${session.title}`,
              day: Math.min(6, session.day + 1),
              start: '17:00',
              end: '17:25',
              minutes: 25,
              kind: 'catchup',
              done: false,
            },
            ...s.tasks,
          ],
          notifications: [
            {
              id: uid(),
              title: `Catch-up built for ${course?.code ?? session.title}`,
              body: 'Class library notes found. A 25-minute recovery lesson and practice questions were added to your planner.',
              kind: 'catchup',
              at: 'Just now',
              read: false,
              href: '/planner',
            },
            ...s.notifications,
          ],
        }));
        pushToast('Absence recorded · catch-up lesson added to the planner', 'info');
      }
    } else {
      pushToast(`Attendance updated · ${status}`);
    }
  };

  const resolveConflict = (choice: 'move' | 'skip' | 'ta') => {
    if (stateRef.current.conflictResolved) return;
    setState((prev) => ({
      ...prev,
      conflictResolved: true,
      conflictChoice: choice,
      notifications: [
        {
          id: uid(),
          title: 'Thursday conflict resolved',
          body:
            choice === 'move'
              ? 'Debate rehearsal moved to 18:30–20:00. The 20:15 Chem block is protected.'
              : choice === 'skip'
                ? 'Rehearsal cleared; you gain a 30-minute buffer before Chem practice.'
                : 'Makeup request drafted to your TA. Slot stays booked until they reply.',
          kind: 'class',
          at: 'Just now',
          read: false,
          href: '/planner',
        },
        ...prev.notifications,
      ],
    }));
    pushToast('Calendar updated · Thursday is sorted', 'info');
  };

  const appendAi = (reply: AgentReply) => {
    const message: ChatMessage = {
      id: uid(),
      role: 'ai',
      text: reply.text,
      bullets: reply.bullets,
      citations: reply.citations,
      actions: reply.actions,
      at: 'Now',
    };
    setState((prev) => ({ ...prev, chat: [...prev.chat, message] }));
  };

  const sendChat = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const ctx = buildAgentContext(stateRef.current);
    const student: ChatMessage = { id: uid(), role: 'student', text: trimmed, at: 'Now' };
    setState((prev) => ({ ...prev, chat: [...prev.chat, student] }));

    const localReply = demoReply(trimmed, ctx);
    const timer = window.setTimeout(() => appendAi(localReply), 650);

    fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: trimmed, context: ctx }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('offline'))))
      .then((data: { reply?: AgentReply; mode?: 'demo' | 'live' }) => {
        if (data?.reply) {
          window.clearTimeout(timer);
          setAiMode(data.mode === 'live' ? 'live' : 'demo');
          window.setTimeout(() => appendAi(data.reply as AgentReply), 350);
        }
      })
      .catch(() => {
        setAiMode('demo');
      });
  };

  const sendChatAction = () => {
    resolveConflict('move');
    pushToast('Loop AI applied the recommended conflict resolution', 'info');
  };

  const createCourse = (input: NewCourseInput) => {
    const id = `c-${uid()}`;
    const idx = stateRef.current.courses.length;
    const palette = ['#3FBF9A', '#6C9BFF', '#E0B15C', '#E0708F', '#A78BFA', '#5AD1C7'];
    const course: Course = {
      id,
      code: input.subject.slice(0, 3).toUpperCase() + ` ${300 + idx}`,
      title: input.title,
      subject: input.subject,
      description: input.description,
      color: palette[idx % palette.length],
      goal: input.goal,
      semester: 'Fall 2026',
      credits: input.credits,
      instructor: {
        name: 'Unassigned',
        title: 'Add a syllabus to extract your instructor',
        sourceRef: 'No source indexed yet',
        confirmed: false,
      },
      bossId: '',
      progress: 0,
      mastery: 0,
      examDate: input.examDate || 'Not scheduled',
      examLabel: 'Examination date optional',
      sources: [],
      concepts: [],
      modules: [],
      classLibrary: [],
    };
    setState((prev) => ({ ...prev, courses: [...prev.courses, course] }));
    pushToast('Course created · add a source to generate the learning path');
    return id;
  };

  const updateGoal = (courseId: string, goal: LearningGoal) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === courseId ? { ...c, goal } : c)),
    }));
    pushToast('Learning goal updated');
  };

  const addSource = (courseId: string, name: string, kind: 'upload' | 'web') => {
    const source = {
      id: `src-${uid()}`,
      courseId,
      name,
      kind,
      fileType: kind === 'upload' ? name.split('.').pop()?.toUpperCase() ?? 'FILE' : 'WEB',
      pages: kind === 'upload' ? 12 : undefined,
      status: 'indexed' as const,
      progress: 100,
      note: kind === 'upload' ? 'Demonstration ingestion · extracted locally' : 'Selected from web discovery · demo result',
      publisher: kind === 'web' ? 'Demo discovery result' : undefined,
    };
    const totalSources = stateRef.current.courses.flatMap((c) => c.sources).length + 1;
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, sources: [...c.sources, source] } : c,
      ),
      achievements:
        totalSources >= 5 ? unlockAchievement(prev.achievements, 'archivist') : prev.achievements,
    }));
    pushToast(
      kind === 'upload' ? 'Source indexed · chunks and citations ready' : 'Web resource added · provenance recorded',
    );
  };

  const toggleContribution = (sourceId: string) => {
    setState((prev) => ({
      ...prev,
      contributions: prev.contributions.includes(sourceId)
        ? prev.contributions.filter((id) => id !== sourceId)
        : [...prev.contributions, sourceId],
    }));
    pushToast(
      stateRef.current.contributions.includes(sourceId)
        ? 'Contribution withdrawn · shared asset removed'
        : 'Shared as a sanitised knowledge asset · original file stays private',
      'info',
    );
  };

  const createRoom = (input: { name: string; courseId: string; purpose: string; access: Room['access']; limit: number }) => {
    const id = `room-${uid()}`;
    const key = `${input.courseId.toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const room: Room = {
      id,
      name: input.name,
      courseId: input.courseId,
      purpose: input.purpose,
      access: input.access,
      members: 1,
      limit: input.limit,
      key,
      joined: true,
      messages: [
        {
          id: uid(),
          author: 'Loop AI',
          role: 'ai',
          text: 'Room created. I can only see messages here and the resources explicitly shared with this room. Try /explain, /quiz, /summarize or /revise.',
          at: 'Now',
        },
      ],
    };
    setState((prev) => ({ ...prev, rooms: [room, ...prev.rooms], activeRoomId: id }));
    pushToast(`Study room created · invite key ${key}`);
    return id;
  };

  const joinRoom = (id: string) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === id && !r.joined ? { ...r, joined: true, members: Math.min(r.limit, r.members + 1) } : r,
      ),
      activeRoomId: id,
    }));
    pushToast('Joined study room');
  };

  const leaveRoom = (id: string) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === id && r.joined ? { ...r, joined: false, members: Math.max(0, r.members - 1) } : r,
      ),
    }));
    pushToast('Left study room', 'info');
  };

  const setActiveRoom = (id: string) => setState((prev) => ({ ...prev, activeRoomId: id }));

  const sendRoomMessage = (roomId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const msg = { id: uid(), author: 'You', role: 'student' as const, text: trimmed, at: 'Now' };
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, messages: [...r.messages, msg] } : r)),
    }));

    if (trimmed.startsWith('/')) {
      const room = stateRef.current.rooms.find((r) => r.id === roomId);
      const course = stateRef.current.courses.find((c) => c.id === room?.courseId);
      const reply = roomCommandReply(trimmed, course?.code ?? 'CLASS');
      window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          rooms: prev.rooms.map((r) =>
            r.id === roomId
              ? {
                  ...r,
                  messages: [
                    ...r.messages,
                    {
                      id: uid(),
                      author: 'Loop AI',
                      role: 'ai',
                      text: reply.text,
                      citations: reply.citations,
                      at: 'Now',
                    },
                  ],
                }
              : r,
          ),
        }));
      }, 600);
    }
  };

  const markNotificationRead = (id: string) =>
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));

  const markAllNotificationsRead = () =>
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));

  const logFocus = (minutes: number, label: string, courseId: string | null) => {
    setState((prev) => ({
      ...prev,
      focusSessions: [{ id: uid(), minutes, label, courseId, at: 'Now' }, ...prev.focusSessions],
      profile: { ...prev.profile, xp: prev.profile.xp + 10 },
      totalXpEarned: prev.totalXpEarned + 10,
    }));
    pushToast(`${minutes} min logged · ${label} · +10 XP`);
  };

  const togglePrivacy = (key: keyof PrivacySettings) => {
    setState((prev) => ({ ...prev, privacy: { ...prev.privacy, [key]: !prev.privacy[key] } }));
    pushToast('Privacy setting saved', 'info');
  };

  const setGuideDismissed = (dismissed: boolean) => {
    setState((prev) => ({ ...prev, guideDismissed: dismissed }));
  };

  const claimStreakMilestone = (days: number) => {
    const prev = stateRef.current;
    const claimed = prev.claimedMilestones ?? [];
    if (prev.profile.streak < days || claimed.includes(days)) return;
    const bonus = days >= 30 ? 300 : days >= 15 ? 140 : days >= 10 ? 90 : 60;
    setState((s) => ({
      ...s,
      claimedMilestones: [...(s.claimedMilestones ?? []), days],
      profile: { ...s.profile, xp: s.profile.xp + bonus },
      totalXpEarned: s.totalXpEarned + bonus,
      notifications: [
        {
          id: uid(),
          title: `${days}-day streak reward claimed`,
          body: `Bonus +${bonus} XP added. Milestone rewards stay unlocked even if the streak resets.`,
          kind: 'quest',
          at: 'Just now',
          read: false,
          href: '/profile',
        },
        ...s.notifications,
      ],
    }));
    pushToast(`Streak reward claimed · +${bonus} XP`);
  };

  const updateProfile = (patch: Partial<DemoState['profile']>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const completeOnboarding = (patch: Partial<DemoState['profile']>) => {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      profile: { ...prev.profile, ...patch, verification: 'pending' },
      notifications: [
        {
          id: uid(),
          title: 'Enrollment verification submitted',
          body: 'Demonstration mode: no university roster check was performed. A real deployment verifies this server-side.',
          kind: 'class',
          at: 'Just now',
          read: false,
          href: '/profile',
        },
        ...prev.notifications,
      ],
    }));
    pushToast('Profile saved · verification is pending (demo)', 'info');
  };

  const requestVerification = () => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, verification: 'pending' },
    }));
    pushToast('Verification request submitted · pending (demo)', 'info');
  };

  const setVerification = (status: VerificationStatus) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, verification: status } }));
    pushToast(`Verification status set to ${status} (demo control)`, 'info');
  };

  const resetDemo = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(createInitialState());
    pushToast('Demo reset to Wednesday morning', 'info');
  };

  const derived = useMemo(() => {
    const xp = xpProgress(state.profile.xp);
    return {
      level: xp.level,
      xpPct: xp.pct,
      xpInto: xp.into,
      xpSpan: xp.span,
    };
  }, [state.profile.xp]);

  const value: AppValue = {
    state,
    hydrated,
    toasts,
    ...derived,
    aiMode,
    pushToast,
    dismissToast,
    resetDemo,
    completeOnboarding,
    updateProfile,
    requestVerification,
    setVerification,
    completeLesson,
    awardXp,
    recordBattle,
    toggleAssignment,
    toggleMilestone,
    toggleTask,
    markAttendance,
    resolveConflict,
    sendChat,
    sendChatAction,
    createCourse,
    updateGoal,
    addSource,
    toggleContribution,
    createRoom,
    joinRoom,
    leaveRoom,
    setActiveRoom,
    sendRoomMessage,
    markNotificationRead,
    markAllNotificationsRead,
    logFocus,
    togglePrivacy,
    setGuideDismissed,
    claimStreakMilestone,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): AppValue {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function useCourse(courseId: string) {
  const { state } = useApp();
  return state.courses.find((c) => c.id === courseId);
}

export function useBossForCourse(courseId: string) {
  const { state } = useApp();
  return state.bosses.find((b) => b.courseId === courseId);
}

export function useDerived() {
  const { state } = useApp();
  return useMemo(() => {
    const conflicts = detectConflicts(state.sessions);
    const openAssignments = state.assignments.filter((a) => a.status !== 'done');
    const focusMinutes = state.focusSessions.reduce((sum, f) => sum + f.minutes, 0);
    const unread = state.notifications.filter((n) => !n.read).length;
    const level = levelFromXp(state.profile.xp);
    const readiness = Object.fromEntries(
      state.courses.map((c) => {
        const done = c.modules.flatMap((m) => m.lessons).filter((l) => l.completed).length;
        const won = state.battles.filter((b) => b.courseId === c.id && b.result === 'victory').length;
        return [c.id, Math.min(96, Math.round(c.mastery + done * 2 + won * 3))];
      }),
    ) as Record<string, number>;
    const nextSession = state.sessions.find(
      (s) => s.day === 2 && (state.attendance[s.id] ?? 'upcoming') === 'upcoming',
    );
    return { conflicts, openAssignments, focusMinutes, unread, level, readiness, nextSession };
  }, [state]);
}
