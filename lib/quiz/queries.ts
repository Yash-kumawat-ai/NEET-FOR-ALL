import { createClient } from "@/lib/supabase/server"
import type {
  ConfidenceLevel,
  MistakeType,
  OptionKey,
  QuestionPayload,
  QuizMode,
  QuizStatus,
  SessionAttempt,
  SessionSummary,
} from "./types"

export async function getSessionSummary(
  sessionId: string,
): Promise<SessionSummary | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("quiz_sessions")
    .select("*")
    .eq("id", sessionId)
    .maybeSingle()
  if (!data) return null
  return {
    id: data.id,
    mode: data.mode as QuizMode,
    status: data.status as QuizStatus,
    title: data.title,
    totalQuestions: data.total_questions,
    currentIndex: data.current_index,
    score: data.score,
    accuracy: Number(data.accuracy),
    durationSeconds: data.duration_seconds,
    elapsedSeconds: data.elapsed_seconds,
    startedAt: data.started_at,
    lastActivityAt: data.last_activity_at,
    completedAt: data.completed_at,
  }
}

export async function getResumableSessions(
  userId: string,
  limit = 5,
): Promise<SessionSummary[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("quiz_sessions")
    .select("*")
    .eq("user_id", userId)
    .in("status", ["in_progress", "paused"])
    .order("last_activity_at", { ascending: false })
    .limit(limit)
  return (data ?? []).map((d) => ({
    id: d.id,
    mode: d.mode as QuizMode,
    status: d.status as QuizStatus,
    title: d.title,
    totalQuestions: d.total_questions,
    currentIndex: d.current_index,
    score: d.score,
    accuracy: Number(d.accuracy),
    durationSeconds: d.duration_seconds,
    elapsedSeconds: d.elapsed_seconds,
    startedAt: d.started_at,
    lastActivityAt: d.last_activity_at,
    completedAt: d.completed_at,
  }))
}

export async function getRecentSessions(
  userId: string,
  limit = 10,
): Promise<SessionSummary[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("quiz_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(limit)
  return (data ?? []).map((d) => ({
    id: d.id,
    mode: d.mode as QuizMode,
    status: d.status as QuizStatus,
    title: d.title,
    totalQuestions: d.total_questions,
    currentIndex: d.current_index,
    score: d.score,
    accuracy: Number(d.accuracy),
    durationSeconds: d.duration_seconds,
    elapsedSeconds: d.elapsed_seconds,
    startedAt: d.started_at,
    lastActivityAt: d.last_activity_at,
    completedAt: d.completed_at,
  }))
}

export async function getSessionQuestions(
  sessionId: string,
): Promise<QuestionPayload[]> {
  const supabase = await createClient()

  // Get question IDs in order
  const { data: rows } = await supabase
    .from("quiz_session_questions")
    .select("position, question_id")
    .eq("session_id", sessionId)
    .order("position")

  if (!rows || rows.length === 0) return []

  const questionIds = rows.map((r) => r.question_id)
  const { data: qs } = await supabase
    .from("questions")
    .select(
      `id, body, options, correct_option, explanation, difficulty, topic_id,
       topic:topics(slug, name,
         chapter:chapters(slug, subject:subjects(slug, name))
       ),
       pyqs(exam_year)`,
    )
    .in("id", questionIds)

  type QRow = {
    id: string
    body: string
    options: Record<OptionKey, string>
    correct_option: OptionKey
    explanation: string | null
    difficulty: number
    topic_id: string | null
    topic: {
      slug: string
      name: string
      chapter: {
        slug: string
        subject: { slug: string; name: string } | null
      } | null
    } | null
    pyqs: { exam_year: number }[] | null
  }

  const map = new Map<string, QRow>()
  for (const q of (qs ?? []) as unknown as QRow[]) map.set(q.id, q)

  return rows
    .map((r) => {
      const q = map.get(r.question_id)
      if (!q) return null
      const pyq = q.pyqs?.[0]
      return {
        id: q.id,
        body: q.body,
        options: q.options,
        correctOption: q.correct_option,
        explanation: q.explanation,
        difficulty: q.difficulty,
        topicId: q.topic_id,
        topicSlug: q.topic?.slug ?? null,
        topicName: q.topic?.name ?? null,
        chapterSlug: q.topic?.chapter?.slug ?? null,
        subjectSlug: q.topic?.chapter?.subject?.slug ?? null,
        subjectName: q.topic?.chapter?.subject?.name ?? null,
        isPyq: !!pyq,
        pyqYear: pyq?.exam_year ?? null,
      } as QuestionPayload
    })
    .filter((x): x is QuestionPayload => x !== null)
}

export async function getSessionAttempts(
  sessionId: string,
): Promise<SessionAttempt[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("question_attempts")
    .select(
      "question_id, position, selected_option, is_correct, time_spent_seconds, confidence_level, flagged, answer_changes, mistake_type",
    )
    .eq("session_id", sessionId)
    .order("position")
  return (data ?? []).map((d) => ({
    questionId: d.question_id,
    position: d.position ?? 0,
    selectedOption: (d.selected_option as OptionKey) ?? null,
    isCorrect: d.is_correct,
    timeSpentSeconds: d.time_spent_seconds ?? 0,
    confidenceLevel: (d.confidence_level as ConfidenceLevel) ?? null,
    flagged: d.flagged ?? false,
    answerChanges: d.answer_changes ?? 0,
    mistakeType: (d.mistake_type as MistakeType) ?? null,
  }))
}
