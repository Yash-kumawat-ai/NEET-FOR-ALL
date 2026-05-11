import { createClient } from "@/lib/supabase/server"
import { getCachedSnapshot, setSnapshot } from "./snapshots"
import type { DailyPlanItem, Insight, StatTilesData, UrgencyTopic } from "./types"

const CACHE_TTL_MINUTES = 10

export type DashboardData = {
  fullName: string
  xp: number
  level: number
  nextLevelXp: number
  dailyPlan: DailyPlanItem[]
  insights: Insight[]
  urgencyQueue: UrgencyTopic[]
  statTiles: StatTilesData
  streakData: {
    streak: number
    activeDays: string[]
  }
  fromCache: boolean
}

async function computeDashboardData(
  userId: string,
  fullName: string,
): Promise<DashboardData> {
  const supabase = await createClient()

  const [
    profileRes,
    tilesRes,
    streakRes,
    recentAttemptsRes,
    sessionsRes,
    attemptsRes,
    progressRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("xp, level")
      .eq("id", userId)
      .maybeSingle(),
    supabase.from("topics").select("id", { count: "exact", head: true }),
    supabase
      .from("quiz_sessions")
      .select("started_at")
      .eq("user_id", userId)
      .gte("started_at", new Date(Date.now() - 90 * 86400000).toISOString()),
    supabase
      .from("question_attempts")
      .select("created_at")
      .eq("user_id", userId)
      .gte("created_at", new Date(Date.now() - 90 * 86400000).toISOString()),
    supabase
      .from("quiz_sessions")
      .select("accuracy, started_at")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("started_at", { ascending: false })
      .limit(10),
    supabase
      .from("question_attempts")
      .select("is_correct, time_taken_seconds, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("topic_progress")
      .select("status, mastery")
      .eq("user_id", userId),
  ])

  const topicsTotal = tilesRes.count ?? 0
  const xp = profileRes.data?.xp ?? 0
  const level = profileRes.data?.level ?? 1
  const nextLevelXp = Math.max(1000, level * 1000)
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

  const statTiles: StatTilesData = {
    topicsStarted,
    topicsTotal,
    topicsMastered,
    recentAccuracy,
    totalAttempts: recent.length,
    avgTimeSeconds,
  }

  const dates = new Set<string>()
  for (const r of (streakRes.data ?? []) as { started_at: string }[]) {
    dates.add(new Date(r.started_at).toISOString().slice(0, 10))
  }
  for (const r of (attemptsRes.data ?? []) as { created_at: string }[]) {
    dates.add(new Date(r.created_at).toISOString().slice(0, 10))
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const last7: string[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    if (dates.has(iso)) last7.push(iso)
  }

  let streak = 0
  for (let i = 0; i < 90; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    if (dates.has(d.toISOString().slice(0, 10))) streak += 1
    else break
  }

  const streakData = { streak, activeDays: last7 }

  const urgencyQueue = await computeUrgencyQueue(supabase, userId, 50)
  const dailyPlan = await computeDailyPlan(urgencyQueue)
  const insights = await computeInsights(supabase, urgencyQueue, sessionsRes.data ?? [], recent)

  return {
    fullName,
    xp,
    level,
    nextLevelXp,
    dailyPlan,
    insights,
    urgencyQueue,
    statTiles,
    streakData,
    fromCache: false,
  }
}

async function computeUrgencyQueue(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  limit: number,
): Promise<UrgencyTopic[]> {
  const { data: topicsData } = await supabase
    .from("topics")
    .select(
      `id, slug, name, difficulty, neet_weightage, topic_weightage, pyq_frequency, estimated_minutes,
       chapter:chapters!inner(slug, name, importance_score, importance_band,
         subject:subjects!inner(slug, name, color)
       )`,
    )
    .order("topic_weightage", { ascending: false })
    .limit(limit)

  if (!topicsData) return []

  const topics = topicsData as unknown as Array<{
    id: string; slug: string; name: string; difficulty: number
    neet_weightage: number; topic_weightage: number | null; pyq_frequency: number | null; estimated_minutes: number | null
    chapter: { slug: string; name: string; importance_score: number | null; importance_band: string | null; subject: { slug: string; name: string; color: string } }
  }>

  const topicIds = topics.map((t) => t.id)

  const { data: progressData } = await supabase
    .from("topic_progress")
    .select("topic_id, mastery, last_studied_at")
    .eq("user_id", userId)
    .in("topic_id", topicIds)

  const progressByTopic = new Map<string, { mastery: number; lastStudiedAt: string | null }>()
  for (const p of (progressData ?? []) as { topic_id: string; mastery: number; last_studied_at: string | null }[]) {
    progressByTopic.set(p.topic_id, { mastery: p.mastery ?? 0, lastStudiedAt: p.last_studied_at })
  }

  const sinceISO = new Date(Date.now() - 60 * 86400000).toISOString()
  const { data: attemptsData } = await supabase
    .from("question_attempts")
    .select(`is_correct, confidence_level, created_at, question:questions!inner(topic_id)`)
    .eq("user_id", userId)
    .gte("created_at", sinceISO)

  const aggMap = new Map<string, { attempts: number; correct: number; confidenceSum: number; confidenceCount: number; lastAt: string | null }>()
  for (const row of (attemptsData ?? []) as unknown as Array<{
    is_correct: boolean; confidence_level: string | null; created_at: string; question: { topic_id: string }
  }>) {
    const tid = row.question?.topic_id
    if (!tid) continue
    const cur = aggMap.get(tid) ?? { attempts: 0, correct: 0, confidenceSum: 0, confidenceCount: 0, lastAt: null }
    cur.attempts += 1
    if (row.is_correct) cur.correct += 1
    if (row.confidence_level) {
      const cv = row.confidence_level === "high" ? 90 : row.confidence_level === "medium" ? 60 : 20
      cur.confidenceSum += cv
      cur.confidenceCount += 1
    }
    if (!cur.lastAt || row.created_at > cur.lastAt) cur.lastAt = row.created_at
    aggMap.set(tid, cur)
  }

  const result: UrgencyTopic[] = []
  for (const t of topics) {
    const prog = progressByTopic.get(t.id)
    const agg = aggMap.get(t.id)
    const lastSource = agg?.lastAt ?? prog?.lastStudiedAt ?? null
    const daysSince = lastSource
      ? (Date.now() - new Date(lastSource).getTime()) / 86400000
      : null
    const mastery = prog?.mastery ?? 0
    const recentAccuracy = agg && agg.attempts > 0 ? Math.round((agg.correct / agg.attempts) * 100) : null

    const retention = daysSince == null
      ? 0
      : Math.max(30, Math.min(100, mastery)) * Math.exp(-Math.log(2) * (daysSince as number) / (6.5 - t.difficulty))

    const avgConf = agg && agg.confidenceCount > 0 ? agg.confidenceSum / agg.confidenceCount : null
    const topicWeightage = t.topic_weightage ?? t.neet_weightage ?? 0
    const importanceScore = t.chapter.importance_score ?? 50
    const importanceBandBoost = t.chapter.importance_band === "critical"
      ? 10
      : t.chapter.importance_band === "high"
        ? 5
        : t.chapter.importance_band === "low"
          ? -5
          : 0

    const forgettingComp = daysSince == null ? 50 : 100 - retention
    const weightageComp = Math.min(100, topicWeightage * 20)
    const pyqComp = Math.min(100, (t.pyq_frequency ?? 0) * 10)
    const importanceComp = Math.max(0, Math.min(100, importanceScore + importanceBandBoost))
    const difficultyComp = ((t.difficulty - 1) / 4) * 100
    const confidenceGapComp = avgConf == null ? 30 : 100 - avgConf

    const score = Math.round(
      0.4 * forgettingComp +
        0.2 * importanceComp +
        0.15 * weightageComp +
        0.1 * pyqComp +
        0.1 * difficultyComp +
        0.05 * confidenceGapComp,
    )

    let band: "critical" | "soon" | "scheduled" | "fresh"
    if (daysSince == null) band = "fresh"
    else if (score >= 75) band = "critical"
    else if (score >= 55) band = "soon"
    else if (score >= 35) band = "scheduled"
    else band = "fresh"

    const reason = daysSince == null ? "Never studied"
      : retention < 40 ? `Retention ${Math.round(retention)}% — likely forgotten`
      : avgConf != null && avgConf < 40 ? "Low confidence on recent attempts"
      : t.neet_weightage >= 4 ? `High-yield topic (${t.neet_weightage.toFixed(1)}% NEET)`
      : (daysSince as number) > 14 ? `${Math.round(daysSince)} days since last review`
      : "On schedule"

    result.push({
      topicId: t.id,
      topicSlug: t.slug,
      topicName: t.name,
      chapterSlug: t.chapter.slug,
      chapterName: t.chapter.name,
      subjectSlug: t.chapter.subject.slug,
      subjectName: t.chapter.subject.name,
      subjectColor: t.chapter.subject.color,
      retention: Math.round(retention),
      daysSinceStudied: daysSince == null ? null : Math.round(daysSince),
      weightage: topicWeightage,
      difficulty: t.difficulty,
      averageConfidence: avgConf == null ? null : Math.round(avgConf),
      recentAccuracy,
      urgencyScore: Math.max(0, Math.min(100, score)),
      band,
      reason,
      estimatedMinutes: t.estimated_minutes ?? 30,
    })
  }

  const bandRank: Record<string, number> = { critical: 0, soon: 1, scheduled: 2, fresh: 3 }
  return result.sort((a, b) => {
    const br = bandRank[a.band] - bandRank[b.band]
    return br !== 0 ? br : b.urgencyScore - a.urgencyScore
  })
}

async function computeDailyPlan(urgencyQueue: UrgencyTopic[]): Promise<DailyPlanItem[]> {
  const out: DailyPlanItem[] = []
  const seen = new Set<string>()

  const criticals = urgencyQueue.filter((q) => q.band === "critical").slice(0, 2)
  for (const c of criticals) {
    out.push(toItem(c, "critical_revision"))
    seen.add(c.topicId)
  }

  const soons = urgencyQueue.filter((q) => q.band === "soon" && !seen.has(q.topicId)).slice(0, 1)
  for (const s of soons) {
    out.push(toItem(s, "soon_revision"))
    seen.add(s.topicId)
  }

  const fresh = urgencyQueue
    .filter((q) => q.band === "fresh" && !seen.has(q.topicId))
    .sort((a, b) => b.weightage - a.weightage)
  if (fresh[0]) {
    out.push(toItem(fresh[0], "high_yield_new"))
    seen.add(fresh[0].topicId)
  }

  for (const t of urgencyQueue) {
    if (out.length >= 4) break
    if (seen.has(t.topicId)) continue
    out.push(toItem(t, t.band === "fresh" ? "high_yield_new" : "weak_subject"))
    seen.add(t.topicId)
  }

  return out.slice(0, 4)
}

function toItem(t: UrgencyTopic, reason: DailyPlanItem["reason"]): DailyPlanItem {
  return {
    topicId: t.topicId,
    topicSlug: t.topicSlug,
    topicName: t.topicName,
    chapterSlug: t.chapterSlug,
    chapterName: t.chapterName,
    subjectSlug: t.subjectSlug,
    subjectName: t.subjectName,
    subjectColor: t.subjectColor,
    reason,
    estimatedMinutes: t.estimatedMinutes,
    difficulty: t.difficulty,
  }
}

async function computeInsights(
  supabase: Awaited<ReturnType<typeof createClient>>,
  queue: UrgencyTopic[],
  sessions: { accuracy: number | null; started_at: string }[],
  recentAttempts: { is_correct: boolean; time_taken_seconds: number | null }[],
): Promise<Insight[]> {
  const out: Insight[] = []

  const criticals = queue.filter((q) => q.band === "critical")
  if (criticals.length > 0) {
    const top = criticals[0]
    out.push({
      id: "critical-revision",
      tone: "alert",
      title: criticals.length === 1
        ? `${top.topicName} is fading fast`
        : `${criticals.length} topics need urgent revision`,
      body: criticals.length === 1
        ? `Retention is at ${top.retention}% after ${top.daysSinceStudied ?? "—"} days. ${top.reason}.`
        : `Top: ${top.topicName} (${top.retention}% retention). Open the queue to see all.`,
      ctaLabel: "Open revision queue",
      ctaHref: "/dashboard/revision",
    })
  }

  if (sessions.length >= 6) {
    const recent3 = sessions.slice(0, 3)
    const prior3 = sessions.slice(3, 6)
    const recentAvg = recent3.reduce((s, x) => s + Number(x.accuracy ?? 0), 0) / 3
    const priorAvg = prior3.reduce((s, x) => s + Number(x.accuracy ?? 0), 0) / 3
    if (recentAvg - priorAvg >= 8) {
      out.push({
        id: "accuracy-up",
        tone: "win",
        title: "Accuracy is climbing",
        body: `Last 3 quizzes averaged ${Math.round(recentAvg)}%, up from ${Math.round(priorAvg)}%. Keep the momentum.`,
      })
    } else if (priorAvg - recentAvg >= 8) {
      out.push({
        id: "accuracy-down",
        tone: "warn",
        title: "Accuracy slipped",
        body: `Last 3 quizzes averaged ${Math.round(recentAvg)}%, down from ${Math.round(priorAvg)}%. Worth a slower review session.`,
        ctaLabel: "Review last quiz",
        ctaHref: "/dashboard/quiz",
      })
    }
  }

  return out.slice(0, 3)
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const supabase = await createClient()
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId)
    .maybeSingle()

  const { data: user } = supabase.auth.getUser()
  const fullName =
    profile?.full_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Student"

  const { data: cached, stale } = await getCachedSnapshot<DashboardData>(
    userId,
    "dashboard_stats",
  )

  if (cached && !stale) {
    return { ...cached, fullName, fromCache: true }
  }

  const computed = await computeDashboardData(userId, fullName)
  await setSnapshot(userId, "dashboard_stats", {
    ...computed,
    fullName: "",
    fromCache: false,
  })
  return computed
}