import { createClient } from "@/lib/supabase/server"
import type { UrgencyBand, UrgencyTopic } from "./types"
import { daysSince, modeledRetention } from "./memory"

/**
 * Urgency = blend of:
 *   - forgetting risk (100 - retention), weighted highest
 *   - NEET weightage (high-yield matters more)
 *   - difficulty (harder topics need more attention)
 *   - inverse confidence (low recent confidence amplifies urgency)
 *
 * Result is 0..100 on a single ranked queue.
 */

const W_FORGETTING = 0.4
const W_IMPORTANCE = 0.2
const W_WEIGHTAGE = 0.15
const W_PYQ = 0.1
const W_DIFFICULTY = 0.1
const W_CONFIDENCE_GAP = 0.05

function bandFor(score: number, daysSinceStudied: number | null): UrgencyBand {
  if (daysSinceStudied == null) return "fresh"
  if (score >= 75) return "critical"
  if (score >= 55) return "soon"
  if (score >= 35) return "scheduled"
  return "fresh"
}

function reasonFor(opts: {
  retention: number
  weightage: number
  pyqFrequency: number
  importanceBand: string | null
  daysSinceStudied: number | null
  averageConfidence: number | null
}): string {
  const { retention, weightage, pyqFrequency, importanceBand, daysSinceStudied, averageConfidence } = opts
  if (daysSinceStudied == null) return "Never studied"
  if (importanceBand === "critical") return "Critical chapter importance"
  if (importanceBand === "high") return "High-importance chapter"
  if (retention < 40) return `Retention ${Math.round(retention)}% — likely forgotten`
  if (averageConfidence != null && averageConfidence < 40)
    return "Low confidence on recent attempts"
  if (pyqFrequency >= 7) return "High PYQ frequency"
  if (weightage >= 4) return `High-yield topic (${weightage.toFixed(1)}% NEET)`
  if (daysSinceStudied > 14) return `${Math.round(daysSinceStudied)} days since last review`
  return "On schedule"
}

type AttemptAgg = {
  topicId: string
  attempts: number
  correct: number
  confidenceSum: number // sum of mapped confidence (low=20, med=60, high=90)
  confidenceCount: number
  lastAt: string | null
}

const CONF_VAL = { low: 20, medium: 60, high: 90 } as const

