export type BlockType =
  | "revision"
  | "new_topic"
  | "mock_test"
  | "rapid_recall"
  | "recovery"
  | "break"

export type RevisionType =
  | "active_recall"
  | "cloze_review"
  | "diamond_review"
  | "full_revision"
  | "ncert_rapid_recall"
  | "question_practice"

export type StudyBlock = {
  id: string
  userId: string
  name: string
  subjectSlug: string
  chapterSlug: string | null
  topicSlug: string | null
  startTime: string
  endTime: string
  dayOfWeek: number
  blockType: BlockType
  difficulty: number | null
  estimatedMinutes: number
  actualMinutes: number | null
  completed: boolean
  completedAt: string | null
  createdAt: string
  updatedAt: string
  // Adaptive intelligence fields
  priorityReason?: string
  expectedImpact?: string
  revisionType?: RevisionType | null
  confidenceTrend?: "stable" | "improving" | "declining" | null
  urgencyScore?: number
  masteryTarget?: number
  recoveryBlock?: boolean
  burnoutIndicator?: boolean
}

export type TimetableSlot = {
  start: string
  end: string
  type: BlockType
  subject: string | null
  revisionType: RevisionType | null
  topicId: string | null
  priorityReason: string | null
  expectedImpact: string | null
  confidenceTrend: "stable" | "improving" | "declining" | null
}

export type TimetableTemplate = {
  id: string
  userId: string
  name: string
  dailyHours: number
  slots: TimetableSlot[]
  createdAt: string
  updatedAt: string
}

export type SubjectConfig = {
  slug: string
  name: string
  color: string
  neetWeightage: number
}

export type TimetableConfig = {
  dailyHours: number
  weakSubjects: string[]
  examDate: string
}

export type IntensityLevel = "relaxed" | "medium" | "high" | "final"

export type ScheduleSummary = {
  blocksToday: number
  completedToday: number
  totalMinutesToday: number
  completedMinutesToday: number
  nextBlock: StudyBlock | null
  nowBlock: StudyBlock | null
  daysToExam: number
  intensity: IntensityLevel
  burnoutLevel: "low" | "moderate" | "high"
  avgDailyCompleted: number
}

export type WeekDay = {
  date: string
  dayName: string
  blocks: StudyBlock[]
  completedCount: number
  totalMinutes: number
  completedMinutes: number
}

export type IntelligenceSignal = {
  urgencyQueue: UrgencyTopicSignal[]
  subjectBalance: SubjectSignal[]
  burnoutLevel: "low" | "moderate" | "high"
  streakIntegrity: number
  avgDailyCompleted: number
  recentAccuracy: number | null
  avgPaceSeconds: number | null
}

export type UrgencyTopicSignal = {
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
  weightage: number
  difficulty: number
  averageConfidence: number | null
  recentAccuracy: number | null
  urgencyScore: number
  band: UrgencyBand
  reason: string
  estimatedMinutes: number
  confidenceTrend: "stable" | "improving" | "declining" | null
}

export type UrgencyBand = "critical" | "soon" | "scheduled" | "fresh"

export type SubjectSignal = {
  subjectSlug: string
  subjectName: string
  accuracy: number
  attempts: number
  urgencyCount: number
  criticalCount: number
  weakArea: boolean
}
