# System architecture

## Stack

- **Next.js 15 (App Router) + React 19 + TypeScript (strict)** — one deployable, server routes for AI.
- **Custom CSS design system** (tokens + section stylesheets) instead of Tailwind/shadcn. Rationale: a bespoke
  dark fantasy arena and dense productivity UI are faster to tune in one token layer, and it removes a build-step
  dependency. Components remain reusable and token-driven.
- **Lucide React** icons, **Zod** validation, **Vitest** unit tests.
- **Supabase** (Postgres, Auth, Storage, Realtime, pgvector) — scaffolded, not connected in demo.

## Runtime topology (demo)

```
Browser
  AppShell (sidebar/topbar/mobile nav)
    pages (client components)
      DemoStore (React context + useReducer-style setState)
        localStorage  ── persists all demo state
      /api/ai POST ──► provider abstraction ──► demo agent (default)
                                            └► OpenAI (only with key)
```

Everything except the AI route is client-side. The AI route is the only server execution path, and it degrades to
a local deterministic reply when no provider is configured.

## Live topology (target)

```
Vercel (Next.js)
  Server routes  ──► AI provider (structured JSON, zod-validated)
                 ──► Search provider (discovery)
                 ──► Document worker (extract → chunk → embed)
                 ──► Notification scheduler
  Supabase       ──► Postgres + RLS, Auth, Storage (private), Realtime
                   ──► pgvector for retrieval
```

## Module map

| Path | Responsibility |
| --- | --- |
| `app/layout.tsx` | Metadata, provider, shell, CSS imports |
| `app/page.tsx` | Home dashboard, focus timer, schedule, deadlines |
| `app/courses/page.tsx` | Course catalog, create course |
| `app/courses/[courseId]/page.tsx` | Workspace tabs: path, sources, exam, class |
| `app/courses/[courseId]/lesson/[lessonId]/page.tsx` | Six-stage lesson machine |
| `app/ai/page.tsx` | Chat UI, context panel, suggestions |
| `app/api/ai/route.ts` | Validation, rate limit, provider selection, fallback |
| `app/arena/page.tsx` | Boss roster, skill tree, achievements, history |
| `app/arena/[courseId]/page.tsx` | Intro → battle → feedback → result |
| `app/planner/page.tsx` | Week grid, attendance, tasks, notifications, recovery |
| `app/profile/page.tsx` | Identity, verification, progression, privacy |
| `app/rooms/page.tsx` | Room discovery, creation, chat, AI commands |
| `app/welcome/page.tsx` | Landing + onboarding |
| `lib/store.tsx` | Demo state, actions, XP/achievement rules, persistence |
| `lib/demo-data.ts` | Seed domain data (courses, bosses, questions, timetable, rooms) |
| `lib/game/engine.ts` | Pure deterministic battle engine and progression |
| `lib/logic.ts` | Conflicts, urgency, feasibility, readiness |
| `lib/ai/demo-agent.ts` | Grounded local reply engine + room commands |
| `lib/ai/provider.ts` | Provider interface, OpenAI adapter, prompt contract, rate limiter |
| `lib/supabase/*` | Guarded clients returning `null` without configuration |

## State model

`DemoState` (typed in `lib/types.ts`) holds: profile, courses (sources, concepts, modules, lessons), skills, bosses,
battle records, achievements, assignments, timetable sessions, attendance, planner tasks, notifications, rooms,
chat, focus sessions, contributions, privacy, conflict resolution.

Actions are asynchronous-capable functions on the context (`recordBattle`, `completeLesson`, `markAttendance`,
`resolveConflict`, `sendChat`…). Rules that must be trustworthy live in pure functions:

- `levelFromXp`, `xpProgress`, `playerMaxHp`, `skillDamage`, `counterDamage`, `resolveRound`, `battleXp`
- `detectConflicts`, `urgencyScore`, `feasibility`, `examReadiness`

This keeps the game fair, testable, and immune to prompt injection or client tampering in a live build (server
would recompute).

## Key decisions

1. **Demo-first, credential-free.** The product must be presentable without infrastructure; every integration has
   an adapter and an honest mode label.
2. **Deterministic Arena.** No RNG. Damage derives from skill power, combo streak and level, so outcomes can be
   explained and tested.
3. **Professor extraction as fixture, not fiction.** Seeded references include a source file and page; the boss is
   labelled fictional.
4. **Server-side AI boundary.** The browser never holds a provider key; the route validates input with zod and
   rate-limits by IP. Live failures explicitly fall back to demo mode.
5. **Client persistence now, Postgres later.** `localStorage` keeps the demo self-contained; the migration and
   RLS scaffold show the production shape.

## Risks / technical debt

- Live LLM context assembly is not implemented (no DB); the request sends a compact client context.
- In-memory rate limiting resets per instance; use Redis in production.
- CSS is hand-rolled; a future design-system extraction should add visual regression tests.
- Client-held demo context is acceptable only because all demo data is fictional and no authorization decision is
  made from it.
