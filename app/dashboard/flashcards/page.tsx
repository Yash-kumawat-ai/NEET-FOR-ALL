import { redirect } from "next/navigation"
import { Layers } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { DeckList } from "@/components/flashcards/deck-list"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getUserDecksAction } from "./actions"

export const metadata = {
  title: "Flashcards · NEET Lab",
  description: "High-yield flashcard decks with spaced repetition.",
}

export default async function FlashcardsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const decks = await getUserDecksAction()

  const cardIdsRes = await supabase
    .from("flashcards")
    .select("id, deck_id")
    .in("deck_id", decks.map((d) => d.id))

  const reviewRes = await supabase
    .from("flashcard_reviews")
    .select("flashcard_id, next_review_at")
    .eq("user_id", user.id)
    .in("flashcard_id", (cardIdsRes.data ?? []).map((c) => c.id))
    .lte("next_review_at", new Date().toISOString())

  const dueByDeck = new Map<string, number>()
  for (const r of reviewRes.data ?? []) {
    const card = (cardIdsRes.data ?? []).find((c) => c.id === r.flashcard_id)
    if (card) {
      dueByDeck.set(card.deck_id, (dueByDeck.get(card.deck_id) ?? 0) + 1)
    }
  }

  const decksWithDue = decks.map((d) => ({
    ...d,
    due_count: dueByDeck.get(d.id) ?? 0,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Layers className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Flashcard Decks</h1>
            <p className="text-sm text-muted-foreground">
              Spaced repetition for lasting recall
            </p>
          </div>
        </div>
        <Button asChild>
          <Link href="/dashboard/flashcards/new">
            <Layers className="mr-2 h-4 w-4" />
            New Deck
          </Link>
        </Button>
      </div>

      <DeckList decks={decksWithDue} />
    </div>
  )
}