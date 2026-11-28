# Testing report

Date: 2026-11-28 · Next.js 15.5.29 · Node 26.8.2 · Windows

## Automated

```bash
npm run typecheck   # tsc --noEmit
npm test            # vitest run
npm run build       # next build
```

| Check | Result |
| --- | --- |
| TypeScript strict (`tsc --noEmit`) | ✅ 0 errors |
| Unit tests (`vitest`) | ✅ 20/20 passing (2 files) |
| Production build | ✅ compiled, 12 routes generated |
| Test runtime | ~2.1s |

### Coverage (unit)

`lib/game/engine.test.ts` — 13 tests
- Level thresholds and level-internal progress; HP per level and cap.
- Battle creation, deterministic damage, combo scaling, shield/risk counter calculation.
- Streak reset and counter on wrong answers.
- Victory at zero boss HP; defeat at zero player HP; defeat at the 10-round limit.
- Finished battles ignore further input; XP for win/loss/flawless; accuracy rounding.

`lib/logic.test.ts` — 7 tests
- Minute formatting and cross-midnight duration.
- Urgency ordering (essay before reading response).
- Conflict detection finds exactly the Thursday lab/rehearsal overlap and ignores the exam.
- Feasibility bounds and planned-minute totals.
- Seeded state starts with one unresolved conflict and a masked-style student ID.

## Manual browser verification (Playwright-equivalent, performed with a browser agent)

| Flow | Evidence | Result |
| --- | --- | --- |
| Dashboard render | "Good morning, Maya", six nav items, focus timer 25:00, no error overlay | ✅ |
| Arena battle | Intro → Begin battle → select "2-butanol" → Direct hit; boss HP 160 → 142; log entry | ✅ |
| Planner conflict | Conflict card with 3 options → "Move rehearsal" → resolved confirmation; 7 day columns render | ✅ |
| Loop AI | Suggestion click → student message → cited reply with bullets, no errors | ✅ |

Screenshots (temporary, not committed): dashboard, CHM boss hit, planner resolved, Loop AI reply.

## Not yet automated

- Playwright end-to-end suite for the eight product scenarios (register → course → upload → path → lesson → skill).
- API integration tests (`POST /api/ai` validation, rate limit, fallback).
- RLS policy tests against a live Supabase instance (two users, cross-class denial, private source isolation).
- Visual regression for the Arena at multiple breakpoints.
- Accessibility audit (keyboard traversal, contrast, screen reader).

## Known test limitations

- The demo uses localStorage; tests that require persistence must clear it between runs.
- No real credentials, so live LLM, upload, realtime and notification paths remain unverified.
- Browser verification was performed at a narrow viewport; desktop layout verified via screenshots from the same
  session.

## Next steps

1. Add Playwright with a seeded localStorage fixture and cover the critical paths.
2. Add fixture tests for `demo-agent` intent routing and citation presence.
3. After Supabase is provisioned, add RLS integration tests and run the migration in CI.
