-- =================================================================
-- PHASE 1 — ADAPTIVE QUIZ ENGINE
-- =================================================================

-- Extend question_attempts with session + intelligence fields
alter table public.question_attempts
  add column if not exists session_id uuid,
  add column if not exists position int,
  add column if not exists confidence_level text check (confidence_level in ('low','medium','high')),
  add column if not exists mistake_type text check (mistake_type in (
    'conceptual','formula_recall','careless','time_pressure','retention','random_guess','panic'
  )),
  add column if not exists answer_changes int not null default 0,
  add column if not exists flagged boolean not null default false,
  add column if not exists difficulty_at_time smallint,
  add column if not exists mastery_delta int not null default 0,
  add column if not exists updated_at timestamptz not null default now();

-- Sessions table — the quiz container
create table if not exists public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in (
    'adaptive','practice','timed','topic','chapter','subject','full_mock'
  )),
  status text not null default 'in_progress' check (status in (
    'in_progress','paused','completed','abandoned'
  )),
  subject_id uuid references public.subjects(id) on delete set null,
  chapter_id uuid references public.chapters(id) on delete set null,
  topic_id   uuid references public.topics(id)   on delete set null,
  mock_test_id uuid references public.mock_tests(id) on delete set null,
  title text not null,
  total_questions int not null default 0,
  current_index int not null default 0,
  duration_seconds int,
  elapsed_seconds int not null default 0,
  score int not null default 0,
  accuracy numeric(5,2) not null default 0,
  avg_time_seconds numeric(6,2) not null default 0,
  meta jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_qs_user_status on public.quiz_sessions(user_id, status, last_activity_at desc);
create index if not exists idx_qs_user_completed on public.quiz_sessions(user_id, completed_at desc) where completed_at is not null;

create table if not exists public.quiz_session_questions (
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  position int not null,
  question_id uuid not null references public.questions(id) on delete cascade,
  difficulty_at_time smallint,
  primary key (session_id, position)
);

create index if not exists idx_qsq_session_q on public.quiz_session_questions(session_id, question_id);

alter table public.question_attempts
  drop constraint if exists question_attempts_session_id_fkey;
alter table public.question_attempts
  add constraint question_attempts_session_id_fkey
    foreign key (session_id) references public.quiz_sessions(id) on delete cascade;

create index if not exists idx_qa_session on public.question_attempts(session_id, position);
create index if not exists idx_qa_user_mistake on public.question_attempts(user_id, mistake_type) where mistake_type is not null;
create index if not exists idx_qa_user_confidence on public.question_attempts(user_id, confidence_level, is_correct);

alter table public.quiz_sessions enable row level security;
alter table public.quiz_session_questions enable row level security;

drop policy if exists "qs_own" on public.quiz_sessions;
create policy "qs_own" on public.quiz_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "qsq_via_session" on public.quiz_session_questions;
create policy "qsq_via_session" on public.quiz_session_questions
  for all using (
    exists (
      select 1 from public.quiz_sessions s
      where s.id = quiz_session_questions.session_id and s.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.quiz_sessions s
      where s.id = quiz_session_questions.session_id and s.user_id = auth.uid()
    )
  );

create or replace function public.apply_topic_progress_delta(
  p_user_id uuid,
  p_topic_id uuid,
  p_attempts_inc int,
  p_correct_inc int,
  p_mastery_delta int
) returns void
language plpgsql
security invoker
as $$
begin
  insert into public.topic_progress (user_id, topic_id, status, mastery, attempts, correct, last_studied_at, updated_at)
  values (
    p_user_id, p_topic_id,
    case when p_mastery_delta > 0 then 'learning' else 'learning' end,
    greatest(0, least(100, coalesce(p_mastery_delta, 0))),
    coalesce(p_attempts_inc, 0),
    coalesce(p_correct_inc, 0),
    now(), now()
  )
  on conflict (user_id, topic_id) do update set
    attempts = public.topic_progress.attempts + coalesce(p_attempts_inc, 0),
    correct  = public.topic_progress.correct  + coalesce(p_correct_inc, 0),
    mastery  = greatest(0, least(100, public.topic_progress.mastery + coalesce(p_mastery_delta, 0))),
    status   = case
                 when greatest(0, least(100, public.topic_progress.mastery + coalesce(p_mastery_delta, 0))) >= 85 then 'mastered'
                 when public.topic_progress.status = 'not_started' then 'learning'
                 else public.topic_progress.status
               end,
    last_studied_at = now(),
    updated_at = now();
end;
$$;
