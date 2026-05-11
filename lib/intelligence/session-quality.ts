import { createClient } from "@/lib/supabase/server"
import { backfillSnapshot } from "./snapshots"
import type { SessionQualityReport } from "./types"

const MIN_SESSIONS = 3
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export async function getSessionQualityReport(
  userId: string,
): Promise<SessionQualityReport> {
  return backfillSnapshot(userId, "session_quality", async () => {
    return computeSessionQuality(userId)
  })
}

async function computeSessionQuality(userId: string): Promise<SessionQualityReport> {
  const supabase = await createClient()
  const { data: sessions } = await supabase
    .from("quiz_sessions")
    .select(
      "started_at, completed_at, total_questions, score, accuracy, elapsed_seconds, status",
    )
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("started_at", { ascending: false })
    .limit(60)

  type S = {
    started_at: string
    completed_at: string | null
    total_questions: number
    score: number
    accuracy: number
    elapsed_seconds: number
    status: string
  }
  const arr = (sessions ?? []) as S[]

  if (arr.length < MIN_SESSIONS) {
    return { insufficient_data: true, sessionsNeeded: MIN_SESSIONS - arr.length }
  }

  const totalQuestions = arr.reduce((sum, s) => sum + (s.total_questions ?? 0), 0)
  const avgQuestionsPerSession = totalQuestions / arr.length
  const avgMinutes =
    arr.reduce((sum, s) => sum + (s.elapsed_seconds ?? 0), 0) / arr.length / 60
  const avgAccuracy =
    arr.reduce((sum, s) => sum + Number(s.accuracy ?? 0), 0) / arr.length

  // Best hour: bucket by start hour, weight by accuracy * questions.
  const hourBuckets = new Map<number, { score: number; weight: number }>()
  const dayBuckets = new Map<number, { score: number; weight: number }>()
  for (const s of arr) {
    const d = new Date(s.started_at)
    const h = d.getHours()
    const dow = d.getDay()
    const acc = Number(s.accuracy ?? 0)
    const w = s.total_questions || 1
    const hb = hourBuckets.get(h) ?? { score: 0, weight: 0 }
    hb.score += acc * w
    hb.weight += w
    hourBuckets.set(h, hb)
    const db = dayBuckets.get(dow) ?? { score: 0, weight: 0 }
    db.score += acc * w
    db.weight += w
    dayBuckets.set(dow, db)
  }

  let bestHour: number | null = null
  let bestHourAcc = -1
  for (const [h, b] of hourBuckets) {
    if (b.weight < 5) continue
    const acc = b.score / b.weight
    if (acc > bestHourAcc) {
      bestHourAcc = acc
      bestHour = h
    }
  }

  let bestDow: number | null = null
  let bestDowAcc = -1
  for (const [d, b] of dayBuckets) {
    if (b.weight < 5) continue
    const acc = b.score / b.weight
    if (acc > bestDowAcc) {
      bestDowAcc = acc
      bestDow = d
    }
  }

  // Fatigue: long sessions where accuracy drops vs short sessions.
  const short = arr.filter((s) => s.elapsed_seconds < 15 * 60)
  const long = arr.filter((s) => s.elapsed_seconds >= 30 * 60)
  let fatigueAfterMinutes: number | null = null
  if (short.length >= 2 && long.length >= 2) {
    const sa = short.reduce((s, x) => s + Number(x.accuracy ?? 0), 0) / short.length
    const la = long.reduce((s, x) => s + Number(x.accuracy ?? 0), 0) / long.length
    if (la < sa - 8) {
      // pick the median minutes of long sessions
      const minutes = long
        .map((s) => s.elapsed_seconds / 60)
        .sort((a, b) => a - b)[Math.floor(long.length / 2)]
      fatigueAfterMinutes = Math.round(minutes)
    }
  }

  // Streak integrity: % of last 14 days with at least one completed session.
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = new Set<string>()
  for (const s of arr) {
    const d = new Date(s.started_at)
    d.setHours(0, 0, 0, 0)
    const diff = Math.round((today.getTime() - d.getTime()) / (24 * 60 * 60 * 1000))
    if (diff >= 0 && diff < 14) days.add(d.toISOString().slice(0, 10))
  }
  const streakIntegrity = Math.round((days.size / 14) * 100)

  return {
    insufficient_data: false,
    avgAccuracy: Math.round(avgAccuracy * 10) / 10,
    avgQuestionsPerSession: Math.round(avgQuestionsPerSession * 10) / 10,
    avgMinutes: Math.round(avgMinutes),
    bestHour,
    bestDayName: bestDow == null ? null : DAY_NAMES[bestDow],
    fatigueAfterMinutes,
    streakIntegrity,
  }
}
