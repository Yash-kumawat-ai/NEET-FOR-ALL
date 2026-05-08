import { createClient } from "@/lib/supabase/server"
import type { StatTilesData } from "@/components/dashboard/stat-tiles"

/**
 * Aggregated numbers for the dashboard tiles.
 * Pulls only the user's own data; never invents zeros into "—" — if there's
 * no signal, we return null and let the UI render an em-dash.
 */
export async function getStatTilesData(userId: string): Promise<StatTilesData> {
  const supabase = await createClient()

  const [
    topicsTotalRes,
    progressRes,
    recentAttemptsRes,
    totalAttemptsRes,
  ] = await Promise.all([
    supabase.from("topics").select("id", { count: "exact", head: true }),
    supabase
      .from("topic_progress")
      .select("status, mastery")
      .eq("user_id", userId),
    supabase
      .from("question_attempts")
      .select("is_correct, time_taken_seconds, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("question_attempts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
  ])

  const topicsTotal = topicsTotalRes.count ?? 0
  const progress = (progressRes.data ?? []) as { status: string; mastery: number }[]
  const topicsStarted = progress.filter((p) => p.status !== "not_started").length
  const topicsMastered = progress.filter((p) => p.status === "mastered").length

  const recent = (recentAttemptsRes.data ?? []) as {
    is_correct: boolean
    time_taken_seconds: number | null
  }[]
  const recentAccuracy =
    recent.length > 0
      ? Math.round((recent.filter((r) => r.is_correct).length / recent.length) * 100)
      : null
  const timed = recent.filter(
    (r): r is { is_correct: boolean; time_taken_seconds: number } =>
      typeof r.time_taken_seconds === "number",
  )
  const avgTimeSeconds =
    timed.length > 0
      ? Math.round(timed.reduce((s, r) => s + r.time_taken_seconds, 0) / timed.length)
      : null

  return {
    topicsStarted,
    topicsTotal,
    topicsMastered,
    recentAccuracy,
    totalAttempts: totalAttemptsRes.count ?? 0,
    avgTimeSeconds,
  }
}

/**
 * Returns the last-7-day study integrity:
 *   - activeDayIsoDates: "YYYY-MM-DD" of days the user studied (sessions or attempts)
 *   - currentStreak: consecutive days of activity ending today
 */
export async function getStreakData(
  userId: string,
): Promise<{ activeDays: string[]; streak: number }> {
  const supabase = await createClient()

  const since = new Date()
  since.setHours(0, 0, 0, 0)
  since.setDate(since.getDate() - 89) // look back 90 days for streak math

  const [sessionsRes, attemptsRes] = await Promise.all([
    supabase
      .from("quiz_sessions")
      .select("started_at")
      .eq("user_id", userId)
      .gte("started_at", since.toISOString()),
    supabase
      .from("question_attempts")
      .select("created_at")
      .eq("user_id", userId)
      .gte("created_at", since.toISOString()),
  ])

  const dates = new Set<string>()
  for (const r of (sessionsRes.data ?? []) as { started_at: string }[]) {
    dates.add(new Date(r.started_at).toISOString().slice(0, 10))
  }
  for (const r of (attemptsRes.data ?? []) as { created_at: string }[]) {
    dates.add(new Date(r.created_at).toISOString().slice(0, 10))
  }

  // Last 7 days for the sparkline
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const last7: string[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    if (dates.has(iso)) last7.push(iso)
  }

  // Current streak: walk backwards from today
  let streak = 0
  for (let i = 0; i < 90; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    if (dates.has(iso)) streak += 1
    else break
  }

  return { activeDays: last7, streak }
}
