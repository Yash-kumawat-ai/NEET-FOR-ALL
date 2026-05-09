create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  color text not null default 'cyan',
  icon text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  slug text not null,
  name text not null,
  class_level smallint not null check (class_level in (11, 12)),
  neet_weightage numeric(4,2) default 0,
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (subject_id, slug)
);
create index if not exists idx_chapters_subject on public.chapters(subject_id, position);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  slug text not null,
  name text not null,
  summary text,
  estimated_minutes int default 30,
  difficulty smallint not null default 2 check (difficulty between 1 and 5),
  neet_weightage numeric(4,2) default 0,
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (chapter_id, slug)
);
create index if not exists idx_topics_chapter on public.topics(chapter_id, position);

create table if not exists public.concepts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  formula text,
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (topic_id, slug)
);
create index if not exists idx_concepts_topic on public.concepts(topic_id, position);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references public.topics(id) on delete set null,
  concept_id uuid references public.concepts(id) on delete set null,
  body text not null,
  options jsonb not null,
  correct_option text not null,
  explanation text,
  difficulty smallint default 2 check (difficulty between 1 and 5),
  source text default 'curated',
  created_at timestamptz not null default now()
);
create index if not exists idx_questions_topic on public.questions(topic_id);
create index if not exists idx_questions_concept on public.questions(concept_id);

create table if not exists public.pyqs (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  exam_year int not null,
  exam_name text not null default 'NEET',
  created_at timestamptz not null default now()
);
create index if not exists idx_pyqs_year on public.pyqs(exam_year desc);

create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  kind text not null check (kind in ('full','subject','chapter','custom')),
  subject_id uuid references public.subjects(id) on delete set null,
  chapter_id uuid references public.chapters(id) on delete set null,
  duration_minutes int not null default 180,
  total_questions int not null default 180,
  description text,
  created_at timestamptz not null default now()
);

alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.topics enable row level security;
alter table public.concepts enable row level security;
alter table public.questions enable row level security;
alter table public.pyqs enable row level security;
alter table public.mock_tests enable row level security;

drop policy if exists "subjects_read" on public.subjects;
drop policy if exists "chapters_read" on public.chapters;
drop policy if exists "topics_read" on public.topics;
drop policy if exists "concepts_read" on public.concepts;
drop policy if exists "questions_read" on public.questions;
drop policy if exists "pyqs_read" on public.pyqs;
drop policy if exists "mock_tests_read" on public.mock_tests;

create policy "subjects_read" on public.subjects for select using (true);
create policy "chapters_read" on public.chapters for select using (true);
create policy "topics_read" on public.topics for select using (true);
create policy "concepts_read" on public.concepts for select using (true);
create policy "questions_read" on public.questions for select using (true);
create policy "pyqs_read" on public.pyqs for select using (true);
create policy "mock_tests_read" on public.mock_tests for select using (true);
