# studybuddy

**Learning Buddy: Make Learning Self-Directed Again.**

An all-in-one AI learning companion for university students. It takes the mess of notes, deadlines, classes, clubs, and exams and turns it into one clear, adjustable plan — then helps you actually start.

Built for a live hackathon demo. Fully local: no API keys, no external services, deterministic sample data.

---

## Run it

Requirements: **Node.js 18+** and npm.

```bash
npm install
npm run dev
```

Open **http://localhost:5173**.

Production build:

```bash
npm run build
npm run preview
```

> All data lives in `src/data.js`. The app never calls the network (only an optional Google Fonts stylesheet with a system-font fallback).

---

## The 5-minute demo

The story: Maya, a junior, has four open assignments, a Chem midterm in two days, a part-time shift, and a debate rehearsal that collides with her lab. She does not know where to start.

Open **Demo flow** in the left sidebar (or the menu on narrow screens) for clickable shortcuts, and **Reset demo** to replay from the chaotic state.

1. **The chaotic week** — Dashboard shows 4 open assignments, the Chem midterm countdown at 41% readiness, today's packed schedule, and a 90-minute Thursday conflict.
2. **Ask for help** — Press `Ctrl K` (or **Ask StudyBuddy**). Ask *“Where do I start?”* or use a suggested chip. The assistant answers from Maya's actual week, not generic advice.
3. **AI sorts + plans** — Click **Build my plan**. Watch the reasoning trace: read the week, rank urgency × grade weight, scan for collisions, reserve blocks. The planner surfaces the Thursday conflict with three comparable fixes.
4. **Review + adjust** — Resolve the conflict, remove any block, switch between **Balanced / Lighter / Exam sprint**, then **Apply plan**. The week calendar and dashboard update.
5. **Focus + feedback** — Go to **Focus**, start a session, or use **Skip ahead · demo** for instant feedback. Minutes, tasks, streak, plan blocks, and Chem readiness all update live across the app.

Optional extra beat: **Notes → Organize with AI** turns the messy Chapter 6 page into 5 key points, flip cards, and practice questions. Reviewing cards also raises Chem readiness.

---

## What is in the product

| Requirement | Where it lives |
| --- | --- |
| Organize notes into key points, cards, practice | **Notes** — messy handwritten page → study kit with tabs, flip cards, auto-graded practice |
| Study plan from deadlines, exams, classes, free time | **Study plan** — staged AI reasoning, urgency × weight matrix, three plan variants, editable blocks |
| Courses, assignments, activities, study tasks | **Dashboard** — today's timeline, assignment table, weekly load, exam card |
| Detect conflicts + suggest adjustments | Thursday lab vs. debate conflict card with 3 concrete fixes; calendar updates on apply |
| Focus timer + visible progress | **Focus** — 25/45/60-minute timer, dark focus room, session log, live readiness + goal progress |
| AI explains + reorganizes workload | Assistant panel with grounded answers and one-click actions (open plan, resolve conflict, rework lighter, start focus) |

Everything is interconnected: applying a plan adds today's study blocks; completing a block or logging focus raises Chem readiness, task counts, and the streak; organizing notes feeds the same readiness score.

---

## Project structure

```
index.html
vite.config.js
src/
  main.jsx          app entry
  App.jsx           shell, sidebar, top bar, assistant, toasts, demo guide
  store.jsx         reducer + derived stats (single source of truth)
  data.js           courses, events, assignments, plan variants, notes, exam
  assistant.js      deterministic intent matcher for the demo
  ui.jsx            icons, ring, bars, chips, small primitives
  styles.css        design system and all layouts
  views/
    Dashboard.jsx   timeline, assignments, exam, insights, weekly load
    Plan.jsx        week calendar, AI build sequence, conflict, plan editor
    Notes.jsx       raw note → key points / cards / practice
    Focus.jsx       timer, queue, session log, completion feedback
```

### Notes for judging

- **No backend, no keys.** The "AI" is a deterministic rule engine over the same state the UI renders, so every answer and action is inspectable and repeatable on stage.
- **Honest trade-offs.** Lighter and Exam-sprint plans explicitly show what they under-cover (essay / CS milestone) instead of pretending everything fits.
- **Reset anytime.** Demo flow → **Reset demo** restores the overwhelmed Wednesday morning without refreshing.
- **Keyboard:** `Ctrl K` / `⌘ K` toggles the assistant, `Esc` closes panels.
- Views are hash-addressable (`#dashboard`, `#plan`, `#notes`, `#focus`) for quick jumps.
- Timer state is intentionally local to the Focus view; navigating away resets the running timer, but logged sessions persist until reset.
