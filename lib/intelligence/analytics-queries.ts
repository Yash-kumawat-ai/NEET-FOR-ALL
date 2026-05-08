import { createClient } from "@/lib/supabase/server"
import type { MistakeType } from "./types"

// ---------------- Accuracy trend over completed sessions ----------------
export type AccuracyPoint = {
  index: number // 1..N (oldest = 1)
  date: string // short label
  accuracy: number
  questions: number
}

export async function getAccuracyTrend(
  userId: string,
  limit = 20,
): Promise<AccuracyPoint[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("quiz_sessions")
    .select("started_at, accuracy, total_questions")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("started_at", { ascending: false })
    .limit(limit)

  type Row = { started_at: string; accuracy: number; total_questions: number }
  const rows = ((data ?? []) as Row[]).reverse() // oldest first
  return rows.map((r, i) => ({
    index: i + 1,
    date: new Date(r.started_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    accuracy: Math.round(Number(r.accuracy ?? 0)),
    questions: r.total_questions ?? 0,
  }))
}

// ---------------- Subject mix ----------------
export type SubjectSlice = {
  name: string
  color: string
  attempts: number
  accuracy: number
}

export async function getSubjectMix(userId: string): Promise<SubjectSlice[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("question_attempts")
    .select(
      `is_correct,
       question:questions!inner(
         topic:topics!inner(
           chapter:chapters!inner(
             subject:subjects!inner(name, color)
           )
         )
       )`,
    )
    .eq("user_id", userId)

  type Row = {
    is_correct: boolean
    question: {
      topic: { chapter: { subject: { name: string; color: string } } }
    }
  }
  const rows = (data ?? []) as unknown as Row[]
  const map = new Map<string, { color: string; attempts: number; correct: number }>()
  for (const r of rows) {
    const s = r.question?.topic?.chapter?.subject
    if (!s) continue
    const cur = map.get(s.name) ?? { color: s.color, attempts: 0, correct: 0 }
    cur.attempts += 1
    if (r.is_correct) cur.correct += 1
    map.set(s.name, cur)
  }
  return [...map.entries()].map(([name, v]) => ({
    name,
    color: v.color,
    attempts: v.attempts,
    accuracy: v.attempts > 0 ? Math.round((v.correct / v.attempts) * 100) : 0,
  }))
}

// ---------------- Mistake distribution ----------------
export type MistakeBar = {
  type: MistakeType
  label: string
  count: number
}

const MISTAKE_LABEL: Record<MistakeType, string> = {
  conceptual: "Conceptual",
  formula_recall: "Formula",
  careless: "Careless",
  time_pressure: "Time pressure",
  retention: "Retention",
  random_guess: "Guessing",
  panic: "Panic",
}

export async function getMistakeDistribution(userId: string): Promise<MistakeBar[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("question_attempts")
    .select("mistake_type")
    .eq("user_id", userId)
    .eq("is_correct", false)
    .not("mistake_type", "is", null)

  const counts = new Map<MistakeType, number>()
  const all: MistakeType[] = [
    "conceptual",
    "formula_recall",
    "careless",
    "time_pressure",
    "retention",
    "random_guess",
    "panic",
  ]
  for (const t of all) counts.set(t, 0)
  for (const r of (data ?? []) as { mistake_type: MistakeType }[]) {
    counts.set(r.mistake_type, (counts.get(r.mistake_type) ?? 0) + 1)
  }
  return all.map((t) => ({ type: t, label: MISTAKE_LABEL[t], count: counts.get(t) ?? 0 }))
}

// ---------------- Mastery heatmap (chapters across subjects) ----------------
export type ChapterCell = {
  subjectName: string
  subjectColor: string
  chapterName: string
  chapterSlug: string
  subjectSlug: string
  mastery: number // 0..100 averaged across topics in that chapter
  topicCount: number
  studiedCount: number
}

export async function getMasteryHeatmap(userId: string): Promise<ChapterCell[]> {
  const supabase = await createClient()
  const { data: topicsData } = await supabase
    .from("topics")
    .select(
      `id,
       chapter:chapters!inner(slug, name, position,
         subject:subjects!inner(slug, name, color)
       )`,
    )

  type T = {
    id: string
    chapter: {
      slug: string
      name: string
      position: number
      subject: { slug: string; name: string; color: string }
    }
  }
  const topics = (topicsData ?? []) as unknown as T[]
  if (topics.length === 0) return []
  const ids = topics.map((t) => t.id)

  const { data: progressData } = await supabase
    .from("topic_progress")
    .select("topic_id, mastery, status")
    .eq("user_id", userId)
    .in("topic_id", ids)

  const pmap = new Map<string, { mastery: number; status: string }>()
  for (const p of (progressData ?? []) as {
    topic_id: string
    mastery: number
    status: string
  }[]) {
    pmap.set(p.topic_id, { mastery: p.mastery ?? 0, status: p.status })
  }

  const acc = new Map<
    string,
    {
      key: string
      subjectName: string
      subjectColor: string
      subjectSlug: string
      chapterName: string
      chapterSlug: string
      sumMastery: number
      topicCount: number
      studiedCount: number
    }
  >()
  for (const t of topics) {
    const key = `${t.chapter.subject.slug}/${t.chapter.slug}`
    const prog = pmap.get(t.id)
    const cur = acc.get(key) ?? {
      key,
      subjectName: t.chapter.subject.name,
      subjectColor: t.chapter.subject.color,
      subjectSlug: t.chapter.subject.slug,
      chapterName: t.chapter.name,
      chapterSlug: t.chapter.slug,
      sumMastery: 0,
      topicCount: 0,
      studiedCount: 0,
    }
    cur.topicCount += 1
    cur.sumMastery += prog?.mastery ?? 0
    if (prog && prog.status !== "not_started") cur.studiedCount += 1
    acc.set(key, cur)
  }

  return [...acc.values()]
    .map((c) => ({
      subjectName: c.subjectName,
      subjectColor: c.subjectColor,
      subjectSlug: c.subjectSlug,
      chapterName: c.chapterName,
      chapterSlug: c.chapterSlug,
      mastery: c.topicCount > 0 ? Math.round(c.sumMastery / c.topicCount) : 0,
      topicCount: c.topicCount,
      studiedCount: c.studiedCount,
    }))
    .sort((a, b) => {
      if (a.subjectName !== b.subjectName) return a.subjectName.localeCompare(b.subjectName)
      return b.mastery - a.mastery
    })
}
