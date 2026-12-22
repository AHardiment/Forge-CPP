-- FORGE: Supabase / PostgreSQL schema for cloud mode
-- Run this in the Supabase SQL editor (or `supabase db push`).
--
-- Local mode does not use this file: progress lives in browser localStorage.
-- Cloud mode maps the ForgeStore snapshot onto the tables below. Every table
-- has row-level security so a learner can only read and write their own rows.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (one row per auth user)
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text not null check (char_length(display_name) between 1 and 64),
  goal          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  -- Gamification snapshot (mirrors ForgeStore)
  xp            integer not null default 0 check (xp >= 0),
  streak_current  integer not null default 0 check (streak_current >= 0),
  streak_longest  integer not null default 0 check (streak_longest >= 0),
  streak_last_active date,

  -- Settings (editor font, theme, standard, daily goal, motion)
  settings      jsonb not null default '{
    "editorFontSize": 14,
    "editorTheme": "forge-dark",
    "defaultStandard": "cpp20",
    "dailyGoalXp": 40,
    "soundEnabled": false,
    "reduceMotion": false
  }'::jsonb
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Create a profile row automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1), 'Learner'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Lesson progress
-- ---------------------------------------------------------------------------

create table if not exists public.lesson_progress (
  user_id           uuid not null references public.profiles (id) on delete cascade,
  lesson_id         text not null,
  started_at        timestamptz,
  completed_at      timestamptz,
  last_step_index   integer not null default 0,
  completed_step_ids text[] not null default '{}',
  solved_step_ids   text[] not null default '{}',
  quiz_correct      integer not null default 0,
  quiz_total        integer not null default 0,
  hints_used        integer not null default 0,
  exercises_solved  integer not null default 0,
  exercises_total   integer not null default 0,
  xp_earned         integer not null default 0,
  updated_at        timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create trigger lesson_progress_set_updated_at
before update on public.lesson_progress
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Problem progress (one row per learner and problem)
-- ---------------------------------------------------------------------------

create table if not exists public.problem_progress (
  user_id           uuid not null references public.profiles (id) on delete cascade,
  problem_id        text not null,
  attempts          integer not null default 0,
  solved            boolean not null default false,
  solved_at         timestamptz,
  hints_used        integer not null default 0,
  xp_earned         integer not null default 0,
  best_time_ms      integer,
  updated_at        timestamptz not null default now(),
  primary key (user_id, problem_id)
);

create trigger problem_progress_set_updated_at
before update on public.problem_progress
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Submissions (append-only history)
-- ---------------------------------------------------------------------------

create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  problem_id    text not null,
  problem_title text not null,
  source        text not null check (source in ('challenge', 'lesson', 'assessment', 'arena')),
  status        text not null check (status in ('passed', 'failed', 'compile_error', 'runtime_error', 'timeout', 'memory_limit', 'internal_error')),
  passed_count  integer not null default 0,
  total_count   integer not null default 0,
  time_ms       integer,
  hints_used    integer not null default 0,
  standard      text not null default 'cpp20' check (standard in ('cpp17', 'cpp20')),
  code          text,
  created_at    timestamptz not null default now()
);

create index if not exists submissions_user_created_idx on public.submissions (user_id, created_at desc);
create index if not exists submissions_user_problem_idx on public.submissions (user_id, problem_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Assessment attempts
-- ---------------------------------------------------------------------------

create table if not exists public.assessment_attempts (
  id                text primary key,             -- client-generated attempt id
  user_id           uuid not null references public.profiles (id) on delete cascade,
  assessment_id     text not null,
  started_at        timestamptz not null,
  completed_at      timestamptz not null,
  duration_sec      integer not null check (duration_sec >= 0),
  score             integer not null check (score between 0 and 100),
  passed            boolean not null default false,
  xp_earned         integer not null default 0,
  questions_solved  integer not null default 0,
  questions_total   integer not null default 0,
  tests_passed      integer not null default 0,
  tests_total       integer not null default 0,
  results           jsonb not null default '[]'::jsonb,   -- per-question result objects (no hidden test data)
  feedback          jsonb not null default '[]'::jsonb,   -- [{ tone, title, body }]
  suggested_topics  text[] not null default '{}',
  created_at        timestamptz not null default now()
);

create index if not exists assessment_attempts_user_idx on public.assessment_attempts (user_id, assessment_id, completed_at desc);

-- ---------------------------------------------------------------------------
-- Flashcards: SM-2 review state + learner-authored cards
-- ---------------------------------------------------------------------------

create table if not exists public.flashcard_reviews (
  user_id        uuid not null references public.profiles (id) on delete cascade,
  card_id        text not null,
  repetitions    integer not null default 0,
  interval_days  integer not null default 0,
  ease           numeric(4, 2) not null default 2.50,
  due_at         timestamptz,
  last_reviewed_at timestamptz,
  lapses         integer not null default 0,
  reviews        integer not null default 0,
  primary key (user_id, card_id)
);

create table if not exists public.custom_cards (
  id          text not null,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  front       text not null,
  back        text not null,
  topic_ids   text[] not null default '{}',
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);

-- ---------------------------------------------------------------------------
-- Achievements
-- ---------------------------------------------------------------------------

create table if not exists public.achievements (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  achievement_id text not null,
  unlocked_at  timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

-- ---------------------------------------------------------------------------
-- Learning analytics: daily activity and per-topic evidence
-- ---------------------------------------------------------------------------

create table if not exists public.activity_log (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  day          date not null,
  xp           integer not null default 0,
  minutes      integer not null default 0,
  lessons      integer not null default 0,
  problems     integer not null default 0,
  reviews      integer not null default 0,
  primary key (user_id, day)
);

create table if not exists public.topic_evidence (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  topic_id   text not null,
  correct    integer not null default 0,
  total      integer not null default 0,
  hints      integer not null default 0,
  last_at    timestamptz not null default now(),
  primary key (user_id, topic_id)
);

-- ---------------------------------------------------------------------------
-- Row-level security: owners only
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.problem_progress enable row level security;
alter table public.submissions enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.flashcard_reviews enable row level security;
alter table public.custom_cards enable row level security;
alter table public.achievements enable row level security;
alter table public.activity_log enable row level security;
alter table public.topic_evidence enable row level security;

-- Profiles: a user can read and update their own row (inserts happen via the signup trigger).
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Every other table is a simple owner check on user_id.
do $$
declare
  t text;
begin
  foreach t in array array[
    'lesson_progress', 'problem_progress', 'submissions', 'assessment_attempts',
    'flashcard_reviews', 'custom_cards', 'achievements', 'activity_log', 'topic_evidence'
  ]
  loop
    execute format('drop policy if exists "%s_select_own" on public.%I', t, t);
    execute format('drop policy if exists "%s_insert_own" on public.%I', t, t);
    execute format('drop policy if exists "%s_update_own" on public.%I', t, t);
    execute format('drop policy if exists "%s_delete_own" on public.%I', t, t);

    execute format('create policy "%s_select_own" on public.%I for select using (auth.uid() = user_id)', t, t);
    execute format('create policy "%s_insert_own" on public.%I for insert with check (auth.uid() = user_id)', t, t);
    execute format('create policy "%s_update_own" on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', t, t);
    execute format('create policy "%s_delete_own" on public.%I for delete using (auth.uid() = user_id)', t, t);
  end loop;
end;
$$;
