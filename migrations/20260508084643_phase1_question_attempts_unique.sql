-- Allow upsert of an attempt within a session (re-answer overwrites)
create unique index if not exists ux_qa_user_session_question
  on public.question_attempts (user_id, session_id, question_id)
  where session_id is not null;
