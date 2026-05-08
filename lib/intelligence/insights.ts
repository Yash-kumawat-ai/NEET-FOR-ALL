import { createClient } from "@/lib/supabase/server"
import type { Insight } from "./types"
import { getCalibrationReport } from "./confidence"
import { getSessionQualityReport } from "./session-quality"
import { getUrgencyQueue } from "./urgency"

/**
 * Generate up to N highest-priority dashboard insights.
 * Each insight is real signal from user data — never filler.
 * If there's nothing to say, returns an empty list.
 */
export async function getDashboardInsights(userId: string, max = 3): Promise<Insight[]> {
  const supabase = await createClient()

  const [queue, calibration, session, recentSessions] = await Promise.all([
    getUrgencyQueue(userId, 50),
    getCalibrationReport(userId),
    getSessionQualityReport(userId),
    supabase
      .from("quiz_sessions")
      .select("accuracy, started_at")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("started_at", { ascending: false })
      .limit(10),
  ])

  const out: Insight[] = []

  // 1) Critical revisions waiting
  const criticals = queue.filter((q) => q.band === "critical")
  if (criticals.length > 0) {
    const top = criticals[0]
    out.push({
      id: "critical-revision",
      tone: "alert",
      title:
        criticals.length === 1
          ? `${top.topicName} is fading fast`
          : `${criticals.length} topics need urgent revision`,
      body:
        criticals.length === 1
          ? `Retention is at ${top.retention}% after ${top.daysSinceStudied ?? "—"} days. ${top.reason}.`
          : `Top: ${top.topicName} (${top.retention}% retention). Open the queue to see all.`,
      ctaLabel: "Open revision queue",
      ctaHref: "/dashboard/revision",
    })
  }

  // 2) Calibration drift
  if (!calibration.insufficient_data) {
    if (calibration.verdict === "overconfident") {
      out.push({
        id: "overconfidence",
        tone: "warn",
        title: "Overconfidence detected",
        body: calibration.summary,
        ctaLabel: "See calibration",
        ctaHref: "/dashboard/analytics#calibration",
      })
    } else if (calibration.verdict === "underconfident") {
      out.push({
        id: "underconfidence",
        tone: "info",
        title: "You're more accurate than you think",
        body: calibration.summary,
        ctaLabel: "See calibration",
        ctaHref: "/dashboard/analytics#calibration",
      })
    }
  }

  // 3) Accuracy trend up?
  const sessions = (recentSessions.data ?? []) as { accuracy: number }[]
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

  // 4) Best study window
  if (!session.insufficient_data && session.bestHour != null) {
    const hour = session.bestHour
    const ampm = hour >= 12 ? "PM" : "AM"
    const display = hour % 12 === 0 ? 12 : hour % 12
    out.push({
      id: "best-window",
      tone: "info",
      title: `Your sharpest window: ${display} ${ampm}`,
      body: session.bestDayName
        ? `Best accuracy on ${session.bestDayName}s, around ${display} ${ampm}.`
        : `Quizzes started near ${display} ${ampm} have your highest accuracy.`,
    })
  }

  // 5) Fatigue
  if (!session.insufficient_data && session.fatigueAfterMinutes != null) {
    out.push({
      id: "fatigue",
      tone: "warn",
      title: `Accuracy drops after ${session.fatigueAfterMinutes} min`,
      body: "Long sessions hurt. Try shorter, more focused blocks with a 5-minute break in between.",
    })
  }

  return out.slice(0, max)
}
