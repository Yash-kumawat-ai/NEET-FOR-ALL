export type QuizMode =
  | "adaptive"
  | "practice"
  | "timed"
  | "topic"
  | "chapter"
  | "subject"
  | "full_mock"

export type QuizStatus = "in_progress" | "paused" | "completed" | "abandoned"

export type ConfidenceLevel = "low" | "medium" | "high"

export type MistakeType =
  | "conceptual"
  | "formula_recall"
  | "careless"
  | "time_pressure"
  | "retention"
  | "random_guess"
  | "panic"

export type OptionKey = "A" | "B" | "C" | "D"

export const MISTAKE_LABELS: Record<MistakeType, string> = {
  conceptual: "Conceptual gap",
  formula_recall: "Formula recall",
  careless: "Careless slip",
  time_pressure: "Time pressure",
  retention: "Forgot — retention",
  random_guess: "Random guess",
  panic: "Panic / second-guessed",
}

export const MISTAKE_DESCRIPTIONS: Record<MistakeType, string> = {
  conceptual: "I didn't understand the concept",
  formula_recall: "I knew it but couldn't recall the formula",
  careless: "I knew the answer but made a silly mistake",
  time_pressure: "Ran out of time and rushed",
  retention: "Studied this before but forgot",
  random_guess: "Guessed without any working",
  panic: "Changed my answer and got it wrong",
}

export const CONFIDENCE_META: Record<
  ConfidenceLevel,
  { label: string; color: string; description: string }
> = {
  low: {
    label: "Low",
    color: "#ff6b6b",
    description: "Just guessing",
  },
  medium: {
    label: "Medium",
    color: "#ffc947",
    description: "I think this is right",
  },
  high: {
    label: "High",
    color: "#3ddc97",
    description: "I'm confident",
  },
}

export type QuestionPayload = {
  id: string
  body: string
  options: Record<OptionKey, string>
  correctOption: OptionKey
  explanation: string | null
  difficulty: number
  topicId: string | null
  topicSlug: string | null
  topicName: string | null
  chapterSlug: string | null
  subjectSlug: string | null
  subjectName: string | null
  isPyq: boolean
  pyqYear: number | null
}

export type SessionAttempt = {
  questionId: string
  position: number
  selectedOption: OptionKey | null
  isCorrect: boolean | null
  timeSpentSeconds: number
  confidenceLevel: ConfidenceLevel | null
  flagged: boolean
  answerChanges: number
  mistakeType: MistakeType | null
}

export type SessionSummary = {
  id: string
  mode: QuizMode
  status: QuizStatus
  title: string
  totalQuestions: number
  currentIndex: number
  score: number
  accuracy: number
  durationSeconds: number | null
  elapsedSeconds: number
  startedAt: string
  lastActivityAt: string
  completedAt: string | null
}
