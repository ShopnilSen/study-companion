# Implementation status

Last verified: 2026-11-28 · build `next build` ✅ (15 routes) · typecheck ✅ · `npm test` 20/20 ✅ · browser checks ✅
(dashboard, Phaser Arena hit, My Files filters/preview, Loop AI three-panel chat, Community messaging, profile milestone claim, course tabs)

This document reflects the code that exists. Anything simulated is labelled as such in the UI.

## 1. Implemented and working (no credentials required)

**Application shell & design**
- Six primary sections: HOME, COURSES, LOOP AI, ARENA, PLANNER, PROFILE (desktop sidebar + mobile bottom nav).
- Premium dark system: charcoal surfaces, emerald accent, serif Arena display, custom CSS tokens, responsive down
  to 390px. Demo Mode badge in the sidebar and on the landing page.
- Persistent demonstration store (`lib/store.tsx`) backed by `localStorage`; reset from Profile.

**Home**
- Greeting, exam readiness, open assignments, planned minutes, lessons mastered.
- Today timetable with attendance marking; study blocks complete-able; deadlines toggleable.
- Working focus timer (25/45/50) that logs focused minutes, awards XP and completes the linked task.
- Daily quests with progress, continue-learning card, recent activity, Loop AI callout.

**Courses**
- Course list + create-course modal (title, subject, description, goal, exam date, credits) that persists.
- Course workspace: header with verified instructor reference, goal switcher, readiness/path/source stats.
- Sources tab: ingestion pipeline visual, source list with statuses, contribution toggle, upload and web
  discovery modals (clearly demo), privacy-model panel.
- Learning path: four modules / nine lessons, six-stage labels, checkpoint concepts, completion state.
- Lesson page: all six stages — Learn, Explore, Practice, Get help, Prove it, Unlock — with a graded checkpoint,
  hints, citations, XP + mastery update and next-lesson navigation.
- Exam intelligence: readiness, weakest concepts, past-paper topic chips, generated mock exam with revealable
  answers, Arena CTA.
- Class & rooms tab: class library, study rooms for that course.

**Loop AI**
- Course-aware chat with structured replies, bullet reasoning, source citations and action buttons.
- Suggested prompts, typing state, context panel (courses/sources/blocks/battles), weak-concept panel.
- Server route `POST /api/ai`: zod input validation, in-memory rate limit, provider abstraction, honest
  `mode: demo|live` and fallback to the demo agent on any live failure.
- Chat history persists locally; the demo agent is deterministic and reads current demo state.

**Arena**
- Five professor bosses with fictionalised designations, difficulty, HP, attack, persona, intro and quote.
- Deterministic battle engine: 6 sourced questions per boss, three skills (steady / high-risk / ward), combo
  damage, counterattacks, shield, 10-round limit, victory/defeat, combat log.
- Post-battle review: accuracy, damage, rounds, XP, mistake explanations with citations, retry.
- Losing never removes lessons, skills or course progress. Victories unlock the next skill tier, +mastery.
- Skill tree across all courses, locked/unlocked states, achievements with unlock rules, battle history.
- Professor identities use seeded, fictional data and an explicit non-impersonation disclaimer.

**Planner**
- Weekly grid combining classes and study blocks, conflict detection (Thursday lab vs rehearsal), three
  resolution options with outcomes.
- Attendance (present/absent/canceled) per session; marking absent creates a catch-up task + notification.
- Missed-class recovery panel with the four-step recovery trace and honest "no material" policy.
- Tasks by day with progress, assignment milestones, feasibility summary, exam countdown, notification centre.

**Profile**
- Identity card (name, email, university, program, faculty, department, year, cohort), masked Student ID.
- Verification states with demo-only request/approve/reject controls and explicit "ID alone is not proof".
- Progression: XP/level bar, wins, lessons, focus time, achievements, per-course readiness, skills.
- Privacy toggles, account/data summary, demo reset confirmation.

**Other**
- Landing + onboarding (`/welcome`): product story, pre-filled student identity, save-to-enter flow that marks
  verification pending.
- Study rooms (`/rooms` beyond nav): room list, access modes, invite key copy, join/leave, room chat, AI commands
  (`/explain`, `/quiz`, `/summarize`, `/mockexam`, `/revise`), create-room modal.
- Toasts, empty states, error fallbacks, 404 default.

**Engineering**
- TypeScript strict, `tsc --noEmit` clean, production build clean.
- Deterministic engine and planner logic covered by 20 unit tests.
- Supabase migration scaffold with 38 tables, indexes, helper functions and RLS policies.
- Guarded Supabase browser/server clients that return `null` without configuration.

## 2. Simulated / demonstration-only

| Capability | Behaviour today |
| --- | --- |
| Authentication | No sign-in; seeded student session. |
| University verification | Demo buttons flip local state; no roster/SSO/email check. |
| Document upload / OCR / chunking | Metadata added locally; no file leaves the browser. |
| Professor extraction | Seeded from fake syllabi; no extraction pipeline runs. |
| Web discovery | Three fixed demo results; not a live search. |
| Shared knowledge network | Seeded class-library entries; no cross-student persistence. |
| Study room realtime | Messages are local; AI commands are canned demo replies. |
| Notifications | In-app seeded list; no scheduler, email or push. |
| Mock exams | Original demo questions from the boss bank; no generation call. |
| Live LLM | Code path exists (`lib/ai/provider.ts`, OpenAI JSON mode + zod validation) but is unverified without key. |

