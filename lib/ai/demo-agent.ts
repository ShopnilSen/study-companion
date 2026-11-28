import type { ChatAction, Citation, DemoState } from '../types';

// ---------------------------------------------------------------------------
// Demonstration-mode Loop AI. Deterministic, local, and honest about it.
// Every answer is grounded in the demo course data and cites a source file.
// ---------------------------------------------------------------------------

export interface AgentContextCourse {
  id: string;
  code: string;
  title: string;
  goal: string;
  mastery: number;
  examLabel: string;
  instructor: string;
  concepts: Array<{ name: string; mastery: number }>;
  sources: Array<{ name: string; kind: string; pages?: number }>;
}

export interface AgentContext {
  name: string;
  courses: AgentContextCourse[];
  assignments: Array<{
    short: string;
    dueLabel: string;
    minutes: number;
    status: string;
    courseId: string;
    milestones: Array<{ label: string; done: boolean }>;
  }>;
  tasksLeft: number;
  nextTask: string | null;
  focusMinutes: number;
  streak: number;
  hasConflict: boolean;
}

export interface AgentReply {
  text: string;
  bullets?: string[];
  citations?: Citation[];
  actions?: ChatAction[];
}

export function buildAgentContext(state: DemoState): AgentContext {
  const tasksLeft = state.tasks.filter((t) => !t.done);
  return {
    name: state.profile.name.split(' ')[0],
    courses: state.courses.map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
      goal: c.goal,
      mastery: c.mastery,
      examLabel: c.examLabel,
      instructor: c.instructor.name,
      concepts: c.concepts.map((k) => ({ name: k.name, mastery: k.mastery })),
      sources: c.sources.map((s) => ({ name: s.name, kind: s.kind, pages: s.pages })),
    })),
    assignments: state.assignments.map((a) => ({
      short: a.short,
      dueLabel: a.dueLabel,
      minutes: a.minutes,
      status: a.status,
      courseId: a.courseId,
      milestones: a.milestones,
    })),
    tasksLeft: tasksLeft.length,
    nextTask: tasksLeft[0]?.title ?? null,
    focusMinutes: state.focusSessions.reduce((sum, f) => sum + f.minutes, 0),
    streak: state.profile.streak,
    hasConflict: !state.conflictResolved,
  };
}

function weakConcepts(ctx: AgentContext) {
  return ctx.courses
    .flatMap((c) => c.concepts.map((k) => ({ ...k, code: c.code, courseId: c.id })))
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 3);
}

function matchCourse(ctx: AgentContext, text: string): AgentContextCourse {
  const byCode = ctx.courses.find((c) => text.includes(c.code.toLowerCase()) || text.includes(c.title.toLowerCase()));
  if (byCode) return byCode;
  const table: Array<[string[], string]> = [
    [['chem', 'orgo', 'organic', 'stereo', 'nmr', 'chir'], 'chm'],
    [['cs', 'code', 'dijkstra', 'graph', 'tree', 'data structure'], 'cs'],
    [['essay', 'writing', 'eng', 'thesis', 'citation'], 'eng'],
    [['eco', 'econ', 'elastic', 'market'], 'eco'],
    [['psy', 'memory', 'attention', 'cognitive'], 'psy'],
  ];
  for (const [keys, id] of table) {
    if (keys.some((k) => text.includes(k))) {
      const hit = ctx.courses.find((c) => c.id === id);
      if (hit) return hit;
    }
  }
  return ctx.courses[0];
}

const sourceCitation = (c: AgentContextCourse): Citation => {
  const primary = c.sources[0];
  return {
    label: primary?.name ?? `${c.code} course notes`,
    detail: primary ? `Indexed in your private vault · ${primary.pages ?? '—'} pages` : 'Demonstration source',
  };
};

