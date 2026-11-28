-- ---------------------------------------------------------------------------
-- WS AI — initial schema and Row Level Security scaffold.
-- Apply with: supabase db push   (requires a Supabase project)
-- The demo app does not require this migration; it runs entirely on local data.
-- ---------------------------------------------------------------------------

create extension if not exists "pgcrypto";
-- pgvector is required for source chunk embeddings. On managed Supabase it is
-- enabled under the extensions schema; drop this block if your project has it off.
create extension if not exists vector with schema extensions;

-- ---------------------------------------------------------------------------
-- Identity & academic structure
-- ---------------------------------------------------------------------------
create table if not exists universities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  domain text unique,
  created_at timestamptz not null default now()
);

create table if not exists academic_programs (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references universities(id) on delete cascade,
  name text not null,
  faculty text,
  department text,
  degree text,
  created_at timestamptz not null default now()
);

create table if not exists student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  university_id uuid references universities(id),
  program_id uuid references academic_programs(id),
  academic_year text,
  cohort text,
  student_id_hash text,                 -- never store raw Student ID for display
  student_id_masked text,               -- e.g. NF-••••-8817
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending','verified','rejected')),
  verified_at timestamptz,
  xp integer not null default 0,
  streak integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Courses, instructors, enrollment
-- ---------------------------------------------------------------------------
create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references student_profiles(id) on delete cascade,
  code text,
  title text not null,
  subject text,
  description text,
  semester text,
  credits integer default 3,
  learning_goal text not null default 'exam'
    check (learning_goal in ('mastery','exam','coursework','quick')),
  university_id uuid references universities(id),
  exam_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists professors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  title text,
  university_id uuid references universities(id),
  source_reference text,                -- file + page where the name was extracted
  confirmed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists course_instructors (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  professor_id uuid not null references professors(id) on delete cascade,
  section text,
  unique (course_id, professor_id)
);

create table if not exists enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  class_section text,
  status text not null default 'pending'
    check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now(),
  unique (student_id, course_id)
);

-- ---------------------------------------------------------------------------
-- Sources & knowledge layers
-- ---------------------------------------------------------------------------
create table if not exists private_sources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  owner_id uuid not null references student_profiles(id) on delete cascade,
  file_name text not null,
  file_type text,
  storage_path text,                    -- private bucket path, never a public URL
  page_count integer,
  processing_status text not null default 'uploaded'
    check (processing_status in ('uploaded','processing','indexed','error')),
  processing_error text,
  contributed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists shared_knowledge_assets (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  contributor_id uuid references student_profiles(id) on delete set null,
  kind text not null check (kind in ('summary','explanation','objectives','questions','pattern')),
  title text not null,
  body text not null,
  sanitised boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists knowledge_asset_sources (
  asset_id uuid not null references shared_knowledge_assets(id) on delete cascade,
  source_id uuid not null references private_sources(id) on delete cascade,
  primary key (asset_id, source_id)
);

create table if not exists class_resources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  university_id uuid references universities(id),
  class_section text,
  title text not null,
  resource_type text not null,
  storage_path text,
  contributor_id uuid references student_profiles(id),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists source_chunks (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references private_sources(id) on delete cascade,
  page integer,
  chunk_index integer not null,
  content text not null,
  embedding extensions.vector(1536),    -- pgvector; retained for RAG in live mode
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Learning
-- ---------------------------------------------------------------------------
create table if not exists course_concepts (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  name text not null,
  mastery integer not null default 0 check (mastery between 0 and 100),
  parent_id uuid references course_concepts(id) on delete set null
);

create table if not exists learning_paths (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  goal text not null,
  generated_from jsonb,
  created_at timestamptz not null default now()
);

create table if not exists learning_modules (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references learning_paths(id) on delete cascade,
  title text not null,
  level text not null,
  position integer not null default 0
);

create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references learning_modules(id) on delete cascade,
  title text not null,
  concept_id uuid references course_concepts(id),
  minutes integer not null default 20,
  position integer not null default 0,
  completed_at timestamptz
);

create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  kind text not null check (kind in ('checkpoint','mastery','mock','diagnostic')),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments(id) on delete cascade,
  student_id uuid not null references student_profiles(id) on delete cascade,
  answers jsonb not null,
  score integer,
  created_at timestamptz not null default now()
);

create table if not exists mastery_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  concept_id uuid not null references course_concepts(id) on delete cascade,
  mastery integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (student_id, concept_id)
);

-- ---------------------------------------------------------------------------
-- Gamification
-- ---------------------------------------------------------------------------
create table if not exists skills (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  name text not null,
  description text,
  power integer not null default 15,
  risk integer not null default 0,
  tier integer not null default 1,
  prerequisite_id uuid references skills(id)
);

