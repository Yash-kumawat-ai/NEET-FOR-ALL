alter table public.intelligence_snapshots drop constraint if exists intelligence_snapshots_kind_check;
alter table public.intelligence_snapshots add constraint intelligence_snapshots_kind_check
  check (kind in ('urgency_queue','daily_plan','neet_dna','calibration','dashboard_stats','session_quality','insights'));

create index if not exists idx_tp_composite on public.topic_progress(user_id, topic_id, status, mastery);
create index if not exists idx_qa_composite on public.question_attempts(user_id, session_id, is_correct, confidence_level, mistake_type);

create index if not exists idx_q_session on public.quiz_session_questions(session_id, position);
create index if not exists idx_q_session_difficulty on public.quiz_session_questions(session_id, difficulty_at_time);

create index if not exists idx_flashcard_decks_user on public.flashcard_decks(user_id, created_at desc);
create index if not exists idx_flashcards_deck on public.flashcards(deck_id);
create index if not exists idx_flashcard_reviews_user_card on public.flashcard_reviews(user_id, flashcard_id);
create index if not exists idx_flashcard_reviews_next on public.flashcard_reviews(user_id, next_review_at);

create index if not exists idx_study_blocks_user_day on public.study_blocks(user_id, day_of_week, start_time);
create index if not exists idx_study_blocks_completed on public.study_blocks(user_id, completed) where completed = false;

create index if not exists idx_profiles_onboarding on public.profiles(id, onboarding_complete) where onboarding_complete = false;

alter table public.question_attempts drop constraint if exists question_attempts_user_question_session_key;
alter table public.question_attempts add constraint question_attempts_user_question_session_key
  unique (user_id, question_id, session_id);

alter table public.topic_progress drop constraint if exists tp_user_topic_key;
alter table public.topic_progress add constraint tp_user_topic_key
  unique (user_id, topic_id);

drop function if exists delete_user_study_blocks;

create or replace function delete_user_study_blocks(p_user_id uuid)
returns void as $$
  delete from study_blocks where user_id = p_user_id;
$$ language sql security definer;