export function demoReply(input: string, ctx: AgentContext): AgentReply {
  const q = input.toLowerCase();
  const course = matchCourse(ctx, q);
  const weak = weakConcepts(ctx);
  const essay = ctx.assignments.find((a) => a.short.toLowerCase().includes('essay')) ?? ctx.assignments[0];
  const nextExam = ctx.courses[0];

  if (/(where|start|overwhelm|too much|help me|plan|priorit)/.test(q)) {
    return {
      text: `${ctx.name}, here is the honest version: three deadlines sit inside 72 hours and ${nextExam.code} carries the highest grade weight. You do not need more hours — you need an order.`,
      bullets: [
        `${essay.short} first: due ${essay.dueLabel}, about ${Math.round(essay.minutes / 60)}h left, and ${essay.milestones.filter((m) => m.done).length}/${essay.milestones.length} milestones are already done.`,
        `${nextExam.code} is at ${nextExam.mastery}% mastery. Your weakest areas are ${weak
          .filter((w) => w.courseId === nextExam.id)
          .map((w) => `${w.name} (${w.mastery}%)`)
          .join(' and ') || 'still being diagnosed'}.`,
        ctx.hasConflict
          ? 'Thursday has a real collision: CHM lab 16:00–18:00 overlaps debate rehearsal 16:30–18:00. Resolve it before you build the rest of the week.'
          : 'Your Thursday collision is already resolved, so the evening Chem block is protected.',
        ctx.nextTask ? `Your next block is “${ctx.nextTask}”.` : 'The plan is clear — nothing left unassigned.',
      ],
      citations: [
        sourceCitation(nextExam),
        { label: 'Timetable · Fall 2026', detail: 'Thursday sessions · demo data' },
      ],
      actions: [
        { label: 'Open the study plan', href: '/planner' },
        { label: 'Check the conflict', href: '/planner' },
      ],
    };
  }

  if (/(exam|midterm|final|readiness|revise|revision)/.test(q)) {
    return {
      text: `${course.code} sits at ${course.mastery}% mastery. ${course.examLabel}. With ${ctx.tasksLeft} study blocks left this week, the highest-value move is active recall on your two weakest concepts, not re-reading slides.`,
      bullets: course.concepts
        .slice()
        .sort((a, b) => a.mastery - b.mastery)
        .slice(0, 3)
        .map((c) => `${c.name}: ${c.mastery}% mastery — ${c.mastery < 45 ? 'needs a full recall pass' : 'needs timed practice'}`),
      citations: [sourceCitation(course)],
      actions: [
        { label: `Open ${course.code} workspace`, href: `/courses/${course.id}` },
        { label: 'Fight the professor boss', href: `/arena/${course.id}` },
        { label: 'Open the planner', href: '/planner' },
      ],
    };
  }

  if (/(conflict|clash|overlap|thursday|calendar|schedule)/.test(q)) {
    return {
      text: 'One collision this week: CHM 201 Lab (Thu 16:00–18:00) overlaps Debate qualifier rehearsal (Thu 16:30–18:00). The lab is required; the rehearsal is movable. I recommend moving the rehearsal to 18:30.',
      bullets: [
        'Lab attendance is required and feeds your 84% lab-techniques mastery.',
        'Your coach already confirmed the final run can shift two hours later.',
        'Moving it protects the 20:15 Chem practice block the plan depends on.',
      ],
      citations: [{ label: 'Timetable · Fall 2026', detail: 'Thursday · demo data' }],
      actions: [{ label: 'Resolve this conflict', href: '/planner', action: 'resolveConflict' }],
    };
  }

  if (/(essay|writing|thesis|assignment|deadline|project)/.test(q)) {
    const target = ctx.assignments.find((a) => q.includes(a.short.toLowerCase().slice(0, 8))) ?? essay;
    return {
      text: `${target.short} is due ${target.dueLabel} with roughly ${target.minutes} minutes of work left. Do not restart it — finish the next unfinished milestone and stop at the block boundary.`,
      bullets: target.milestones.map((m) => `${m.done ? 'Done' : 'Open'}: ${m.label}`),
      citations: [{ label: 'Extracted assignment brief', detail: `${course.code} · demo document analysis` }],
      actions: [
        { label: 'Open the planner', href: '/planner' },
        { label: 'Ask about the rubric', href: `/courses/${course.id}` },
      ],
    };
  }

  if (/(explain|teach|what is|what are|how does|why is|stereo|chiral|sn2|dijkstra|elastic|memory|thesis)/.test(q)) {
    const lesson = course.concepts[0];
    return {
      text: `Let’s do ${lesson.name.toLowerCase()} in ${course.code}, beginner-first.`,
      bullets: [
        'Anchor: define the concept in one sentence you could say out loud.',
        'Mechanism: walk through one worked example from your own lecture file, not a generic textbook example.',
        'Test: close the notes and reproduce the reasoning. If you need the page, it is not learned yet.',
        `Your current mastery here is ${lesson.mastery}% — one focused recall block plus a practice set usually moves it 15–20 points.`,
      ],
      citations: [sourceCitation(course)],
      actions: [
        { label: 'Open the lesson', href: `/courses/${course.id}` },
        { label: 'Generate practice', href: `/arena/${course.id}` },
      ],
    };
  }

  if (/(quiz|practice|question|test me|mock|arena|battle)/.test(q)) {
    return {
      text: `I can drill you on ${course.code} right now. The Arena uses ${course.instructor}’s course concepts as a boss battle: correct answers deal damage, wrong answers trigger a counterattack plus an explanation. Deterministic damage, no luck.`,
      bullets: [
        'Six questions per boss, sourced from your indexed materials.',
        'Losing never deletes course progress — you keep XP and the mistake review.',
        'Winning unlocks the next skill tier for that course.',
      ],
      citations: [sourceCitation(course)],
      actions: [{ label: `Enter the ${course.code} Arena`, href: `/arena/${course.id}` }],
    };
  }

  if (/(missed|absent|catch up|catch-up|skip)/.test(q)) {
    return {
      text: 'You marked Tuesday’s ENG 115 workshop as missed. Your class library has the workshop notes, so I can build a catch-up instead of leaving a gap.',
      bullets: [
        '25-minute catch-up: read the workshop notes, then answer three checkpoint questions.',
        'The task is added to Thursday as a short block so it does not pile onto Friday.',
        'If the notes were missing, I would say so and offer web discovery instead of inventing content.',
      ],
      citations: [{ label: 'ENG 115 class library', detail: 'Workshop notes · approved class asset (demo)' }],
      actions: [
        { label: 'Open the catch-up task', href: '/planner' },
        { label: 'Open ENG 115', href: '/courses/eng' },
      ],
    };
  }

  if (/(focus|timer|pomodoro|concentrate)/.test(q)) {
    return {
      text: `You have logged ${ctx.focusMinutes} focused minutes today against a ${ctx.streak}-day streak. Pick one block, set 25 or 50 minutes, and let the timer mark the task complete when it ends.`,
      actions: [{ label: 'Start a focus session', href: '/' }],
    };
  }

  return {
    text: `I can see ${ctx.courses.length} active courses, ${ctx.assignments.filter((a) => a.status !== 'done').length} open assignments and ${ctx.tasksLeft} planned study blocks. Ask me to plan the week, explain a concept, drill practice questions, or recover a missed class.`,
    bullets: [
      `Weakest concept overall: ${weak[0]?.name} (${weak[0]?.mastery}%) in ${weak[0]?.code}.`,
      ctx.nextTask ? `Next scheduled block: ${ctx.nextTask}.` : 'No blocks scheduled yet.',
      'Everything I say here comes from your indexed course sources or is clearly marked as a general explanation.',
    ],
    citations: [sourceCitation(course)],
    actions: [{ label: 'Plan my week', href: '/planner' }],
  };
}

