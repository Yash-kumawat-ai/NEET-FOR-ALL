export type SM2Result = {
  newEase: number
  newInterval: number
  newReps: number
}

export function calcSM2(
  easeFactor: number,
  interval: number,
  repetitions: number,
  quality: number,
): SM2Result {
  let newEase = easeFactor
  let newInterval = interval
  let newReps = repetitions

  if (quality < 3) {
    newReps = 0
    newInterval = 1
  } else {
    if (repetitions === 0) {
      newInterval = 1
    } else if (repetitions === 1) {
      newInterval = 6
    } else {
      newInterval = Math.round(interval * easeFactor)
    }
    newReps = repetitions + 1
  }

  newEase = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
  )

  return { newEase, newInterval, newReps }
}

export type DueCard = {
  id: string
  flashcard_id: string
  front: string
  back: string
  image_url: string | null
  source_type: string
  deck_id: string
  deck_name: string
  subject_id: string | null
  subject_name: string | null
  subject_color: string | null
  topic_id: string | null
  topic_name: string | null
}

export async function dueCards(
  supabase: Awaited<ReturnType<typeof import("@/lib/supabase/server").createClient>>,
  userId: string,
  deckId: string,
  limit = 50,
): Promise<DueCard[]> {
  const { data, error } = await supabase
    .from("flashcard_reviews")
    .select(
      `
      id,
      flashcards!inner(
        id,
        front,
        back,
        image_url,
        source_type,
        deck_id,
        topic_id,
        deck:flashcard_decks!inner(name)
      )
    `,
    )
    .eq("user_id", userId)
    .eq("flashcards.deck_id", deckId)
    .lte("next_review_at", new Date().toISOString())
    .order("next_review_at", { ascending: true })
    .limit(limit)

  if (error) throw error

  const rows = data as unknown as {
    id: string
    flashcards: {
      id: string
      front: string
      back: string
      image_url: string | null
      source_type: string
      deck_id: string
      topic_id: string | null
      deck: { name: string }
    }
  }[]

  return rows.map((r) => ({
    id: r.id,
    flashcard_id: r.flashcards.id,
    front: r.flashcards.front,
    back: r.flashcards.back,
    image_url: r.flashcards.image_url,
    source_type: r.flashcards.source_type,
    deck_id: r.flashcards.deck_id,
    deck_name: r.flashcards.deck.name,
    subject_id: null,
    subject_name: null,
    subject_color: null,
    topic_id: r.flashcards.topic_id,
    topic_name: null,
  }))
}

export async function reviewCard(
  supabase: Awaited<ReturnType<typeof import("@/lib/supabase/server").createClient>>,
  userId: string,
  reviewId: string,
  quality: number,
): Promise<void> {
  const { data: review } = await supabase
    .from("flashcard_reviews")
    .select("ease_factor, interval_days, repetitions")
    .eq("id", reviewId)
    .eq("user_id", userId)
    .maybeSingle()

  if (!review) throw new Error("Review record not found")

  const { newEase, newInterval, newReps } = calcSM2(
    review.ease_factor,
    review.interval_days,
    review.repetitions,
    quality,
  )

  const nextReview = new Date()
  nextReview.setDate(nextReview.getDate() + newInterval)

  await supabase
    .from("flashcard_reviews")
    .update({
      ease_factor: newEase,
      interval_days: newInterval,
      repetitions: newReps,
      next_review_at: nextReview.toISOString(),
      last_reviewed_at: new Date().toISOString(),
    })
    .eq("id", reviewId)
    .eq("user_id", userId)
}

export type DeckProgress = {
  total: number
  due: number
  new: number
  reviewed: number
}

export async function getDeckProgress(
  supabase: Awaited<ReturnType<typeof import("@/lib/supabase/server").createClient>>,
  userId: string,
  deckId: string,
): Promise<DeckProgress> {
  const { data: cards } = await supabase
    .from("flashcards")
    .select("id")
    .eq("deck_id", deckId)

  const cardIds = (cards ?? []).map((c) => c.id)
  const total = cardIds.length

  if (total === 0) {
    return { total: 0, due: 0, new: 0, reviewed: 0 }
  }

  const { data: reviews } = await supabase
    .from("flashcard_reviews")
    .select("id, next_review_at, repetitions")
    .eq("user_id", userId)
    .in("flashcard_id", cardIds)

  const now = new Date()
  let due = 0
  let newCards = 0
  let reviewed = 0

  for (const r of reviews ?? []) {
    if (r.repetitions === 0) {
      newCards++
    } else {
      reviewed++
    }
    const nextReview = new Date(r.next_review_at)
    if (nextReview <= now) {
      due++
    }
  }

  return { total, due, new: newCards, reviewed }
}

export type GeneratedCard = {
  front: string
  back: string
  source_type: "ncert_cloze" | "diamond" | "custom"
  topic_id: string | null
}

export function generateClozeCards(
  topicSummary: string,
  count: number,
  topicId: string,
): GeneratedCard[] {
  const sentences = topicSummary
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30 && s.length < 300)

  const cards: GeneratedCard[] = []
  const used = new Set<number>()

  for (let i = 0; i < Math.min(count, sentences.length); i++) {
    let idx: number
    do {
      idx = Math.floor(Math.random() * sentences.length)
    } while (used.has(idx) && used.size < sentences.length)
    used.add(idx)

    const sentence = sentences[idx]
    const words = sentence.split(" ").filter((w) => w.length > 3)

    if (words.length < 3) continue

    const blankIdx = Math.floor(Math.random() * words.length)
    const blankWord = words[blankIdx]
    words[blankIdx] = "_______"

    cards.push({
      front: words.join(" ") + "?",
      back: blankWord,
      source_type: "ncert_cloze",
      topic_id: topicId,
    })
  }

  return cards
}

export function generateDiamondCards(
  topicSummary: string,
  count: number,
  topicId: string,
): GeneratedCard[] {
  const keyConceptPatterns = [
    /(?:is|are|was|were|refers to|defined as|known as|called) ([^,.]+)/gi,
    /(.+?)\s+(?:is|are|was|were)\s+([^,.]+)/gi,
  ]

  const definitions: { concept: string; definition: string }[] = []

  for (const pattern of keyConceptPatterns) {
    let match
    while ((match = pattern.exec(topicSummary)) !== null) {
      if (match[1] && match[2]) {
        definitions.push({
          concept: match[1].trim(),
          definition: match[2].trim(),
        })
      }
    }
  }

  const sentences = topicSummary
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20)

  for (const sentence of sentences) {
    const parts = sentence.split(",").map((p) => p.trim())
    if (parts.length >= 2) {
      definitions.push({
        concept: parts[0],
        definition: parts.slice(1).join(", "),
      })
    }
  }

  const cards: GeneratedCard[] = []
  const used = new Set<number>()

  for (let i = 0; i < Math.min(count, definitions.length); i++) {
    let idx: number
    do {
      idx = Math.floor(Math.random() * definitions.length)
    } while (used.has(idx) && used.size < definitions.length)
    used.add(idx)

    const d = definitions[idx]
    if (Math.random() > 0.5) {
      cards.push({
        front: `Define: ${d.concept}`,
        back: d.definition,
        source_type: "diamond",
        topic_id: topicId,
      })
    } else {
      cards.push({
        front: d.definition,
        back: d.concept,
        source_type: "diamond",
        topic_id: topicId,
      })
    }
  }

  return cards
}