## 3. Database & migrations

`supabase/migrations/0001_init.sql` is written and committed but **not applied** — there is no Supabase project
or credentials in this environment. It requires `pgcrypto` and `vector` (pgvector). See
`docs/DATABASE_SCHEMA.md` for the table map and policy summary.

## 4. AI integration status

- Provider abstraction and mode reporting: **implemented**.
- Demo provider: **implemented and tested in the browser**.
- OpenAI provider: **implemented, unverified** (no key). Falls back to demo on error.
- Retrieval / embeddings / document parsing: **not implemented** (requires storage + worker + pgvector).

## 5. Testing status

- Unit: 20 tests passing (`lib/game/engine.test.ts`, `lib/logic.test.ts`).
- Typecheck: passing. Production build: passing (12 routes).
- Browser-verified: dashboard render, Arena intro → correct hit → boss HP 160→142, planner conflict resolution,
  Loop AI cited reply.
- Not automated yet: Playwright end-to-end, API integration tests, RLS policy tests (need a database).

## 6. Missing credentials / external configuration

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY` (or another provider adapter) and `AI_MODEL`
- `SEARCH_API_KEY` (web discovery)
- `EMAIL_PROVIDER_API_KEY` for email reminders
- Deployment access (Vercel) — **no deployment was performed**, so there is no live URL to report.

## 7. Known gaps

- No live authentication, storage, realtime or scheduled notifications.
- Course creation persists but the curriculum/AI extraction for a new course is not generated (empty path with a
  labelled empty state) — by design, rather than fabricating content.
- The live LLM path is untested and lacks server-side context assembly from a database.
- RLS policies are a starting point; class-section-level restrictions and audit logs need hardening before
  production.
- No Playwright suite yet (documented in `docs/TESTING_REPORT.md`).

## 8. Prompt compliance pass — 2026-11-28

Closed in this pass:

- **Branding**: product renamed **WS AI** with the uploaded logo in the sidebar, landing header, and favicon.
- **Arena gameplay**: the battle is now a real **Phaser 3 canvas scene** (player, boss crystal, lunges, hit flash,
  particle bursts, floating damage numbers, camera shake, victory/defeat cinematics). React still owns the
  deterministic rules and HP bars; the scene owns motion and effects. CSS is no longer the animation substitute.
- **Navigation**: eight sections — Home, Courses, My Files, Loop AI, Community, Arena, Planner, Profile — with
  short labels and `aria-current` on mobile.
- **My Files (`/files`)**: centralized library across every course, search, course/type filters, private-only
  toggle, privacy badges, preview modal, share/unshare, add-file flow, honest demo upload notes.
- **Community (`/community`)**: Discover / Friends / Messages / Study rooms, fictional classmates, request
  states, local demo messaging with clearly labelled auto-replies, and links into the existing rooms UI.
- **Loop AI**: three-panel workspace — collapsible context explorer, centre tabs (Overview, Notes, Learning path,
  Study plan, Sources) driven by real demo state, and the full chat panel. Mobile uses a Workspace/Chat switch.
- **Course workspace**: twelve tabs — Overview, Syllabus, Instructor, Textbooks, Schedule, Exams, Assignments,
  Materials, Learning Path, AI Tutor, Exam Intelligence, Class Resources — with honest empty states instead of
  invented syllabus/textbook content.
- **Planner**: the full-width conflict card is now a compact banner with a review modal; detailed discussion links
  to Loop AI. The floating assistant surfaces the unresolved clash and unread notifications.
- **Streak rewards**: 7/10/15/30-day milestone card with persisted claims, bonus XP and a notification. Rewards
  stay unlocked if the streak resets; opening the app never counts as a streak day.
- **Onboarding**: study-level selector (undergraduate / master's / PhD) saved to the profile and shown there.
- **Usability/accessibility**: first-run four-step guide, clickable Demonstration Mode explainer with safe reset,
  global floating assistant, skip link, focus-visible styles, reduced-motion support, mobile spacing checks.

Still requires external credentials or backend work (cannot be truthfully completed offline):

- Real Supabase project deployment, Auth, Storage, Realtime and RLS verification; current SQL is a scaffold.
- WeChat / QQ / Google OAuth (needs provider app IDs, secrets and callback URLs); Profile explains this instead
  of faking a connection.
- Live LLM, RAG, embeddings and document parsing; the OpenAI adapter exists but is unverified without a key.
- Email reminders, scheduled notification jobs and web search discovery.
- Community and messaging persistence (currently local session state, not DB-backed).
- Syllabus/textbook extraction for arbitrary uploads (honest empty states today).
- Playwright end-to-end and RLS tests (need a browser runner and a database).

## 9. Bilingual UI (user-selectable)

- Language preference: **English / 中文**, stored in `localStorage` (`wsai.lang`) and applied to
  `<html lang>`. Selector appears in the sidebar, the landing header, the mobile top bar and Profile.
- Translated: navigation, top-bar titles/subtitles, notifications panel, page headers for Home, My Files,
  Community and Loop AI tabs, the landing/onboarding page, the Home dashboard and focus timer, the four-step
  getting-started guide, the floating assistant, the Demonstration Mode explainer and Profile language settings.
- Not machine-translated: course material, lesson content, generated notes, AI replies and seeded
  assignment/notification text keep their original language. The Profile language note states this explicitly.
