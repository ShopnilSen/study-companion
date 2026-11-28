# Security & privacy

## Current posture (demonstration)

The demo stores fictional data in the browser. There is no authentication, no upload, no server-side student data
and no live model call. The only server route (`/api/ai`) validates input with zod, rate-limits, and never receives
real secrets.

Demo-only controls (verification approve/reject) are clearly labelled and must never be mistaken for real
authorization.

## Live-mode requirements

**Authentication & verification**
- Supabase Auth (email magic link / SSO). Verification by university email, SSO, roster integration, administrator
  or instructor approval — never a Student ID alone.
- `student_profiles.verification_status` is written only by privileged server functions.
- Enrollment and class membership are checked server-side for every restricted read.

**Authorization**
- Postgres RLS on profiles, courses, enrollments, sources, assets, class resources, conversations, battles,
  attendance, planner, notifications, rooms and messages (see `supabase/migrations/0001_init.sql`).
- Helper predicates: `is_verified_student()`, `is_course_owner()`, `is_room_member()`.
- Service-role keys are server-only; every privileged route re-checks ownership.
- The LLM and frontend never decide access.

**Private vault vs shared network**
- Originals live in a private bucket, reachable only by owner + processing service; access via short-lived signed
  URLs.
- Sharing requires explicit contribution → PII detection → sanitisation → validation → approval. Withdrawal
  removes the shared asset, never the original.
- Students cannot enumerate another student's vault.

**Student identity**
- Raw Student IDs are hashed server-side; only a mask (`NF-••••-8817`) is rendered.
- IDs never enter prompts, room messages, logs or public endpoints.

**Study rooms**
- Invite keys/passwords stored hashed, expiring, rate-limited.
- Membership verified against enrollment; an invitation cannot bypass class restrictions.
- Roles: owner / moderator / member; reporting and moderation hooks.
- Room AI context is limited to room messages and room-approved resources.

**AI safety**
- Uploaded content is untrusted data; embedded instructions are ignored.
- Structured outputs validated with zod before persistence.
- No secrets in prompts; context minimisation by permission scope.

**Operational**
- File type/size validation, malware scanning, safe parsers, input sanitation, API rate limiting, audit logs.
- Email/push only with explicit preference and provider configuration.

## Threat model highlights

| Threat | Mitigation |
| --- | --- |
| Student tries to read another vault | RLS owner policy + signed URLs + storage policy |
| Cross-class resource access | Verified enrollment predicate; class section check (planned) |
| Prompt injection in a PDF | Treat as data, strip instructions, schema-validate output |
| Leaked service key | Server-only env, no `NEXT_PUBLIC_*`, rotate + audit |
| Fake verification | Backend-only verification writes; ID alone insufficient |
| Room AI leaking private data | Room-scoped context only; no private vault or 1:1 history |
| Battle cheating | Deterministic server-side recomputation of damage/XP (planned) |
| Secret in client bundle | Only public Supabase URL/anon key allowed; all secrets server-side |

## Known gaps before production

- No auth/session implementation, no audit log table, no malware scanning, no class-section policy predicate.
- Rate limiting is in-memory and per-instance.
- No CSRF review of future mutation routes; no CSP/security headers configured yet.
- No data-retention/deletion workflow beyond demo reset; add account deletion and export.
