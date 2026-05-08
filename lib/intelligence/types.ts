// Shared types for the intelligence layer.
// Calculators return either real signal or `insufficient_data: true`.

export type Confidence = "low" | "medium" | "high"

export type MistakeType =
  | "conceptual"
  | "formula_recall"
  | "careless"
  | "time_pressure"
  | "retention"
  | "random_guess"
  | "panic"

// =====================================================================
// Memory & retention
// =====================================================================
export type RetentionEstimate = {
  topicId: string
  topicName: string
  chapterName: string
  subjectName: string
  subjectColor: string
  daysSinceStudied: number | null // null = never studied
  retention: number // 0..100, current modeled retention
  decayRate: number // per-day half-life multiplier (depends on difficulty)
}

// =====================================================================
// Revision urgency
// =====================================================================
export type UrgencyBand = "critical" | "soon" | "scheduled" | "fresh"

export type UrgencyTopic = {
  topicId: string
  topicSlug: string
  topicName: string
  chapterSlug: string
  chapterName: string
  subjectSlug: string
  subjectName: string
  subjectColor: string
  retention: number
  daysSinceStudied: number | null
  weightage: number // NEET weightage 0..100
  difficulty: number // 1..5
  averageConfidence: number | null // 0..100; null if no attempts
  recentAccuracy: number | null
  urgencyScore: number // 0..100
  band: UrgencyBand
  reason: string // short human label
  estimatedMinutes: number
}

// =====================================================================
// Confidence intelligence
// =====================================================================
export type ConfidenceCell = {
  level: Confidence
  attempts: number
  correct: number
  accuracy: number | null // 0..100
}

export type CalibrationReport =
  | { insufficient_data: true; attemptsNeeded: number }
  | {
      insufficient_data: false
      cells: ConfidenceCell[]
      overconfidenceRate: number // % of high-confidence answers that were wrong
      underconfidenceRate: number // % of low-confidence answers that were correct
      brierScore: number // 0..1, lower = better calibrated
      verdict: "well_calibrated" | "overconfident" | "underconfident" | "mixed"
      summary: string
    }

// =====================================================================
// Session quality
// =====================================================================
export type SessionQualityReport =
  | { insufficient_data: true; sessionsNeeded: number }
  | {
      insufficient_data: false
      avgAccuracy: number
      avgQuestionsPerSession: number
      avgMinutes: number
      bestHour: number | null // 0..23 (highest accuracy hour bucket)
      bestDayName: string | null // 'Mon' .. 'Sun'
      fatigueAfterMinutes: number | null // accuracy drop point
      streakIntegrity: number // 0..100, % of last 14 days with study activity
    }

// =====================================================================
// NEET DNA
// =====================================================================
export type SubjectAffinity = {
  subjectName: string
  subjectColor: string
  accuracy: number
  attempts: number
  avgTimeSeconds: number
  share: number // % of total attempts
}

export type MistakeFingerprint = {
  mistakeType: MistakeType
  count: number
  share: number
}

export type NeetDna =
  | { insufficient_data: true; attemptsNeeded: number }
  | {
      insufficient_data: false
      profileLabel: string // e.g., "The Methodical Biologist"
      strongestSubject: SubjectAffinity | null
      weakestSubject: SubjectAffinity | null
      affinities: SubjectAffinity[]
      dominantMistake: MistakeFingerprint | null
      mistakes: MistakeFingerprint[]
      avgPaceSeconds: number
      paceLabel: "fast" | "balanced" | "slow"
      flagThenSolveRate: number // 0..100
    }

// =====================================================================
// Insights (dashboard cards)
// =====================================================================
export type InsightTone = "alert" | "warn" | "info" | "win"

export type Insight = {
  id: string
  tone: InsightTone
  title: string
  body: string
  ctaLabel?: string
  ctaHref?: string
}

// =====================================================================
// Daily plan
// =====================================================================
export type DailyPlanItem = {
  topicId: string
  topicSlug: string
  topicName: string
  chapterSlug: string
  chapterName: string
  subjectSlug: string
  subjectName: string
  subjectColor: string
  reason: "critical_revision" | "soon_revision" | "weak_subject" | "high_yield_new"
  estimatedMinutes: number
  difficulty: number
}
