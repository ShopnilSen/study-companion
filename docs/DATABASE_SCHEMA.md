# Database schema

Status: **scaffold written, not applied** (`supabase/migrations/0001_init.sql`). No Supabase project exists in
this environment. The demo runs entirely on `localStorage`.

## Extensions

- `pgcrypto` — `gen_random_uuid()`.
- `vector` (pgvector, `extensions` schema) — `source_chunks.embedding`.

## Table groups (38 tables)

**Identity & academic structure**
`universities`, `academic_programs`, `student_profiles` (verification status, masked + hashed Student ID, XP,
streak), `courses`, `professors`, `course_instructors`, `enrollments` (unique student/course, verified status).

**Sources & knowledge layers**
`private_sources` (owner-scoped, processing status, storage path), `shared_knowledge_assets` (sanitised,
approved), `knowledge_asset_sources`, `class_resources` (approved, class-scoped), `source_chunks` (page refs,
chunk index, embedding).

**Learning**
`course_concepts` (parent/child, mastery), `learning_paths`, `learning_modules`, `lessons`, `assessments`,
`assessment_attempts`, `mastery_records`.

**Gamification**
`skills` (power, risk, tier, prerequisite), `skill_unlocks`, `professor_bosses` (fictional disclaimer,
HP/attack), `boss_battles`, `battle_attempts`, `achievements`, `student_achievements`.

**Exam intelligence**
`exam_paper_analyses`, `mock_exams`, `mock_questions`, `mock_exam_attempts`.

**Planner & notifications**
`class_sessions`, `attendance_records` (unique student/session), `missed_class_recoveries`, `assignments`,
`assignment_milestones`, `planner_events`, `notifications`, `notification_preferences`.

**Conversations & rooms**
`companion_conversations`, `companion_messages`, `study_rooms`, `room_memberships`, `room_invitations`,
`room_messages`.

## Relationships (summary)

```
universities 1─n academic_programs
auth.users 1─1 student_profiles
student_profiles 1─n courses (owner)
courses 1─n enrollments n─1 student_profiles
courses 1─n private_sources 1─n source_chunks
courses 1─n shared_knowledge_assets n─n private_sources (knowledge_asset_sources)
courses 1─n learning_paths 1─n learning_modules 1─n lessons
courses 1─n course_concepts 1─n mastery_records
courses 1─n skills 1─n skill_unlocks
courses 1─1..n professor_bosses 1─n boss_battles 1─n battle_attempts
courses 1─n class_sessions 1─n attendance_records
student_profiles 1─n planner_events / notifications / assignments
study_rooms 1─n room_memberships / room_invitations / room_messages
```

## Authorization helpers

- `is_verified_student()` — `student_profiles.verification_status = 'verified'` for `auth.uid()`.
- `is_course_owner(course)` — owner check.
- `is_room_member(room)` — membership check used by room policies.

## RLS policy intent

| Table | Policy |
| --- | --- |
| student_profiles | read/update own row only |
| courses | owner full access; enrolled verified students read |
| enrollments | self read; writes server-side only |
| private_sources | owner only (processing uses service role) |
| shared_knowledge_assets | approved + verified enrollment in the course |
| class_resources | approved + verified enrollment |
| companion_conversations / messages | conversation owner only |
| boss_battles, attendance, planner, notifications | student self |
| study_rooms | members read; owner write |
| room_messages | members read; insert requires membership and matching sender |
| room_memberships | self or fellow member read |

Service-role access bypasses RLS, so server routes must re-check ownership/enrollment and must never return
private storage URLs or Student IDs.

## Indexes

Owner lookups (`courses.owner_id`), enrollments by student, sources by course, chunks by source, lessons by module,
battles by student, planner by (student, start), notifications by (student, scheduled_for), room messages by
(room, created_at).

## Applying the migration

```bash
supabase link --project-ref <ref>
supabase db push
```

Then create private storage buckets: `course-sources` (owner + service role only), `class-resources` (signed URLs
for verified enrollment), `room-attachments` (room membership). Realtime: enable for `room_messages` only, with
membership-checked read policy.

## Deliberate simplifications

- No class-section-level policy predicate yet; `class_resources.class_section` exists but is not enforced.
- No audit log table; add `audit_events` before production.
- `exam_patterns` is folded into `exam_paper_analyses.result` JSONB rather than a separate table.
- Student ID is expected to be hashed by the server; the migration stores only hash + mask.
