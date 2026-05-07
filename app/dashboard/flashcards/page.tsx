import { Layers } from "lucide-react"
import { PhasePreview } from "@/components/dashboard/phase-preview"

export const metadata = {
  title: "Flashcards · NEET Lab",
  description:
    "High-yield flashcard decks with spaced repetition coming in Phase 5 of NEET Lab.",
}

export default function FlashcardsPage() {
  return (
    <PhasePreview
      phase="Phase 5 · Flashcard Decks"
      title="Cloze-style flashcards anchored to NCERT lines"
      description="Every card is generated from a single NCERT sentence or PYQ, then scheduled by an SM-2 spaced-repetition algorithm tuned for the NEET timeline."
      icon={Layers}
      accent="#00ff88"
      highlights={[
        {
          label: "NCERT cloze",
          detail:
            "Auto-generated fill-in-the-blank cards from highlighted NCERT lines.",
        },
        {
          label: "SM-2 scheduling",
          detail:
            "Cards re-surface based on your recall confidence, not arbitrary timers.",
        },
        {
          label: "Image cards",
          detail:
            "Diagram-based cards for anatomy, organic mechanisms, and physics setups.",
        },
      ]}
    />
  )
}
