# WS AI

**Your AI companion for mastering university life.** A course-aware learning companion, academic planner and
gamified RPG arena for university students. Built as a Next.js App Router application that runs end-to-end
without any API keys, in a clearly labelled **Demonstration Mode**.

The product does not assume a fixed course catalog: students create their own course workspaces from their own
sources, and the learning path, Loop AI answers, exam intelligence and professor boss battle are all grounded in
those sources.

---

## Quick start

Requirements: Node.js **18.18+** (tested on Node 26) and npm.

```bash
npm install
npm run dev
# http://localhost:3000
```

Production build and checks:

```bash
npm run build     # production build
npm run start     # serve the production build
npm test          # 20 unit tests (battle engine + planner logic)
npm run typecheck # TypeScript, no emit
```

No environment variables are required. Copy `.env.example` to `.env.local` only when wiring live services.

---

## Demo walkthrough (about five minutes)

1. **Home** (`/`) — Wednesday morning. Three deadlines in 72 hours, a Chem midterm on Friday, one calendar
   collision. Start the 25-minute focus timer, mark attendance, tick a study block.
2. **Ask Loop AI** (`/ai`) — click *“Where should I start this week?”*. The answer ranks urgency, names the
   weakest concepts and cites `CHM201_Lecture05_Stereochemistry.pdf` plus the timetable.
3. **Planner** (`/planner`) — resolve the Thursday double-booking (lab 16:00–18:00 vs rehearsal 16:30–18:00).
   Check attendance, open the missed ENG 115 recovery, review notifications.
4. **Courses** (`/courses`) — open CHM 201: sources pipeline, four modules / nine-lesson path, concept mastery,
   mock exam, class library and study rooms. Start a lesson and complete all six stages.
5. **Arena** (`/arena`) — challenge *Dr. Amara Okafor, Warden of the Chiral Gate*. Answer the question, commit a
   skill, take the counterattack, win or lose, read the mistake review. XP, skills and achievements persist.
6. **Profile** (`/profile`) — masked Student ID, verification states, progression, privacy toggles, demo reset.

Everything persists in `localStorage` (`studyloop.demo.v1`); *Profile → Reset demo data* returns to the seeded
Wednesday morning.

---

## What is live vs demonstration

| Area | This build | Live mode requires |
| --- | --- | --- |
| UI, navigation, six sections | **Working** | — |
| Lesson flow, XP, skills, battle engine | **Working** (deterministic, local) | — |
| Planner, conflicts, attendance, catch-up | **Working** (local state) | Supabase |
| Loop AI | **Demo provider** (local, cited) | `OPENAI_API_KEY` + `AI_PROVIDER=openai` |
| Auth, enrollment verification | **Simulated** (demo controls) | Supabase Auth + server-side verification |
| File upload / extraction / OCR | **Simulated** (metadata only) | Storage bucket + processing worker |
| Web discovery | **Demo fixtures**, labelled | Search provider key |
| Shared knowledge / class library | **Seeded demo data** | RLS + contribution pipeline |
| Study room realtime | **Local chat**, labelled | Supabase Realtime |
| Notifications | **In-app, seeded** | Scheduled jobs + email/push provider |
| Professor identity extraction | **Seeded fixtures** | Document pipeline + confirmation UI |

No simulated operation is presented as live. The API reports its mode (`demo` / `live`) and falls back honestly
if a configured provider fails.

---

## Architecture

```
app/                     Next.js App Router (all six sections + lesson + rooms + landing)
  api/ai/route.ts        POST /api/ai — validated, rate-limited, provider-switched
  arena/[courseId]/      Battle interface
  courses/[courseId]/    Workspace + lesson
  planner, profile, rooms, welcome
components/              AppShell, BossArt, FocusTimer, shared UI, toasts
lib/
  demo-data.ts           Seeded courses, professors, bosses, questions, timetable, rooms
  store.tsx              Client demo store (localStorage) + actions + XP/achievement rules
  game/engine.ts         Deterministic damage, HP, rounds, XP (unit-tested)
  logic.ts               Conflicts, urgency, feasibility, readiness (unit-tested)
  ai/                    Demo agent + server provider abstraction (zod-validated)
  supabase/              Guarded browser/server clients (null when unconfigured)
supabase/migrations/     PostgreSQL schema + RLS scaffold
docs/                    Product, architecture, database, API, AI, security, deployment, testing
legacy/                  The previous Vite demo, preserved unchanged
```

Design system: deep charcoal surfaces, emerald primary, off-white type, serif display for the Arena; a bespoke
CSS token layer (`app/globals.css` + module stylesheets) rather than Tailwind, because the arena needs
hand-tuned fantasy visuals. Icons: Lucide.

**Key principle:** authorization, XP, damage, battle outcomes, attendance and deadline calculations are
deterministic application logic. The LLM never decides access or outcomes.

---

## Documentation

- [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) — what is implemented, simulated, tested
- [docs/PRODUCT_REQUIREMENTS.md](./docs/PRODUCT_REQUIREMENTS.md)
- [docs/SYSTEM_ARCHITECTURE.md](./docs/SYSTEM_ARCHITECTURE.md)
- [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md)
- [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md)
- [docs/AI_SERVICES.md](./docs/AI_SERVICES.md)
- [docs/SECURITY_AND_PRIVACY.md](./docs/SECURITY_AND_PRIVACY.md)
- [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)
- [docs/TESTING_REPORT.md](./docs/TESTING_REPORT.md)
- [docs/ENVIRONMENT_SETUP.md](./docs/ENVIRONMENT_SETUP.md)

## Legacy demo

The original Vite/React “StudyBuddy” walkthrough is preserved in [`legacy/`](./legacy) with its own
`package.json`. It is not part of the Next.js build. To run it:

```bash
cd legacy && npm install && npm run dev
```

## Privacy note

All demo people, universities, instructors and student data are fictional. Professor boss characters are
fictionalised academic characters that use the *verified instructor reference* only as a course citation; they
are not impersonations and no dialogue is attributed to a real person. Student IDs are masked in the UI.
