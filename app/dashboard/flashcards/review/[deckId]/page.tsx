import { notFound } from "next/navigation"
import { getDueCardsForDeckAction, getDeckWithProgressAction } from "@/app/dashboard/flashcards/actions"
import { ReviewSession } from "@/components/flashcards/review-session"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export const metadata = {
  title: "Review · NEET Lab",
}

type PageProps = {
  params: Promise<{ deckId: string }>
}

export default async function ReviewPage({ params }: PageProps) {
  const { deckId } = await params
  const deck = await getDeckWithProgressAction(deckId)

  if (!deck) {
    notFound()
  }

  const cards = await getDueCardsForDeckAction(deckId)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/flashcards">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold">{deck.name}</h1>
          <p className="text-sm text-muted-foreground">
            {cards.length} cards due for review
          </p>
        </div>
      </div>

      <ReviewSession initialCards={cards} deckName={deck.name} />
    </div>
  )
}
