create index if not exists idx_qa_user_created on public.question_attempts(user_id, created_at desc);
create index if not exists idx_qs_user_started on public.quiz_sessions(user_id, started_at desc);
create index if not exists idx_qs_user_completed_full on public.quiz_sessions(user_id, completed_at desc) where status = 'completed';
create index if not exists idx_tp_user_mastery on public.topic_progress(user_id, mastery);
create index if not exists idx_tp_user_review on public.topic_progress(user_id, last_studied_at desc);

create table if not exists public.intelligence_snapshots (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('neet_dna','daily_plan','urgency_queue','dashboard_insights')),
  scope_key text not null default 'current',
  payload jsonb not null,
  
  generated_at timestamptz not null default now(),
  primary key (user_id, kind, scope_key)
);

create index if not exists idx_is_user_kind on public.intelligence_snapshots(user_id, kind, generated_at desc);

alter table public.intelligence_snapshots enable row level security;
drop policy if exists "is_own" on public.intelligence_snapshots;
create policy "is_own" on public.intelligence_snapshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
