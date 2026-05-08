"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import type {
  ConfidenceLevel,
  MistakeType,
  OptionKey,
  QuizMode,
} from "@/lib/quiz/types"
import { selectQuestions } from "@/lib/quiz/selection"
import {
  autoClassifyMistake,
  calcMasteryDelta,
  expectedSecondsForDifficulty,
} from "@/lib/quiz/scoring"

type CreateInput = {
  mode: QuizMode
  count: number
  durationSeconds?: number | null
  topicId?: string
  chapterId?: string
  subjectId?: string
  title?: string
}

export async function createSessionAction(input: CreateInput) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const pool = await selectQuestions(supabase, {
    mode: input.mode,
    subjectId: input.subjectId,
    chapterId: input.chapterId,
    topicId: input.topicId,
    count: input.count,
  })

  if (pool.length === 0) {
    return { ok: false as const, error: "No questions available for this scope yet." }
  }

  const total = pool.length
  const title = input.title ?? defaultTitle(input.mode, total)

  const { data: session, error: sErr } = await supabase
    .from("quiz_sessions")
    .insert({
      user_id: user.id,
      mode: input.mode,
      status: "in_progress",
      subject_id: input.subjectId ?? null,
      chapter_id: input.chapterId ?? null,
      topic_id: input.topicId ?? null,
      title,
      total_questions: total,
      duration_seconds: input.durationSeconds ?? null,
    })
    .select("id")
    .single()

  if (sErr || !session) {
    return { ok: false as const, error: sErr?.message ?? "Failed to create session" }
  }

  const sessionId = session.id

  // Insert pool in order
  const rows = pool.map((q, i) => ({
    session_id: sessionId,
    position: i,
    question_id: q.id,
    difficulty_at_time: q.difficulty,
  }))
  const { error: qErr } = await supabase.from("quiz_session_questions").insert(rows)
  if (qErr) {
    return { ok: false as const, error: qErr.message }
  }

  return { ok: true as const, sessionId }
}

type SubmitInput = {
  sessionId: string
  questionId: string
  position: number
  selectedOption: OptionKey | null // null = skipped
  timeSpentSeconds: number
  confidence: ConfidenceLevel | null
  answerChanges: number
  flagged: boolean
}

