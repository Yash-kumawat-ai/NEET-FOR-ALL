create table if not exists public.topic_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','learning','revising','mastered')),
  mastery int not null default 0 check (mastery between 0 and 100),
  last_studied_at timestamptz,
  next_review_at timestamptz,
  attempts int not null default 0,
  correct int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);
create index if not exists idx_topic_progress_user on public.topic_progress(user_id, status);
create index if not exists idx_topic_progress_review on public.topic_progress(user_id, next_review_at) where next_review_at is not null;

create table if not exists public.concept_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  concept_id uuid not null references public.concepts(id) on delete cascade,
  mastery int not null default 0 check (mastery between 0 and 100),
  last_studied_at timestamptz,
  primary key (user_id, concept_id)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('topic','question','pyq')),
  topic_id uuid references public.topics(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists idx_bookmarks_user on public.bookmarks(user_id, created_at desc);

create table if not exists public.question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_option text,
  is_correct boolean,
  time_spent_seconds int default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_attempts_user_q on public.question_attempts(user_id, question_id);
create index if not exists idx_attempts_user_time on public.question_attempts(user_id, created_at desc);

alter table public.topic_progress enable row level security;
alter table public.concept_progress enable row level security;
alter table public.bookmarks enable row level security;
alter table public.question_attempts enable row level security;

drop policy if exists "topic_progress_own" on public.topic_progress;
drop policy if exists "concept_progress_own" on public.concept_progress;
drop policy if exists "bookmarks_own" on public.bookmarks;
drop policy if exists "attempts_own" on public.question_attempts;

create policy "topic_progress_own" on public.topic_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "concept_progress_own" on public.concept_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "bookmarks_own" on public.bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attempts_own" on public.question_attempts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
