"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { calcSM2, getDeckProgress, generateClozeCards, generateDiamondCards } from "@/lib/flashcard/sm2"
import type { GeneratedCard } from "@/lib/flashcard/sm2"

export async function createDeckAction(name: string, subjectId?: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: deck, error } = await supabase
    .from("flashcard_decks")
    .insert({
      user_id: user.id,
      name,
      subject_id: subjectId ?? null,
    })
    .select("id")
    .single()

  if (error || !deck) {
    return { ok: false as const, error: error?.message ?? "Failed to create deck" }
  }

  revalidatePath("/dashboard/flashcards")
  return { ok: true as const, deckId: deck.id }
}

export async function getUserDecksAction() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: decks } = await supabase
    .from("flashcard_decks")
    .select(`
      id, name, subject_id, created_at, updated_at,
      subject:subjects(id, name, color),
      flashcards(id)
    `)
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })

  return (decks ?? []).map((d) => ({
    id: d.id,
    name: d.name,
    subject_id: d.subject_id,
    created_at: d.created_at,
    updated_at: d.updated_at,
    card_count: (d.flashcards ?? []).length,
    subject: d.subject,
  }))
}

export async function getDeckWithProgressAction(deckId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: deck } = await supabase
    .from("flashcard_decks")
    .select(`
      id, name, subject_id, created_at, updated_at,
      subject:subjects(id, name, color),
      flashcards(id)
    `)
    .eq("id", deckId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!deck) return null

  const progress = await getDeckProgress(supabase, user.id, deckId)

  return {
    id: deck.id,
    name: deck.name,
    subject_id: deck.subject_id,
    created_at: deck.created_at,
    updated_at: deck.updated_at,
    card_count: (deck.flashcards ?? []).length,
    subject: deck.subject,
    progress,
  }
}

export async function generateCardsForTopicAction(
  deckId: string,
  topicId: string,
  count: number,
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: deck } = await supabase
    .from("flashcard_decks")
    .select("id")
    .eq("id", deckId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!deck) return { ok: false as const, error: "Deck not found" }

  const { data: topic } = await supabase
    .from("topics")
    .select("id, name, summary")
    .eq("id", topicId)
    .maybeSingle()

  if (!topic) return { ok: false as const, error: "Topic not found" }

  const summary = topic.summary ?? `${topic.name} is an important topic in the NEET syllabus.`

  const clozeCount = Math.floor(count * 0.6)
  const diamondCount = count - clozeCount

  const clozeCards = generateClozeCards(summary, clozeCount, topicId)
  const diamondCards = generateDiamondCards(summary, diamondCount, topicId)

  const allCards: GeneratedCard[] = [...clozeCards, ...diamondCards]

  return { ok: true as const, cards: allCards, topicName: topic.name }
}

export async function saveGeneratedCardsAction(
  deckId: string,
  cards: { front: string; back: string; source_type: string; topic_id: string | null }[],
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: deck } = await supabase
    .from("flashcard_decks")
    .select("id")
    .eq("id", deckId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!deck) return { ok: false as const, error: "Deck not found" }

  const cardRows = cards.map((c) => ({
    deck_id: deckId,
    front: c.front,
    back: c.back,
    source_type: c.source_type,
    topic_id: c.topic_id,
  }))

  const { data: insertedCards, error: cardErr } = await supabase
    .from("flashcards")
    .insert(cardRows)
    .select("id")

  if (cardErr) {
    return { ok: false as const, error: cardErr.message }
  }

  const reviewRows = (insertedCards ?? []).map((c) => ({
    user_id: user.id,
    flashcard_id: c.id,
    ease_factor: 2.5,
    interval_days: 1,
    repetitions: 0,
    next_review_at: new Date().toISOString(),
  }))

  await supabase.from("flashcard_reviews").insert(reviewRows)

  revalidatePath("/dashboard/flashcards")
  return { ok: true as const, count: insertedCards?.length ?? 0 }
}