export async function submitAnswerAction(input: SubmitInput) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: "Not authenticated" }

  // Fetch question for correctness + meta
  const { data: q } = await supabase
    .from("questions")
    .select("id, correct_option, difficulty, topic_id")
    .eq("id", input.questionId)
    .maybeSingle()
  if (!q) return { ok: false as const, error: "Question not found" }

  const isCorrect =
    input.selectedOption !== null && input.selectedOption === q.correct_option

  const masteryDelta = calcMasteryDelta(isCorrect, q.difficulty, input.confidence)

  const mistake = autoClassifyMistake({
    isCorrect,
    timeSpentSeconds: input.timeSpentSeconds,
    answerChanges: input.answerChanges,
    confidence: input.confidence,
    avgTimeForQuestion: expectedSecondsForDifficulty(q.difficulty),
  })

  // Upsert attempt
  const { error: aErr } = await supabase.from("question_attempts").upsert(
    {
      user_id: user.id,
      question_id: q.id,
      session_id: input.sessionId,
      position: input.position,
      selected_option: input.selectedOption,
      is_correct: isCorrect,
      time_spent_seconds: input.timeSpentSeconds,
      confidence_level: input.confidence,
      mistake_type: mistake,
      answer_changes: input.answerChanges,
      flagged: input.flagged,
      difficulty_at_time: q.difficulty,
      mastery_delta: masteryDelta,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,question_id,session_id" as never },
  )
  if (aErr) {
    // Fallback if upsert conflict spec missing — try insert (first time) or update
    await supabase
      .from("question_attempts")
      .delete()
      .eq("user_id", user.id)
      .eq("question_id", q.id)
      .eq("session_id", input.sessionId)
    await supabase.from("question_attempts").insert({
      user_id: user.id,
      question_id: q.id,
      session_id: input.sessionId,
      position: input.position,
      selected_option: input.selectedOption,
      is_correct: isCorrect,
      time_spent_seconds: input.timeSpentSeconds,
      confidence_level: input.confidence,
      mistake_type: mistake,
      answer_changes: input.answerChanges,
      flagged: input.flagged,
      difficulty_at_time: q.difficulty,
      mastery_delta: masteryDelta,
    })
  }

  // Update session pointer + activity
  await supabase
    .from("quiz_sessions")
    .update({
      current_index: Math.max(input.position + 1, 0),
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", input.sessionId)

  return { ok: true as const, isCorrect, mistake, masteryDelta }
}

export async function pauseSessionAction(sessionId: string, elapsedSeconds: number) {
  const supabase = await createClient()
  await supabase
    .from("quiz_sessions")
    .update({
      status: "paused",
      elapsed_seconds: elapsedSeconds,
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", sessionId)
  revalidatePath("/dashboard/quiz")
  return { ok: true as const }
}

export async function resumeSessionAction(sessionId: string) {
  const supabase = await createClient()
  await supabase
    .from("quiz_sessions")
    .update({ status: "in_progress", last_activity_at: new Date().toISOString() })
    .eq("id", sessionId)
  revalidatePath("/dashboard/quiz")
  return { ok: true as const }
}

export async function completeSessionAction(
  sessionId: string,
  elapsedSeconds: number,
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: "Not authenticated" }

  const { data: session } = await supabase
    .from("quiz_sessions")
    .select("id, total_questions")
    .eq("id", sessionId)
    .maybeSingle()
  if (!session) return { ok: false as const, error: "Session not found" }

  const { data: attempts } = await supabase
    .from("question_attempts")
    .select("is_correct, time_spent_seconds, mastery_delta, question_id")
    .eq("session_id", sessionId)

  const total = session.total_questions
  const answered = (attempts ?? []).length
  const correct = (attempts ?? []).filter((a) => a.is_correct).length
  const totalTime = (attempts ?? []).reduce(
    (acc, a) => acc + (a.time_spent_seconds ?? 0),
    0,
  )
  const accuracy = answered === 0 ? 0 : (correct / total) * 100
  const avgTime = answered === 0 ? 0 : totalTime / answered

  await supabase
    .from("quiz_sessions")
    .update({
      status: "completed",
      score: correct,
      accuracy: Number(accuracy.toFixed(2)),
      avg_time_seconds: Number(avgTime.toFixed(2)),
      elapsed_seconds: elapsedSeconds,
      completed_at: new Date().toISOString(),
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", sessionId)

  // Aggregate mastery per topic
  const { data: qMeta } = await supabase
    .from("questions")
    .select("id, topic_id")
    .in(
      "id",
      (attempts ?? []).map((a) => a.question_id),
    )

  const topicMap = new Map<string, string | null>()
  for (const q of qMeta ?? []) topicMap.set(q.id, q.topic_id)

  const perTopic = new Map<
    string,
    { attempts: number; correct: number; delta: number }
  >()
  for (const a of attempts ?? []) {
    const tid = topicMap.get(a.question_id)
    if (!tid) continue
    const cur = perTopic.get(tid) ?? { attempts: 0, correct: 0, delta: 0 }
    cur.attempts += 1
    cur.correct += a.is_correct ? 1 : 0
    cur.delta += a.mastery_delta ?? 0
    perTopic.set(tid, cur)
  }

  for (const [topicId, agg] of perTopic) {
    await supabase.rpc("apply_topic_progress_delta", {
      p_user_id: user.id,
      p_topic_id: topicId,
      p_attempts_inc: agg.attempts,
      p_correct_inc: agg.correct,
      p_mastery_delta: agg.delta,
    })
  }

  revalidatePath("/dashboard/quiz")
  revalidatePath("/dashboard")
  return { ok: true as const }
}

export async function classifyMistakeAction(
  sessionId: string,
  questionId: string,
  mistakeType: MistakeType,
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: "Not authenticated" }

  await supabase
    .from("question_attempts")
    .update({ mistake_type: mistakeType, updated_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("session_id", sessionId)
    .eq("question_id", questionId)

  revalidatePath(`/dashboard/quiz/${sessionId}/review`)
  return { ok: true as const }
}

export async function retryIncorrectAction(sessionId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: src } = await supabase
    .from("quiz_sessions")
    .select("mode, title")
    .eq("id", sessionId)
    .maybeSingle()
  if (!src) return { ok: false as const, error: "Session not found" }

  const { data: attempts } = await supabase
    .from("question_attempts")
    .select("question_id, is_correct")
    .eq("session_id", sessionId)
  const wrong = (attempts ?? []).filter((a) => !a.is_correct).map((a) => a.question_id)
  if (wrong.length === 0) {
    return { ok: false as const, error: "No incorrect answers to retry." }
  }

  // Need difficulties to seed difficulty_at_time
  const { data: qs } = await supabase
    .from("questions")
    .select("id, difficulty")
    .in("id", wrong)
  const diffMap = new Map<string, number>()
  for (const q of qs ?? []) diffMap.set(q.id, q.difficulty)

  const { data: newSession, error: sErr } = await supabase
    .from("quiz_sessions")
    .insert({
      user_id: user.id,
      mode: "practice",
      status: "in_progress",
      title: `Retry — ${src.title}`,
      total_questions: wrong.length,
      meta: { retry_of: sessionId },
    })
    .select("id")
    .single()
  if (sErr || !newSession) {
    return { ok: false as const, error: sErr?.message ?? "Failed to create retry" }
  }

  const rows = wrong.map((qid, i) => ({
    session_id: newSession.id,
    position: i,
    question_id: qid,
    difficulty_at_time: diffMap.get(qid) ?? 3,
  }))
  await supabase.from("quiz_session_questions").insert(rows)

  return { ok: true as const, sessionId: newSession.id }
}

function defaultTitle(mode: QuizMode, count: number): string {
  switch (mode) {
    case "adaptive":
      return `Adaptive · ${count} Qs`
    case "timed":
      return `Timed · ${count} Qs`
    case "topic":
      return `Topic Practice · ${count} Qs`
    case "chapter":
      return `Chapter Test · ${count} Qs`
    case "subject":
      return `Subject Test · ${count} Qs`
    case "full_mock":
      return `Full NEET Mock · ${count} Qs`
    default:
      return `Practice · ${count} Qs`
  }
}