export function roomCommandReply(command: string, courseCode: string): AgentReply {
  const cmd = command.split(' ')[0].toLowerCase();
  switch (cmd) {
    case '/explain':
      return {
        text: 'Shared explanation: chirality is about non-superimposable mirror images. A carbon with four different groups is a stereocenter; swapping any two groups produces a different stereoisomer.',
        citations: [{ label: `${courseCode} lecture file`, detail: 'Room-approved class resource · demo' }],
      };
    case '/quiz':
      return {
        text: 'Group quiz started (5 questions, class materials only). Q1: Which molecule has a plane of symmetry? A) 2-butanol B) 2-propanol C) 3-methylhexane D) 2-chlorobutane. Reply with a letter.',
        citations: [{ label: 'Room quiz · Demo Mode', detail: 'Grounded in class-approved sources only' }],
      };
    case '/summarize':
      return {
        text: 'Room summary: the group is stuck on chirality vs symmetry, and two members hit the same Dijkstra bug with unreachable nodes. Recommended next step: one 10-minute chirality drill, then a shared Dijkstra trace.',
        citations: [{ label: 'Room transcript', detail: 'Current session only · demo' }],
      };
    case '/mockexam':
      return {
        text: 'Mock exam queued: 8 questions, 25 minutes, mixed multiple-choice and short answer, drawn from approved class materials. I will never claim past-paper frequency predicts the real exam.',
        citations: [{ label: 'Mock exam generator · Demo Mode', detail: 'Original questions generated for practice' }],
      };
    case '/revise':
      return {
        text: 'Group revision plan: tonight 20:00–20:40 stereochemistry recall, 20:45–21:15 mechanism drills, then each member posts one concept they can now explain without notes.',
      };
    default:
      return {
        text: 'I can help inside this room with /explain, /quiz, /mockexam, /summarize, /challenge, /revise or /ask. I can only see this room’s messages and the resources shared here — never anyone’s private vault.',
      };
  }
}
