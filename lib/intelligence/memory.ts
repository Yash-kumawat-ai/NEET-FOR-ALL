// Forgetting curve model — Ebbinghaus-style exponential decay,
// modulated by question difficulty and the student's last accuracy.
//
// retention(t) = exp(-t / tau)
//   where tau (in days) gets larger when the topic is mastered.
//
// We never invent retention for a topic that's never been studied:
// callers receive { daysSinceStudied: null } and must treat it as
// "no signal" rather than "0% retention".

export type DecayInputs = {
  daysSinceStudied: number
  mastery: number // 0..100
  difficulty: number // 1..5
  lastAccuracy?: number | null // 0..100; optional override
}

const MIN_TAU_DAYS = 1.5
const MAX_TAU_DAYS = 21

/**
 * Map a difficulty 1..5 to a baseline tau (days). Harder topics decay faster.
 */
function baselineTau(difficulty: number): number {
  // d=1 -> 6.5 days, d=5 -> 2.5 days
  const clamped = Math.max(1, Math.min(5, difficulty))
  return 7 - clamped
}

/**
 * Stronger mastery and recent accuracy stretch tau.
 */
export function effectiveTau(inputs: Omit<DecayInputs, "daysSinceStudied">): number {
  const { mastery, difficulty, lastAccuracy } = inputs
  const base = baselineTau(difficulty)
  const masteryMultiplier = 0.5 + (mastery / 100) * 2.5 // 0.5x..3x
  const accuracyMultiplier =
    lastAccuracy == null ? 1 : 0.7 + (lastAccuracy / 100) * 0.6 // 0.7x..1.3x
  const tau = base * masteryMultiplier * accuracyMultiplier
  return Math.max(MIN_TAU_DAYS, Math.min(MAX_TAU_DAYS, tau))
}

export function modeledRetention(inputs: DecayInputs): number {
  const { daysSinceStudied } = inputs
  if (daysSinceStudied <= 0) return Math.max(40, inputs.mastery)
  const tau = effectiveTau(inputs)
  // Anchor: at t=0 retention is max(60, mastery); decays exponentially.
  const anchor = Math.max(60, inputs.mastery)
  const r = anchor * Math.exp(-daysSinceStudied / tau)
  return Math.round(Math.max(0, Math.min(100, r)))
}

export function daysSince(date: Date | string | null | undefined): number | null {
  if (!date) return null
  const d = typeof date === "string" ? new Date(date) : date
  if (Number.isNaN(d.getTime())) return null
  const ms = Date.now() - d.getTime()
  return Math.max(0, ms / (1000 * 60 * 60 * 24))
}
