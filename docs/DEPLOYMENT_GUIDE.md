# Deployment guide

**Status: no deployment was performed.** There are no Vercel or Supabase credentials in this environment, so
there is no verified URL to report. The steps below are the exact remaining external actions.

## 1. Local production check

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run start
# http://localhost:3000
```

## 2. Supabase

1. Create a project (region close to users).
2. Link and push the migration:
   ```bash
   supabase link --project-ref <ref>
   supabase db push
   ```
   The migration enables `pgcrypto` and `vector`, creates 38 tables, indexes, helper functions and RLS policies.
3. Create **private** storage buckets:
   - `course-sources` — owner + service role only.
   - `class-resources` — signed URLs for verified enrollment.
   - `room-attachments` — room members.
4. Enable Realtime for `room_messages` only; ensure reads pass the membership policy.
5. Configure Auth: email magic link (and SSO if available). Set redirect URLs to the Vercel domain + localhost.
6. Seed `achievements` (ids used by the app: `first-blood`, `flawless`, `comeback`, `streak-7`, `archivist`,
   `loop-scholar`, `planner-pro`, `pathfinder`).

## 3. Environment variables (Vercel → Settings → Environment Variables)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server only
AI_PROVIDER=openai                # or demo to stay simulated
OPENAI_API_KEY=
AI_MODEL=gpt-4o-mini
SEARCH_PROVIDER=demo
SEARCH_API_KEY=
EMAIL_PROVIDER_API_KEY=
NOTIFICATION_FROM_EMAIL=
```

Never place `SUPABASE_SERVICE_ROLE_KEY`, provider keys or search keys in `NEXT_PUBLIC_*`.

## 4. Vercel

1. Import the repository; framework preset **Next.js**; Node 20+.
2. Add the environment variables for Production and Preview.
3. Deploy. Verify `/`, `/arena`, `/planner`, `/ai` on the deployment URL.
4. Confirm `GET /api/ai` reports the intended mode. If it says `demo` while keys are set, check `AI_PROVIDER`.

## 5. Live-mode wiring still required in code

- Replace demo store mutations with Supabase queries for courses, sources, lessons, battles, planner, rooms.
- Persist AI conversations and computed XP server-side; recompute battle outcomes on the server.
- Implement upload → extraction → chunk → embed pipeline (worker or edge function).
- Implement scheduled jobs for notifications (Supabase cron / Vercel Cron).
- Add verification workflow and admin review surface.
- Replace the in-memory rate limiter with Redis/Upstash.

## 6. Verification checklist

- [ ] Production build passes in CI.
- [ ] Migration applied; RLS tested with two users and a service role.
- [ ] Private bucket URLs are signed and short-lived.
- [ ] Student ID never appears in any response or log.
- [ ] `/api/ai` rate limit and schema rejection verified.
- [ ] Cross-class resource access denied (integration test).
- [ ] Realtime room access denied to non-members.
- [ ] Notification scheduler respects quiet hours/timezone.
- [ ] No secret in the client bundle (`grep -r NEXT_PUBLIC` build output).

## 7. Rollback

Vercel keeps immutable deployments — promote the previous build. Database changes should be forward-only
additive migrations; take a Supabase backup before applying new ones.