export async function getUrgencyQueue(userId: string, limit = 200): Promise<UrgencyTopic[]> {
  const supabase = await createClient()

  // 1) Topics with their progress + parents.
  const { data: topicsData, error: topicsErr } = await supabase
    .from("topics")
    .select(
      `id, slug, name, difficulty, neet_weightage, topic_weightage, pyq_frequency, estimated_minutes,
       chapter:chapters!inner(slug, name, importance_score, importance_band,
         subject:subjects!inner(slug, name, color)
       )`,
    )
    .order("topic_weightage", { ascending: false })
    .limit(limit)

  if (topicsErr || !topicsData) return []

  type TRow = {
    id: string
    slug: string
    name: string
    difficulty: number
    neet_weightage: number
    topic_weightage: number | null
    pyq_frequency: number | null
    estimated_minutes: number | null
    chapter: {
      slug: string
      name: string
      importance_score: number | null
      importance_band: string | null
      subject: { slug: string; name: string; color: string }
    }
  }

  const topics = topicsData as unknown as TRow[]
  const topicIds = topics.map((t) => t.id)

  // 2) Existing progress for those topics.
  const { data: progressData } = await supabase
    .from("topic_progress")
    .select("topic_id, mastery, last_studied_at")
    .eq("user_id", userId)
    .in("topic_id", topicIds)

  const progressByTopic = new Map<
    string,
    { mastery: number; lastStudiedAt: string | null }
  >()
  for (const p of (progressData ?? []) as {
    topic_id: string
    mastery: number
    last_studied_at: string | null
  }[]) {
    progressByTopic.set(p.topic_id, {
      mastery: p.mastery ?? 0,
      lastStudiedAt: p.last_studied_at,
    })
  }

  // 3) Recent attempt aggregates per topic (last 60 days).
  const sinceISO = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
  const { data: attemptsData } = await supabase
    .from("question_attempts")
    .select(
      `is_correct, confidence_level, created_at,
       question:questions!inner(topic_id)`,
    )
    .eq("user_id", userId)
    .gte("created_at", sinceISO)

  const aggMap = new Map<string, AttemptAgg>()
  for (const row of (attemptsData ?? []) as unknown as {
    is_correct: boolean
    confidence_level: "low" | "medium" | "high" | null
    created_at: string
    question: { topic_id: string }
  }[]) {
    const tid = row.question.topic_id
    if (!tid) continue
    const cur = aggMap.get(tid) ?? {
      topicId: tid,
      attempts: 0,
      correct: 0,
      confidenceSum: 0,
      confidenceCount: 0,
      lastAt: null,
    }
    cur.attempts += 1
    if (row.is_correct) cur.correct += 1
    if (row.confidence_level) {
      cur.confidenceSum += CONF_VAL[row.confidence_level]
      cur.confidenceCount += 1
    }
    if (!cur.lastAt || row.created_at > cur.lastAt) cur.lastAt = row.created_at
    aggMap.set(tid, cur)
  }

  // 4) Compose urgency rows.
  const result: UrgencyTopic[] = topics.map((t) => {
    const prog = progressByTopic.get(t.id)
    const agg = aggMap.get(t.id)
    const lastSource = agg?.lastAt ?? prog?.lastStudiedAt ?? null
    const dSince = daysSince(lastSource)
    const mastery = prog?.mastery ?? 0
    const recentAccuracy =
      agg && agg.attempts > 0 ? Math.round((agg.correct / agg.attempts) * 100) : null

    const retention =
      dSince == null
        ? 0
        : modeledRetention({
            daysSinceStudied: dSince,
            mastery,
            difficulty: t.difficulty,
            lastAccuracy: recentAccuracy,
          })

    const avgConfidence =
      agg && agg.confidenceCount > 0 ? agg.confidenceSum / agg.confidenceCount : null

    const topicWeightage = t.topic_weightage ?? t.neet_weightage ?? 0
    const importanceScore = t.chapter.importance_score ?? 50
    const importanceBandBoost = t.chapter.importance_band === "critical"
      ? 10
      : t.chapter.importance_band === "high"
        ? 5
        : t.chapter.importance_band === "low"
          ? -5
          : 0

    // Components, each 0..100
    const forgettingComp = dSince == null ? 50 : 100 - retention
    const weightageComp = Math.min(100, topicWeightage * 20) // 5% weightage maxes out
    const pyqComp = Math.min(100, (t.pyq_frequency ?? 0) * 10) // 0..10 => 0..100
    const importanceComp = clamp(importanceScore + importanceBandBoost, 0, 100)
    const difficultyComp = ((t.difficulty - 1) / 4) * 100
    const confidenceGapComp = avgConfidence == null ? 30 : 100 - avgConfidence

    const score = Math.round(
      W_FORGETTING * forgettingComp +
        W_IMPORTANCE * importanceComp +
        W_WEIGHTAGE * weightageComp +
        W_PYQ * pyqComp +
        W_DIFFICULTY * difficultyComp +
        W_CONFIDENCE_GAP * confidenceGapComp,
    )

    const band = bandFor(score, dSince)

    return {
      topicId: t.id,
      topicSlug: t.slug,
      topicName: t.name,
      chapterSlug: t.chapter.slug,
      chapterName: t.chapter.name,
      subjectSlug: t.chapter.subject.slug,
      subjectName: t.chapter.subject.name,
      subjectColor: t.chapter.subject.color,
      retention,
      daysSinceStudied: dSince == null ? null : Math.round(dSince),
      weightage: topicWeightage,
      difficulty: t.difficulty,
      averageConfidence: avgConfidence == null ? null : Math.round(avgConfidence),
      recentAccuracy,
      urgencyScore: Math.max(0, Math.min(100, score)),
      band,
      reason: reasonFor({
        retention,
        weightage: topicWeightage,
        pyqFrequency: t.pyq_frequency ?? 0,
        importanceBand: t.chapter.importance_band ?? null,
        daysSinceStudied: dSince,
        averageConfidence: avgConfidence,
      }),
      estimatedMinutes: t.estimated_minutes ?? 30,
    }
  })

  // Sort: critical/soon first by score desc; never-studied + low weightage drop to bottom.
  const bandRank: Record<UrgencyBand, number> = {
    critical: 0,
    soon: 1,
    scheduled: 2,
    fresh: 3,
  }
  return result.sort((a, b) => {
    const br = bandRank[a.band] - bandRank[b.band]
    if (br !== 0) return br
    return b.urgencyScore - a.urgencyScore
  })
}
