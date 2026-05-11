import { BookOpen } from "lucide-react"
import { CreateDeckForm } from "@/components/flashcards/create-deck-form"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export const metadata = {
  title: "New Deck · NEET Lab",
}

export default function NewDeckPage() {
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
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <BookOpen className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Create New Deck</h1>
            <p className="text-sm text-muted-foreground">
              Generate cards from NCERT topic summaries
            </p>
          </div>
        </div>
      </div>

      <CreateDeckForm />
    </div>
  )
}
