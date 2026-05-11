"use client"

import { Layers, Clock, CheckCircle2, BookOpen } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type DeckCard = {
  id: string
  name: string
  subject_id: string | null
  created_at: string
  updated_at: string
  card_count: number
  due_count: number
  subject: {
    id: string
    name: string
    color: string
  } | null
}

type DeckListProps = {
  decks: DeckCard[]
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted/50">
        <Layers className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mb-2 text-lg font-semibold">No flashcard decks yet</h3>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        Create your first deck to start mastering concepts with spaced repetition.
      </p>
      <Button asChild>
        <Link href="/dashboard/flashcards/new">
          <BookOpen className="mr-2 h-4 w-4" />
          Create your first deck
        </Link>
      </Button>
    </div>
  )
}

export function DeckList({ decks }: DeckListProps) {
  if (decks.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card className="group relative flex flex-col p-5 transition-colors hover:border-primary/30 cursor-pointer">
        <Link href="/dashboard/flashcards/new" className="flex h-full flex-col items-center justify-center py-4 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-muted-foreground/40 group-hover:border-primary">
            <BookOpen className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
          </div>
          <span className="text-sm font-medium text-muted-foreground group-hover:text-primary">
            Create new deck
          </span>
        </Link>
      </Card>

      {decks.map((deck) => {
        const accentColor =
          deck.subject?.color === "green"
            ? "#00ff88"
            : deck.subject?.color === "gold"
              ? "#ffc947"
              : "#00e5ff"

        return (
          <Card key={deck.id} className="flex flex-col p-5 transition-colors hover:border-primary/30">
            <div className="mb-3 flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ background: accentColor }}
                />
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {deck.subject?.name ?? "General"}
                </span>
              </div>
            </div>

            <h3 className="mb-1 font-semibold leading-tight">{deck.name}</h3>

            <div className="mt-auto flex items-center gap-4 pt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Layers className="h-3.5 w-3.5" />
                {deck.card_count} cards
              </span>
              {deck.due_count > 0 && (
                <span
                  className="flex items-center gap-1 font-medium"
                  style={{ color: accentColor }}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {deck.due_count} due
                </span>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="outline" className="flex-1" asChild>
                <Link href={`/dashboard/flashcards/review/${deck.id}`}>
                  Review
                </Link>
              </Button>
              <Button size="sm" variant="secondary" asChild>
                <Link href={`/dashboard/flashcards/${deck.id}`}>View</Link>
              </Button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
