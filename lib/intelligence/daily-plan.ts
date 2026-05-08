import type { DailyPlanItem, UrgencyTopic } from "./types"
import { getUrgencyQueue } from "./urgency"

/**
 * Build a 4-item smart plan for today, mixing critical revisions
 * with one high-yield new topic.
 */
export async function getDailyPlan(userId: string, count = 4): Promise<DailyPlanItem[]> {
  const queue = await getUrgencyQueue(userId)
  if (queue.length === 0) return []

  const out: DailyPlanItem[] = []
  const seen = new Set<string>()

  // 1) Up to 2 critical revisions
  const criticals = queue.filter((q) => q.band === "critical").slice(0, 2)
  for (const c of criticals) {
    out.push(toItem(c, "critical_revision"))
    seen.add(c.topicId)
  }

  // 2) Up to 1 "soon"
  const soons = queue
    .filter((q) => q.band === "soon" && !seen.has(q.topicId))
    .slice(0, 1)
  for (const s of soons) {
    out.push(toItem(s, "soon_revision"))
    seen.add(s.topicId)
  }

  // 3) One high-yield new topic (never studied, high weightage)
  const fresh = queue
    .filter((q) => q.band === "fresh" && !seen.has(q.topicId))
    .sort((a, b) => b.weightage - a.weightage)
  if (fresh[0]) {
    out.push(toItem(fresh[0], "high_yield_new"))
    seen.add(fresh[0].topicId)
  }

  // 4) Backfill from queue order
  for (const t of queue) {
    if (out.length >= count) break
    if (seen.has(t.topicId)) continue
    out.push(toItem(t, t.band === "fresh" ? "high_yield_new" : "weak_subject"))
    seen.add(t.topicId)
  }

  return out.slice(0, count)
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
