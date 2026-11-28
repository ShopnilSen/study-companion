import { PLANS } from './data.js';

// Small, deterministic intent matcher. The demo has no API dependency, but the
// assistant's answers are grounded in the same plan state the UI renders.
const has = (text, words) => words.some((w) => text.includes(w));

export function getReply(raw, { state, derived }) {
  const text = raw.toLowerCase();
  const plan = PLANS[state.planVariant];
  const planReady = state.planStatus !== 'empty';
  const chemDone = derived.chemBlocksDone;
  const openCount = derived.openAssignments.length;

  if (has(text, ['start', 'overwhelm', 'where do i', 'stuck', 'help', 'lost', 'chaos', 'begin'])) {
    return {
      text: `You have ${openCount} open assignments and ${planReady ? 'a plan already drafted' : 'no plan yet'} — that is the whole problem, and it is fixable. If you do one thing now: open the Chem midterm. It is 35% of your grade, two days away, and your readiness is ${derived.readiness}%.\n\nI would put 70 minutes into stereochemistry tonight, then protect tomorrow morning for the essay draft. I can lay the whole week out in order.`,
      action: planReady ? { label: 'Open the plan', type: 'openPlan' } : { label: 'Build my plan', type: 'openPlanBuild' },
    };
  }

  if (has(text, ['why chem', 'why chemistry', 'priority', 'first', 'order', 'urgent', 'important'])) {
    return {
      text: `I rank by urgency × grade weight, not by how loud the task feels.\n\n• Chem midterm — due Friday 09:00, 35% of the grade, readiness ${derived.readiness}%. Score ≈ 94.\n• Essay — due Thursday 23:59, 20% of the grade. Score ≈ 74.\n• CS project — due Friday 23:59, 25% of the grade. Score ≈ 72.\n\nChem wins on both axes. The essay comes second because its deadline is earlier, so it still gets the first Thursday block. Problem set 8 and the reading response can wait until the weekend without penalties.`,
      action: { label: 'See the priority grid', type: 'openPlan' },
    };
  }

  if (has(text, ['2 hours', 'two hours', 'tonight', 'less time', 'no time', 'busy', 'only have', 'short on time'])) {
    if (!planReady) {
      return {
        text: 'Let me build the plan first — then I can compress it to whatever time you actually have. I will protect the Chem midterm and move anything flexible.',
        action: { label: 'Build my plan', type: 'openPlanBuild' },
      };
    }
    return {
      text: `Two hours tonight is enough for the highest-value work, not everything.\n\nTonight I would keep: 70 min Chem stereochemistry (20:30–21:40) and 40 min of essay outlining. That is 1h 50m with a break.\n\nI can rework the whole week into a lighter version — max 2 hours a day. Heads up: the essay will not fully fit, so it will flag an extension as the fallback.`,
      action: { label: 'Rework plan · lighter', type: 'lighterPlan' },
    };
  }

  if (has(text, ['essay', 'move', 'later', 'extension', 'writing'])) {
    return {
      text: 'The essay is due Thursday 23:59, so I cannot move it past that without your professor. What I can do is shrink the risk: tonight is outline + evidence only (45 min). Tomorrow 10:30 is a 75-minute draft block, and 21:35 is a 30-minute proofread-and-submit slot.\n\nIf today disappears, ask for a 24-hour extension now rather than Thursday night. I have kept the deadline visible in your dashboard so it does not surprise you.',
      action: { label: 'Open the plan', type: 'openPlan' },
    };
  }

  if (has(text, ['conflict', 'overlap', 'debate', 'rehearsal', 'lab', 'thursday', 'double'])) {
    if (!derived.conflictOpen) {
      return {
        text: 'Thursday is already fixed: lab stays at 16:00, rehearsal moved to 18:30–20:00, and your Chem practice block at 20:15 still stands. The calendar no longer shows an overlap.',
        action: { label: 'View calendar', type: 'openPlan' },
      };
    }
    return {
      text: 'One real collision: Thursday 16:30. The CHM lab runs 16:00–18:00 and the Debate qualifier rehearsal starts at 16:30. You cannot be in both rooms.\n\nThe lowest-cost fix is moving rehearsal to 18:30 — your coach already said the final run can shift. That keeps the lab, keeps the rehearsal, and does not touch your 20:15 Chem block. Want me to apply it?',
      action: { label: 'Move rehearsal to 18:30', type: 'resolveConflict' },
    };
  }

  if (has(text, ['plan', 'summary', 'explain', 'week', 'schedule', 'look like'])) {
    if (!planReady) {
      return {
        text: 'I have not built it yet. Once you ask, I will rank your work, find the collision on Thursday, and reserve realistic blocks around your classes and shifts — then you can accept or adjust it.',
        action: { label: 'Build my plan', type: 'openPlanBuild' },
      };
    }
    const cov = { essay: 0, chem: 0, cs: 0 };
    state.blocks.forEach((b) => {
      if (cov[b.covered] !== undefined) cov[b.covered] += b.minutes;
    });
    const totalMinutes = state.blocks.reduce((sum, b) => sum + b.minutes, 0);
    const totalLabel = `${Math.floor(totalMinutes / 60)}h${totalMinutes % 60 ? ` ${totalMinutes % 60}m` : ''}`;
    return {
      text: `Current plan: “${plan.label}” — ${totalLabel} across Wednesday to Friday.\n\n• Essay: ${cov.essay} of 150 min\n• Chem midterm: ${cov.chem} of ~180 min\n• CS project: ${cov.cs} of 210 min\n\n${plan.note}\n\nYou can switch to Lighter or Exam sprint in the planner, remove any block, or start the first session right now.`,
      action: { label: 'Start the first session', type: 'startFocus' },
    };
  }

  if (has(text, ['focus', 'timer', 'session', 'pomodoro', 'concentrate'])) {
    const next = derived.nextBlock;
    return {
      text: next
        ? `Next up is “${next.title}” (${next.minutes} min). I would run it as one session, phone in another room, and log it when the ring closes. Your readiness moves with every completed Chem block.`
        : 'Your planned blocks are all complete. Pick a free-focus session and keep the streak alive — 25 minutes is enough to make tomorrow easier.',
      action: { label: 'Open focus timer', type: 'startFocus' },
    };
  }

  if (has(text, ['note', 'card', 'organize', 'study kit', 'flashcard', 'practice'])) {
    return {
      text: 'Your Chem note is still raw: 214 messy words with six highlights and two unresolved questions. I can turn it into key points, review cards, and practice questions — then you can drill the weak spots before Friday.',
      action: { label: 'Organize Chem notes', type: 'openNotes' },
    };
  }

  if (has(text, ['exam', 'ready', 'readiness', 'chemistry', 'midterm', 'score'])) {
    return {
      text: `Chem readiness is ${derived.readiness}%. Stereochemistry (32%) and spectroscopy (40%) are the weak spots; mechanisms and lab technique are fine.\n\n${chemDone} Chem block${chemDone === 1 ? '' : 's'} completed so far. Each focused Chem session plus reviewed cards moves the number. The fastest gain is 70 minutes of active recall tonight, not re-reading the chapter.`,
      action: { label: 'Start Chem session', type: 'startFocus' },
    };
  }

  return {
    text: 'I can work with your real week, not generic advice. Try one of these: ask where to start, why Chem comes first, what to do with only two hours tonight, or how to fix the Thursday conflict. You can also ask me to explain or adjust the study plan.',
    chips: ['Where do I start?', 'Why Chem first?', 'I only have 2 hours tonight', 'Show the Thursday conflict'],
  };
}
