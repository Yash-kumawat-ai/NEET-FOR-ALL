import type { ConfidenceLevel, MistakeType } from "./types"

/**
 * Mastery delta per answered question.
 * Difficulty-weighted, confidence-aware.
 *  - Correct answers: +base · difficulty multiplier
 *  - Wrong answers:   −base, scaled down for low-confidence (you knew you didn't know)
 *  - Range clamped to [-8, +12] per question.
 */
export function calcMasteryDelta(
  isCorrect: boolean,
  difficulty: number,
  confidence: ConfidenceLevel | null,
): number {
  const diffMult = 0.6 + 0.2 * Math.min(5, Math.max(1, difficulty)) // 0.8..1.6
  if (isCorrect) {
    const confBonus =
      confidence === "high" ? 1.0 : confidence === "medium" ? 0.85 : 0.7
    return Math.round(6 * diffMult * confBonus) // ~+4..+10
  }
  const confPenalty =
    confidence === "high" ? 1.0 : confidence === "medium" ? 0.7 : 0.4
  return -Math.round(5 * diffMult * confPenalty) // ~-2..-8
}

/**
 * Adaptive next-difficulty using a streak-aware random walk.
 *  - Two correct in a row at current level → step up
 *  - Wrong → step down
 *  - Otherwise → hold
 */
export function nextAdaptiveDifficulty(
  current: number,
  recent: { isCorrect: boolean; difficulty: number }[],
): number {
  const last = recent[recent.length - 1]
  if (!last) return current
  if (!last.isCorrect) return Math.max(1, current - 1)
  const prev = recent[recent.length - 2]
  if (prev?.isCorrect && prev.difficulty === current) {
    return Math.min(5, current + 1)
  }
  return current
}

/**
 * Auto-classify wrong answers using behavioral signals.
 * Returns null when we don't have a confident guess — user is asked to tag.
 */
export function autoClassifyMistake(input: {
  isCorrect: boolean
  timeSpentSeconds: number
  answerChanges: number
  confidence: ConfidenceLevel | null
  avgTimeForQuestion: number // expected reasonable time
}): MistakeType | null {
  const { isCorrect, timeSpentSeconds, answerChanges, confidence, avgTimeForQuestion } =
    input
  if (isCorrect) return null

  if (timeSpentSeconds < 12) return "random_guess"
  if (answerChanges >= 2) return "panic"
  if (timeSpentSeconds > Math.max(120, avgTimeForQuestion * 2.2)) return "time_pressure"
  if (confidence === "high") return "careless" // confident but wrong → likely a slip
  return null // ambiguous — let the student tag it
}

/**
 * Confidence calibration band: how well does the student know what they know?
 *  - >0.85 = well-calibrated
 *  -  0.6  = ok
 *  - <0.5  = overconfident or underconfident depending on direction
 */
export function calibrationScore(samples: {
  confidence: ConfidenceLevel
  isCorrect: boolean
}[]): number {
  if (samples.length === 0) return 0
  const buckets: Record<ConfidenceLevel, { hit: number; total: number }> = {
    low: { hit: 0, total: 0 },
    medium: { hit: 0, total: 0 },
    high: { hit: 0, total: 0 },
  }
  for (const s of samples) {
    buckets[s.confidence].total++
    if (s.isCorrect) buckets[s.confidence].hit++
  }
  const ideal = { low: 0.3, medium: 0.65, high: 0.9 }
  let weighted = 0
  let count = 0
  for (const k of ["low", "medium", "high"] as ConfidenceLevel[]) {
    if (buckets[k].total === 0) continue
    const actual = buckets[k].hit / buckets[k].total
    const dist = Math.abs(actual - ideal[k])
    weighted += (1 - Math.min(1, dist * 2)) * buckets[k].total
    count += buckets[k].total
  }
  return count === 0 ? 0 : Math.round((weighted / count) * 100) / 100
}

/**
 * Reasonable expected-time-per-question for time pressure auto-detection.
 * Based on official NEET pacing: 200 questions / 200 min ≈ 60s avg.
 */
export function expectedSecondsForDifficulty(difficulty: number): number {
  return 30 + 15 * Math.max(1, Math.min(5, difficulty)) // 45..105s
}