create table if not exists skill_unlocks (
  student_id uuid not null references student_profiles(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (student_id, skill_id)
);

create table if not exists professor_bosses (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  professor_id uuid references professors(id),
  designation text not null,
  difficulty text,
  hp integer not null default 120,
  attack integer not null default 14,
  persona text,
  fictional_disclaimer text not null default
    'Fictionalised academic character. Not affiliated with or endorsed by the instructor.',
  created_at timestamptz not null default now()
);

create table if not exists boss_battles (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  boss_id uuid not null references professor_bosses(id) on delete cascade,
  result text not null check (result in ('victory','defeat')),
  rounds integer not null,
  correct integer not null,
  total integer not null,
  xp_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists battle_attempts (
  id uuid primary key default gen_random_uuid(),
  battle_id uuid not null references boss_battles(id) on delete cascade,
  round integer not null,
  question_id text,
  correct boolean not null,
  damage integer not null
);

create table if not exists achievements (
  id text primary key,
  name text not null,
  description text not null,
  tier text not null default 'bronze'
);

create table if not exists student_achievements (
  student_id uuid not null references student_profiles(id) on delete cascade,
  achievement_id text not null references achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (student_id, achievement_id)
);

-- ---------------------------------------------------------------------------
-- Exam intelligence
-- ---------------------------------------------------------------------------
create table if not exists exam_paper_analyses (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  source_id uuid references private_sources(id) on delete set null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists mock_exams (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  student_id uuid not null references student_profiles(id) on delete cascade,
  config jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists mock_questions (
  id uuid primary key default gen_random_uuid(),
  mock_exam_id uuid not null references mock_exams(id) on delete cascade,
  prompt text not null,
  options jsonb,
  answer jsonb,
  explanation text,
  source_reference text
);

create table if not exists mock_exam_attempts (
  id uuid primary key default gen_random_uuid(),
  mock_exam_id uuid not null references mock_exams(id) on delete cascade,
  student_id uuid not null references student_profiles(id) on delete cascade,
  answers jsonb not null,
  score integer,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Planner, attendance, notifications
-- ---------------------------------------------------------------------------
create table if not exists class_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  location text,
  title text,
  instructor_id uuid references professors(id)
);

create table if not exists attendance_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  session_id uuid not null references class_sessions(id) on delete cascade,
  status text not null check (status in ('present','absent','canceled')),
  recorded_at timestamptz not null default now(),
  unique (student_id, session_id)
);

create table if not exists missed_class_recoveries (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  session_id uuid not null references class_sessions(id) on delete cascade,
  summary text,
  catch_up_task_id uuid,
  status text not null default 'open' check (status in ('open','completed')),
  created_at timestamptz not null default now()
);

create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  title text not null,
  due_at timestamptz,
  estimated_minutes integer,
  status text not null default 'open' check (status in ('open','in_progress','done')),
  requirements jsonb
);

create table if not exists assignment_milestones (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references assignments(id) on delete cascade,
  label text not null,
  position integer not null default 0,
  done boolean not null default false
);

create table if not exists planner_events (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  course_id uuid references courses(id) on delete cascade,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  kind text not null default 'study',
  done boolean not null default false
);

create table if not exists notification_preferences (
  student_id uuid primary key references student_profiles(id) on delete cascade,
  email_enabled boolean not null default false,
  push_enabled boolean not null default false,
  quiet_hours_start time,
  quiet_hours_end time,
  timezone text not null default 'UTC'
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  title text not null,
  body text,
  kind text not null,
  href text,
  read_at timestamptz,
  scheduled_for timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Loop AI conversations (private)
-- ---------------------------------------------------------------------------
create table if not exists companion_conversations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  course_id uuid references courses(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists companion_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references companion_conversations(id) on delete cascade,
  role text not null check (role in ('student','assistant','system')),
  content text not null,
  citations jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Study rooms
-- ---------------------------------------------------------------------------
create table if not exists study_rooms (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  owner_id uuid not null references student_profiles(id) on delete cascade,
  name text not null,
  purpose text,
  access_mode text not null default 'class' check (access_mode in ('class','university','invite')),
  member_limit integer not null default 25,
  invite_key_hash text,
  password_hash text,
  created_at timestamptz not null default now()
);

create table if not exists room_memberships (
  room_id uuid not null references study_rooms(id) on delete cascade,
  student_id uuid not null references student_profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','moderator','member')),
  joined_at timestamptz not null default now(),
  primary key (room_id, student_id)
);

create table if not exists room_invitations (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references study_rooms(id) on delete cascade,
  invited_student_id uuid references student_profiles(id) on delete cascade,
  token_hash text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references study_rooms(id) on delete cascade,
  sender_id uuid references student_profiles(id) on delete set null,
  role text not null default 'student' check (role in ('student','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists idx_courses_owner on courses(owner_id);
create index if not exists idx_enrollments_student on enrollments(student_id);
create index if not exists idx_sources_course on private_sources(course_id);
create index if not exists idx_chunks_source on source_chunks(source_id);
create index if not exists idx_lessons_module on lessons(module_id);
create index if not exists idx_battles_student on boss_battles(student_id);
create index if not exists idx_planner_student_time on planner_events(student_id, starts_at);
create index if not exists idx_notifications_student on notifications(student_id, scheduled_for);
create index if not exists idx_room_messages_room on room_messages(room_id, created_at);

-- ---------------------------------------------------------------------------
-- Authorization helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_verified_student() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from student_profiles
    where id = auth.uid() and verification_status = 'verified'
  );
$$;

create or replace function public.is_course_owner(course_uuid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from courses where id = course_uuid and owner_id = auth.uid());
$$;

create or replace function public.is_room_member(room_uuid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from room_memberships where room_id = room_uuid and student_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table student_profiles enable row level security;
alter table courses enable row level security;
alter table enrollments enable row level security;
alter table private_sources enable row level security;
alter table shared_knowledge_assets enable row level security;
alter table class_resources enable row level security;
alter table companion_conversations enable row level security;
alter table companion_messages enable row level security;
alter table boss_battles enable row level security;
alter table attendance_records enable row level security;
alter table planner_events enable row level security;
alter table notifications enable row level security;
alter table study_rooms enable row level security;
alter table room_memberships enable row level security;
alter table room_messages enable row level security;

drop policy if exists "profile self read" on student_profiles;
create policy "profile self read" on student_profiles
  for select using (id = auth.uid() or (public.is_verified_student() and false));

drop policy if exists "profile self update" on student_profiles;
create policy "profile self update" on student_profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "courses owner all" on courses;
create policy "courses owner all" on courses
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "courses enrolled read" on courses;
create policy "courses enrolled read" on courses
  for select using (
    exists (select 1 from enrollments e
            where e.course_id = courses.id and e.student_id = auth.uid() and e.status = 'verified')
  );

drop policy if exists "enrollments self" on enrollments;
create policy "enrollments self" on enrollments
  for select using (student_id = auth.uid());

drop policy if exists "private sources owner" on private_sources;
create policy "private sources owner" on private_sources
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "shared assets course members" on shared_knowledge_assets;
create policy "shared assets course members" on shared_knowledge_assets
  for select using (
    approved and exists (
      select 1 from enrollments e
      where e.course_id = shared_knowledge_assets.course_id
        and e.student_id = auth.uid() and e.status = 'verified'
    )
  );

drop policy if exists "class resources verified class" on class_resources;
create policy "class resources verified class" on class_resources
  for select using (
    approved and exists (
      select 1 from enrollments e
      where e.course_id = class_resources.course_id
        and e.student_id = auth.uid() and e.status = 'verified'
    )
  );

drop policy if exists "conversations self" on companion_conversations;
create policy "conversations self" on companion_conversations
  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

drop policy if exists "messages via conversation" on companion_messages;
create policy "messages via conversation" on companion_messages
  for all using (
    exists (select 1 from companion_conversations c
            where c.id = companion_messages.conversation_id and c.student_id = auth.uid())
  );

drop policy if exists "battles self" on boss_battles;
create policy "battles self" on boss_battles
  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

drop policy if exists "attendance self" on attendance_records;
create policy "attendance self" on attendance_records
  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

drop policy if exists "planner self" on planner_events;
create policy "planner self" on planner_events
  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

drop policy if exists "notifications self" on notifications;
create policy "notifications self" on notifications
  for all using (student_id = auth.uid()) with check (student_id = auth.uid());

drop policy if exists "rooms member read" on study_rooms;
create policy "rooms member read" on study_rooms
  for select using (public.is_room_member(id) or owner_id = auth.uid());

drop policy if exists "rooms owner write" on study_rooms;
create policy "rooms owner write" on study_rooms
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "membership self read" on room_memberships;
create policy "membership self read" on room_memberships
  for select using (student_id = auth.uid() or public.is_room_member(room_id));

drop policy if exists "room messages members" on room_messages;
create policy "room messages members" on room_messages
  for select using (public.is_room_member(room_id));

drop policy if exists "room messages insert members" on room_messages;
create policy "room messages insert members" on room_messages
  for insert with check (sender_id = auth.uid() and public.is_room_member(room_id));

-- NOTE: service-role access bypasses RLS. Server routes must re-check course
-- ownership / enrollment before performing privileged writes on a student's
-- behalf, and must never return private storage URLs or Student IDs.
