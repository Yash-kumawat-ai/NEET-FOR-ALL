export type FlashcardDeck = {
  id: string
  user_id: string
  name: string
  subject_id: string | null
  created_at: string
  updated_at: string
  card_count?: number
  due_count?: number
  subject?: {
    id: string
    name: string
    color: string
  } | null
}

export type Flashcard = {
  id: string
  deck_id: string
  front: string
  back: string
  image_url: string | null
  source_type: "ncert_cloze" | "diamond" | "custom"
  topic_id: string | null
  created_at: string
  updated_at: string
}

export type FlashcardReview = {
  id: string
  user_id: string
  flashcard_id: string
  ease_factor: number
  interval_days: number
  repetitions: number
  next_review_at: string
  last_reviewed_at: string | null
  created_at: string
}

export type DeckProgress = {
  total: number
  due: number
  new: number
  reviewed: number
}

export type ReviewQuality = 1 | 2 | 3 | 4

export const REVIEW_LABELS: Record<ReviewQuality, string> = {
  1: "Again",
  2: "Hard",
  3: "Good",
  4: "Easy",
}

export const REVIEW_COLORS: Record<ReviewQuality, string> = {
  1: "var(--destructive)",
  2: "orange",
  3: "var(--success)",
  4: "var(--accent)",
}