export async function submitReviewAction(cardId: string, quality: number) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: "Not authenticated" }

  const { data: review } = await supabase
    .from("flashcard_reviews")
    .select("id, ease_factor, interval_days, repetitions")
    .eq("user_id", user.id)
    .eq("flashcard_id", cardId)
    .maybeSingle()

  if (!review) {
    const { data: newReview } = await supabase
      .from("flashcard_reviews")
      .insert({
        user_id: user.id,
        flashcard_id: cardId,
        ease_factor: 2.5,
        interval_days: 1,
        repetitions: 0,
        next_review_at: new Date().toISOString(),
      })
      .select("id")
      .single()

    if (!newReview) return { ok: false as const, error: "Failed to create review" }

    const result = calcSM2(2.5, 1, 0, quality)
    const nextReview = new Date()
    nextReview.setDate(nextReview.getDate() + result.newInterval)

    await supabase
      .from("flashcard_reviews")
      .update({
        ease_factor: result.newEase,
        interval_days: result.newInterval,
        repetitions: result.newReps,
        next_review_at: nextReview.toISOString(),
        last_reviewed_at: new Date().toISOString(),
      })
      .eq("id", newReview.id)

    return { ok: true as const, nextInterval: result.newInterval }
  }

  const result = calcSM2(
    review.ease_factor,
    review.interval_days,
    review.repetitions,
    quality,
  )

  const nextReview = new Date()
  nextReview.setDate(nextReview.getDate() + result.newInterval)

  await supabase
    .from("flashcard_reviews")
    .update({
      ease_factor: result.newEase,
      interval_days: result.newInterval,
      repetitions: result.newReps,
      next_review_at: nextReview.toISOString(),
      last_reviewed_at: new Date().toISOString(),
    })
    .eq("id", review.id)

  return { ok: true as const, nextInterval: result.newInterval }
}

export async function getDueCardsForDeckAction(deckId: string, limit = 50) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: reviews } = await supabase
    .from("flashcard_reviews")
    .select(`
      id,
      flashcard_id,
      flashcards!inner(
        id,
        front,
        back,
        image_url,
        source_type,
        topic_id,
        deck:flashcard_decks!inner(id, name, subject:subjects(id, name, color))
      )
    `)
    .eq("user_id", user.id)
    .eq("flashcards.deck_id", deckId)
    .lte("next_review_at", new Date().toISOString())
    .order("next_review_at", { ascending: true })
    .limit(limit)

  return (reviews ?? []).map((r: any) => ({
    reviewId: r.id,
    flashcardId: r.flashcard_id,
    front: r.flashcards.front,
    back: r.flashcards.back,
    imageUrl: r.flashcards.image_url,
    sourceType: r.flashcards.source_type,
    topicId: r.flashcards.topic_id,
    deckName: r.flashcards.deck.name,
    subjectName: r.flashcards.deck.subject?.name ?? null,
    subjectColor: r.flashcards.deck.subject?.color ?? null,
  }))
}

export async function deleteDeckAction(deckId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: "Not authenticated" }

  const { error } = await supabase
    .from("flashcard_decks")
    .delete()
    .eq("id", deckId)
    .eq("user_id", user.id)

  if (error) return { ok: false as const, error: error.message }

  revalidatePath("/dashboard/flashcards")
  return { ok: true as const }
}

export async function loadSubjectsAction() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("subjects")
    .select("id, name, color")
    .order("position")
  return (data ?? []) as { id: string; name: string; color: string }[]
}

export async function loadChaptersAction(subjectId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("chapters")
    .select("id, name")
    .eq("subject_id", subjectId)
    .order("position")
  return (data ?? []) as { id: string; name: string }[]
}

export async function loadTopicsAction(chapterId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("topics")
    .select("id, name, summary")
    .eq("chapter_id", chapterId)
    .order("position")
  return (data ?? []) as { id: string; name: string; summary: string | null }[]
}
