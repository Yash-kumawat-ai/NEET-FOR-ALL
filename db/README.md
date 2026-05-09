# NEET-LAB Database Snapshot

This folder is a complete, replayable export of the project's Supabase database.
Every `.sql` file in `migrations/` is one migration that was applied, in order,
to the live database. Together they reproduce **the entire schema and all
seeded reference data** (subjects, chapters, topics, questions, mock tests).

## What's in this snapshot

**Schema (tables, indexes, RLS policies, functions):**

- `profiles` — auth-linked user profile
- `subjects`, `chapters`, `topics`, `concepts` — the syllabus tree
- `questions`, `pyqs`, `mock_tests` — the question bank
- `topic_progress`, `concept_progress`, `bookmarks`, `question_attempts` — per-user progress
- `quiz_sessions`, `quiz_session_questions` — adaptive quiz engine
- `intelligence_snapshots` — cache for NEET DNA, daily plan, etc.
- `apply_topic_progress_delta(...)` — RPC used to roll mastery up after a quiz
- `handle_new_user()` trigger — auto-creates a profile on signup

**Seeded reference data:**

- 3 subjects: Physics, Chemistry, Biology
- 87 chapters across class 11 + 12 with NEET weightages
- 40+ topics covering high-weightage chapters
- ~50 NEET MCQs with explanations, difficulty, and PYQ year tagging
- 4 mock tests (full + per-subject sectionals)

**What is NOT included:**

User-specific rows (your own `profiles`, `topic_progress`, `quiz_sessions`,
`question_attempts`, etc.) are **not** dumped because they belong to individual
authenticated users and are protected by Row Level Security. To export your own
data, run the queries below while signed in.

## How to replay this on a fresh Supabase project

1. Create a new Supabase project.
2. Open the SQL editor.
3. Run each file in `migrations/` in **filename order** (the timestamp prefix
   is the canonical order):

   ```
   20260507165422_create_profiles.sql
   20260507172415_phase1_reference_tables.sql
   20260507172448_phase1_user_tables.sql
   20260507172632_phase1_seed_syllabus_v2.sql
   20260507172753_phase1_seed_topics_and_content.sql
   20260508084258_phase1_quiz_engine_schema.sql
   20260508084258_phase1_seed_question_bank.sql
   20260508084643_phase1_question_attempts_unique.sql
   20260508090945_intelligence_layer_indexes_and_cache.sql
   ```

   Every migration is **idempotent** (uses `if not exists` / `on conflict`),
   so re-running them is safe.

4. Point the app at the new project by setting these env vars:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

## Exporting your own user data

If you want a CSV of *your* attempts and sessions, run these in the Supabase
SQL editor while signed in as yourself (RLS will scope to your row only):

```sql
-- Your quiz sessions
select * from public.quiz_sessions order by started_at desc;

-- Your question attempts
select * from public.question_attempts order by created_at desc;

-- Your topic progress
select tp.*, t.name as topic_name, t.slug as topic_slug
from public.topic_progress tp
join public.topics t on t.id = tp.topic_id
order by tp.updated_at desc;

-- Your bookmarks
select * from public.bookmarks order by created_at desc;
```

Use the SQL editor's "Download CSV" button on each result.
