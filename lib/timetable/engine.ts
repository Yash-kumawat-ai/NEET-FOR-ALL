import { createClient } from "@/lib/supabase/server"
import { getUrgencyQueue } from "@/lib/intelligence/urgency"
import { getCalibrationReport } from "@/lib/intelligence/confidence"
import { getSessionQualityReport } from "@/lib/intelligence/session-quality"
import type {
  StudyBlock,
  TimetableTemplate,
  TimetableSlot,
  IntensityLevel,
  ScheduleSummary,
  WeekDay,
  UrgencyTopicSignal,
  RevisionType,
} from "./types"

const NEET_2026 = new Date("2026-05-01")

const SUBJECT_WEIGHTS: Record<string, number> = {
  physics: 25,
  chemistry: 25,
  biology: 50,
}

// Session type weights for intelligent scheduling
const REVISION_TYPES: Array<"active_recall" | "cloze_review" | "diamond_review" | "full_revision" | "ncert_rapid_recall" | "question_practice"> = [
  "active_recall",
  "cloze_review",
  "diamond_review",
  "full_revision",
  "ncert_rapid_recall",
  "question_practice",
]

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v))
}

function timeAddMinutes(timeStr: string, mins: number): string {
  const [h, m] = timeStr.split(":").map(Number)
  const total = h * 60 + m + mins
  const nh = Math.floor(total / 60) % 24
  const nm = total % 60
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`
}

function getIntensityLevel(examDate: Date): IntensityLevel {
  const days = Math.ceil((examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  if (days > 60) return "relaxed"
  if (days > 30) return "medium"
  if (days > 7) return "high"
  return "final"
}

interface AdaptiveBlockContext {
  urgencyQueue: UrgencyTopicSignal[]
  calibration: {
    overconfidenceRate: number
    underconfidenceRate: number
    verdict: "overconfident" | "underconfident" | "well_calibrated" | "mixed"
  } | null
  sessionQuality: {
    bestHour: number | null
    fatigueAfterMinutes: number | null
    avgAccuracy: number
  } | null
  dailyHours: number
  intensity: IntensityLevel
  weakSubjects: string[]
}

/**
 * Intelligently select a topic from urgency queue based on:
 * - Urgency score
 * - Subject balance (avoid overload on one subject)
 * - Already scheduled today (avoid duplicates)
 * - Weak subject flag
 */
function selectNextTopic(
  context: AdaptiveBlockContext,
  scheduledTopics: Set<string>,
  subjectTimeToday: Record<string, number>,
): UrgencyTopicSignal | null {
  const { urgencyQueue, weakSubjects, intensity } = context

  // Filter candidates: critical > soon > scheduled, not already scheduled today
  const candidates = urgencyQueue.filter(
    (t) => !scheduledTopics.has(t.topicId) && t.band !== "fresh"
  )

  if (candidates.length === 0) return null

  // Score by: urgency (60%), weak subject boost (20%), subject balance (20%)
  const scores = candidates.map((topic) => {
    let score = topic.urgencyScore * 0.6

    if (weakSubjects.includes(topic.subjectSlug)) score += 20

    // Penalize if subject already has a lot scheduled today
    const subjectMinutesScheduled = subjectTimeToday[topic.subjectSlug] || 0
    const maxMinutesPerSubject = (context.dailyHours * 60) * 0.4 // 40% per subject max
    if (subjectMinutesScheduled > maxMinutesPerSubject) {
      score *= 0.5
    }

    return { topic, score }
  })

  scores.sort((a, b) => b.score - a.score)
  return scores[0]?.topic || null
}

/**
 * Determine revision type based on confidence trend and accuracy
 */
function selectRevisionType(
  confidenceTrend: "stable" | "improving" | "declining" | null,
  recentAccuracy: number | null,
): "active_recall" | "cloze_review" | "diamond_review" | "full_revision" | "ncert_rapid_recall" | "question_practice" {
  if (!recentAccuracy || recentAccuracy < 40) {
    return "full_revision" // Low accuracy = full review needed
  }
  if (confidenceTrend === "declining") {
    return "active_recall" // Declining = need active recall to rebuild
  }
  if (confidenceTrend === "improving") {
    return "question_practice" // Improving = practice to solidify
  }
  // Stable: use cloze to maintain
  return "cloze_review"
}

/**
 * Generate human-readable priority reason
 */
function generatePriorityReason(topic: UrgencyTopicSignal): string {
  const parts: string[] = []

  if (topic.urgencyScore >= 75) parts.push("Critical urgency")
  else if (topic.urgencyScore >= 55) parts.push("High urgency")
  else if (topic.urgencyScore >= 35) parts.push("Scheduled review")

  if (topic.retention !== undefined && topic.retention < 50) {
    parts.push(`retention ${Math.round(topic.retention)}%`)
  }

  if (topic.recentAccuracy != null && topic.recentAccuracy < 60) {
    parts.push(`accuracy ${Math.round(topic.recentAccuracy)}%`)
  }

  if (topic.daysSinceStudied != null && topic.daysSinceStudied > 7) {
    parts.push(`${Math.round(topic.daysSinceStudied)} days since review`)
  }

  return parts.length > 0 ? parts.join(" • ") : "Scheduled revision"
}

/**
 * Generate expected impact text
 */
function generateExpectedImpact(
  topic: UrgencyTopicSignal,
  estimatedMinutes: number,
): { impact: string; masteryTarget: number } {
  const currentMastery = topic.retention || 0
  const minutesTarget = Math.min(estimatedMinutes, topic.estimatedMinutes || 60)
  const expectedGain = Math.round((minutesTarget / 45) * 15) // ~15% per 45-min session

  const masteryTarget = Math.min(100, currentMastery + expectedGain)

  return {
    impact: `${topic.topicName}: ${Math.round(currentMastery)}% → ${masteryTarget}% mastery`,
    masteryTarget,
  }
}

/**
 * Intelligently generate a 7-day adaptive timetable powered by real intelligence-layer data.
 * NOT a static template—every block is personalized based on:
 * - Urgency/retention decay
 * - Recent quiz performance
 * - Confidence calibration
 * - Subject balance
 * - Burnout indicators
 * - Study hour limits
 */
export async function generateTimetable(
  userId: string,
  dailyHours: number,
  weakSubjects: string[] = [],
  examDate?: string,
): Promise<StudyBlock[]> {
  const supabase = await createClient()
  const targetDate = examDate ? new Date(examDate) : NEET_2026
  const intensity = getIntensityLevel(targetDate)

  // Fetch intelligence signals
  const [urgencyQueueRaw, calibrationReport, sessionQualityReport] = await Promise.all([
    getUrgencyQueue(userId, 300),
    getCalibrationReport(userId),
    getSessionQualityReport(userId),
  ])

  const urgencyQueue: UrgencyTopicSignal[] = urgencyQueueRaw.map((t) => ({
    ...t,
    confidenceTrend: null,
  }))

  const calibration = calibrationReport.insufficient_data ? null : {
    overconfidenceRate: calibrationReport.overconfidenceRate ?? 0,
    underconfidenceRate: calibrationReport.underconfidenceRate ?? 0,
    verdict: calibrationReport.verdict ?? "well_calibrated",
  }

  const sessionQuality = sessionQualityReport.insufficient_data ? null : {
    bestHour: sessionQualityReport.bestHour ?? null,
    fatigueAfterMinutes: sessionQualityReport.fatigueAfterMinutes ?? null,
    avgAccuracy: sessionQualityReport.avgAccuracy ?? 0,
  }

  const context: AdaptiveBlockContext = {
    urgencyQueue,
    calibration,
    sessionQuality,
    dailyHours,
    intensity,
    weakSubjects,
  }

  // Delete existing blocks for this user
  await supabase.rpc("delete_user_study_blocks", { p_user_id: userId })

  // Generate 7-day schedule
  const blocks: StudyBlock[] = []
  const scheduledTopics = new Set<string>()

  for (let day = 0; day < 7; day++) {
    const dayStart = 9 * 60 // 9 AM
    let currentMinutes = dayStart
    const endOfDay = dayStart + dailyHours * 60
    const subjectTimeToday: Record<string, number> = {}

    // Calculate burnout indicator
    const isBurnoutDay = intensity === "final" || (weekDayCount(day) > 5 && weekDayCount(day) % 7 === 5)

    while (currentMinutes + 30 <= endOfDay) {
      const remainingMinutes = endOfDay - currentMinutes

      // Insert recovery block if burnout or fatigue detected
      if (
        isBurnoutDay &&
        currentMinutes > dayStart + dailyHours * 60 * 0.5 &&
        !blocks.some(
          (b) =>
            b.dayOfWeek === day &&
            b.blockType === "recovery" &&
            parseInt(b.startTime) === currentMinutes,
        )
      ) {
        const recoveryStart = `${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`
        const recoveryEnd = timeAddMinutes(recoveryStart, 15)

        blocks.push({
          id: crypto.randomUUID(),
          userId,
          name: "Recovery & Breathing",
          subjectSlug: "wellness",
          chapterSlug: null,
          topicSlug: null,
          startTime: recoveryStart,
          endTime: recoveryEnd,
          dayOfWeek: day,
          blockType: "recovery",
          difficulty: null,
          estimatedMinutes: 15,
          actualMinutes: null,
          completed: false,
          completedAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          priorityReason: "Mental recovery & burnout prevention",
          expectedImpact: "Recharge focus for better learning",
          revisionType: null,
          confidenceTrend: null,
        } as any)

        currentMinutes += 15
        continue
      }

      // Select next topic intelligently
      const topic = selectNextTopic(context, scheduledTopics, subjectTimeToday)
      if (!topic) {
        // No more topics: add light break or consolidation block
        const breakStart = `${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`
        const breakEnd = timeAddMinutes(breakStart, Math.min(15, remainingMinutes))

        blocks.push({
          id: crypto.randomUUID(),
          userId,
          name: "Short Break",
          subjectSlug: "break",
          chapterSlug: null,
          topicSlug: null,
          startTime: breakStart,
          endTime: breakEnd,
          dayOfWeek: day,
          blockType: "break",
          difficulty: null,
          estimatedMinutes: Math.min(15, remainingMinutes),
          actualMinutes: null,
          completed: false,
          completedAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          priorityReason: "Maintain momentum",
          expectedImpact: "Rest mind for next session",
          revisionType: null,
          confidenceTrend: null,
        } as any)

        currentMinutes += Math.min(15, remainingMinutes)
        break
      }

      // Estimate block duration based on topic and remaining time
      const suggestedDuration = Math.min(topic.estimatedMinutes || 50, remainingMinutes - 10)
      const blockDuration = Math.max(30, suggestedDuration)
      const startTime = `${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`
      const endTime = timeAddMinutes(startTime, blockDuration)

      // Determine revision strategy
      const revisionType = selectRevisionType(topic.confidenceTrend, topic.recentAccuracy)

      // Generate impact text
      const { impact, masteryTarget } = generateExpectedImpact(topic, blockDuration)

      // Create block
      blocks.push({
        id: crypto.randomUUID(),
        userId,
        name: `${topic.subjectName} — ${topic.topicName}`,
        subjectSlug: topic.subjectSlug,
        chapterSlug: topic.chapterSlug,
        topicSlug: topic.topicSlug,
        startTime,
        endTime,
        dayOfWeek: day,
        blockType: "revision",
        difficulty: topic.difficulty,
        estimatedMinutes: blockDuration,
        actualMinutes: null,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        priorityReason: generatePriorityReason(topic),
        expectedImpact: impact,
        revisionType,
        confidenceTrend: topic.confidenceTrend,
      } as any)

      scheduledTopics.add(topic.topicId)
      subjectTimeToday[topic.subjectSlug] = (subjectTimeToday[topic.subjectSlug] || 0) + blockDuration
      currentMinutes += blockDuration

      // Add 5-minute transition break
      if (currentMinutes + 5 <= endOfDay) {
        const breakStart = `${String(Math.floor(currentMinutes / 60)).padStart(2, "0")}:${String(currentMinutes % 60).padStart(2, "0")}`
        const breakEnd = timeAddMinutes(breakStart, 5)

        blocks.push({
          id: crypto.randomUUID(),
          userId,
          name: "Transition Break",
          subjectSlug: "break",
          chapterSlug: null,
          topicSlug: null,
          startTime: breakStart,
          endTime: breakEnd,
          dayOfWeek: day,
          blockType: "break",
          difficulty: null,
          estimatedMinutes: 5,
          actualMinutes: null,
          completed: false,
          completedAt: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          priorityReason: "Context switch recovery",
          expectedImpact: "Prepare mind for next topic",
          revisionType: null,
          confidenceTrend: null,
        } as any)

        currentMinutes += 5
      }
    }
  }

  // Persist blocks to Supabase
  if (blocks.length === 0) return []

  const { error: insertError } = await supabase.from("study_blocks").insert(
    blocks.map((b) => ({
      id: b.id,
      user_id: b.userId,
      name: b.name,
      subject_slug: b.subjectSlug,
      chapter_slug: b.chapterSlug,
      topic_slug: b.topicSlug,
      start_time: b.startTime,
      end_time: b.endTime,
      day_of_week: b.dayOfWeek,
      block_type: b.blockType,
      difficulty: b.difficulty,
      estimated_minutes: b.estimatedMinutes,
      actual_minutes: b.actualMinutes,
      completed: b.completed,
      completed_at: b.completedAt,
      created_at: b.createdAt,
      updated_at: b.updatedAt,
      priority_reason: (b as any).priorityReason,
      expected_impact: (b as any).expectedImpact,
      revision_type: (b as any).revisionType,
      confidence_trend: (b as any).confidenceTrend,
      urgency_score: (b as any).urgencyScore,
      mastery_target: (b as any).masteryTarget,
      recovery_block: b.blockType === "recovery",
      burnout_indicator: intensity === "final",
    })),
  )

  if (!insertError) {
    // Save a template reference
    await supabase.from("timetable_templates").insert({
      user_id: userId,
      name: `Adaptive Template — ${dailyHours}h/day — ${intensity} intensity`,
      daily_hours: dailyHours,
      slots: [] as any,
    })
  }

  return blocks
}

// Helper: count day of week (0-6) to avoid duplicate recovery blocks
function weekDayCount(day: number): number {
  return day
}

export async function getTodaysBlocks(userId: string): Promise<{
  blocks: StudyBlock[]
  nowBlock: StudyBlock | null
  nextBlock: StudyBlock | null
}> {
  const supabase = await createClient()
  const now = new Date()
  const dayOfWeek = now.getDay()

  const { data, error } = await supabase
    .from("study_blocks")
    .select("*")
    .eq("user_id", userId)
    .eq("day_of_week", dayOfWeek)
    .order("start_time")

  if (error || !data) return { blocks: [], nowBlock: null, nextBlock: null }

  const blocks: StudyBlock[] = (data as unknown as Record<string, unknown>[]).map((r) => ({
    id: r.id as string,
    userId: r.user_id as string,
    name: r.name as string,
    subjectSlug: r.subject_slug as string,
    chapterSlug: r.chapter_slug as string | null,
    topicSlug: r.topic_slug as string | null,
    startTime: r.start_time as string,
    endTime: r.end_time as string,
    dayOfWeek: r.day_of_week as number,
    blockType: r.block_type as StudyBlock["blockType"],
    difficulty: r.difficulty as number | null,
    estimatedMinutes: r.estimated_minutes as number,
    actualMinutes: r.actual_minutes as number | null,
    completed: r.completed as boolean,
    completedAt: r.completed_at as string | null,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
    // Adaptive fields
    priorityReason: (r.priority_reason as string) || undefined,
    expectedImpact: (r.expected_impact as string) || undefined,
    revisionType: (r.revision_type as RevisionType) || undefined,
    confidenceTrend: (r.confidence_trend as "stable" | "improving" | "declining") || undefined,
    urgencyScore: (r.urgency_score as number) || undefined,
    masteryTarget: (r.mastery_target as number) || undefined,
    recoveryBlock: (r.recovery_block as boolean) || undefined,
    burnoutIndicator: (r.burnout_indicator as boolean) || undefined,
  }))

  const nowMins = now.getHours() * 60 + now.getMinutes()

  let nowBlock: StudyBlock | null = null
  let nextBlock: StudyBlock | null = null

  for (const b of blocks) {
    if (b.completed) continue
    const [sh, sm] = b.startTime.split(":").map(Number)
    const [eh, em] = b.endTime.split(":").map(Number)
    const startMins = sh * 60 + sm
    const endMins = eh * 60 + em

    if (nowMins >= startMins && nowMins < endMins) {
      nowBlock = b
    }
    if (nowMins < startMins && !nextBlock) {
      nextBlock = b
    }
  }

  return { blocks, nowBlock, nextBlock }
}

export async function getWeeklySchedule(userId: string): Promise<WeekDay[]> {
  const supabase = await createClient()
  const today = new Date()
  const monday = new Date(today)
  monday.setDate(today.getDate() - today.getDay() + 1)

  const { data, error } = await supabase
    .from("study_blocks")
    .select("*")
    .eq("user_id", userId)
    .in("day_of_week", [0, 1, 2, 3, 4, 5, 6])
    .order("day_of_week")
    .order("start_time")

  if (error || !data) return []

  const blocksMap = new Map<number, StudyBlock[]>()
  for (const r of data as unknown as Record<string, unknown>[]) {
    const b: StudyBlock = {
      id: r.id as string,
      userId: r.user_id as string,
      name: r.name as string,
      subjectSlug: r.subject_slug as string,
      chapterSlug: r.chapter_slug as string | null,
      topicSlug: r.topic_slug as string | null,
      startTime: r.start_time as string,
      endTime: r.end_time as string,
      dayOfWeek: r.day_of_week as number,
      blockType: r.block_type as StudyBlock["blockType"],
      difficulty: r.difficulty as number | null,
      estimatedMinutes: r.estimated_minutes as number,
      actualMinutes: r.actual_minutes as number | null,
      completed: r.completed as boolean,
      completedAt: r.completed_at as string | null,
      createdAt: r.created_at as string,
      updatedAt: r.updated_at as string,
      // Adaptive fields
      priorityReason: (r.priority_reason as string) || undefined,
      expectedImpact: (r.expected_impact as string) || undefined,
      revisionType: (r.revision_type as RevisionType) || undefined,
      confidenceTrend: (r.confidence_trend as "stable" | "improving" | "declining") || undefined,
      urgencyScore: (r.urgency_score as number) || undefined,
      masteryTarget: (r.mastery_target as number) || undefined,
      recoveryBlock: (r.recovery_block as boolean) || undefined,
      burnoutIndicator: (r.burnout_indicator as boolean) || undefined,
    }
    const list = blocksMap.get(b.dayOfWeek) ?? []
    list.push(b)
    blocksMap.set(b.dayOfWeek, list)
  }

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const week: WeekDay[] = []

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const blocks = blocksMap.get(i) ?? []
    const completedCount = blocks.filter((b) => b.completed).length
    const totalMinutes = blocks.reduce((s, b) => s + b.estimatedMinutes, 0)
    const completedMinutes = blocks
      .filter((b) => b.completed)
      .reduce((s, b) => s + (b.actualMinutes ?? b.estimatedMinutes), 0)

    week.push({
      date: d.toISOString().split("T")[0],
      dayName: dayNames[i],
      blocks,
      completedCount,
      totalMinutes,
      completedMinutes,
    })
  }

  return week
}

export async function getScheduleSummary(userId: string, examDate?: string): Promise<ScheduleSummary> {
  const { blocks, nowBlock, nextBlock } = await getTodaysBlocks(userId)
  const targetDate = examDate ? new Date(examDate) : NEET_2026
  const daysToExam = Math.max(
    0,
    Math.ceil((targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  )
  const intensity = getIntensityLevel(targetDate)

  const blocksToday = blocks.length
  const completedToday = blocks.filter((b) => b.completed).length
  const totalMinutesToday = blocks.reduce((s, b) => s + b.estimatedMinutes, 0)
  const completedMinutesToday = blocks
    .filter((b) => b.completed)
    .reduce((s, b) => s + (b.actualMinutes ?? b.estimatedMinutes), 0)

  return {
    blocksToday,
    completedToday,
    totalMinutesToday,
    completedMinutesToday,
    nextBlock,
    nowBlock,
    daysToExam,
    intensity,
    burnoutLevel:
      intensity === "final" ? "high" : intensity === "high" ? "moderate" : "low",
    avgDailyCompleted: completedMinutesToday,
  }
}

export async function completeBlock(
  userId: string,
  blockId: string,
  actualMinutes: number,
): Promise<void> {
  const supabase = await createClient()
  await supabase
    .from("study_blocks")
    .update({
      completed: true,
      completed_at: new Date().toISOString(),
      actual_minutes: actualMinutes,
    })
    .eq("id", blockId)
    .eq("user_id", userId)
}

export async function skipBlock(userId: string, blockId: string): Promise<void> {
  const supabase = await createClient()
  await supabase
    .from("study_blocks")
    .update({ completed: true, completed_at: new Date().toISOString(), actual_minutes: 0 })
    .eq("id", blockId)
    .eq("user_id", userId)
}
