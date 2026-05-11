"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { submitReviewAction } from "@/app/dashboard/flashcards/actions"
import { useToast } from "@/components/ui/use-toast"

type ReviewCard = {
  reviewId: string
  flashcardId: string
  front: string
  back: string
  imageUrl: string | null
  sourceType: string
  topicId: string | null
  deckName: string
  subjectName: string | null
  subjectColor: string | null
}

type ReviewSessionProps = {
  initialCards: ReviewCard[]
  deckName: string
}

type ReviewQuality = 1 | 2 | 3 | 4

const QUALITY_BUTTONS: { quality: ReviewQuality; label: string; color: string }[] = [
  { quality: 1, label: "Again", color: "var(--destructive)" },
  { quality: 2, label: "Hard", color: "orange" },
  { quality: 3, label: "Good", color: "var(--success)" },
  { quality: 4, label: "Easy", color: "var(--accent)" },
]

function SessionComplete({ total }: { total: number }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
        <svg className="h-8 w-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="mb-2 text-xl font-bold">Session Complete!</h2>
      <p className="text-muted-foreground">
        You reviewed <span className="font-semibold text-foreground">{total}</span> cards.
        Great work!
      </p>
      <Button className="mt-6" asChild>
        <a href="/dashboard/flashcards">Back to Decks</a>
      </Button>
    </div>
  )
}

function AllCaughtUp() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted/50">
        <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h2 className="mb-2 text-xl font-bold">All Caught Up!</h2>
      <p className="text-muted-foreground">
        No cards are due for review right now. Check back later!
      </p>
      <Button className="mt-6" asChild>
        <a href="/dashboard/flashcards">Back to Decks</a>
      </Button>
    </div>
  )
}

export function ReviewSession({ initialCards, deckName }: ReviewSessionProps) {
  const { toast } = useToast()
  const [cards, setCards] = useState(() => {
    return [...initialCards].sort(() => Math.random() - 0.5)
  })
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [reviewedCount, setReviewedCount] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const currentCard = cards[currentIndex]
  const total = cards.length

  const handleFlip = useCallback(() => {
    setIsFlipped(true)
  }, [])

  const handleRate = useCallback(
    async (quality: ReviewQuality) => {
      if (!currentCard || isSubmitting) return
      setIsSubmitting(true)

      try {
        await submitReviewAction(currentCard.flashcardId, quality)
        setReviewedCount((n) => n + 1)

        if (currentIndex < total - 1) {
          setCurrentIndex((i) => i + 1)
          setIsFlipped(false)
        } else {
          setCards([])
        }
      } catch {
        toast({
          title: "Error",
          description: "Failed to save review. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsSubmitting(false)
      }
    },
    [currentCard, currentIndex, total, isSubmitting, toast],
  )

  if (total === 0) {
    return <AllCaughtUp />
  }

  const progress = total > 0 ? (reviewedCount / total) * 100 : 0

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="space-y-1">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{deckName}</span>
          <span className="text-muted-foreground">
            {reviewedCount} / {total}
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <div
        className="relative h-72 w-full cursor-pointer perspective-1000"
        onClick={() => !isFlipped && handleFlip()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === " " && !isFlipped && handleFlip()}
      >
        <div
          className={`absolute inset-0 transition-transform duration-500 transform-style-preserve-3d ${isFlipped ? "rotate-y-180" : ""}`}
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          <Card className="absolute inset-0 flex flex-col items-center justify-center p-6 backface-hidden">
            <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
              Question
            </div>
            <p className="text-center text-base font-medium leading-relaxed">
              {currentCard?.front}
            </p>
            {currentCard?.imageUrl && (
              <img
                src={currentCard.imageUrl}
                alt=""
                className="mt-3 max-h-24 rounded object-contain"
              />
            )}
            <div className="mt-4 text-xs text-muted-foreground">Tap to reveal</div>
          </Card>

          <Card
            className="absolute inset-0 flex flex-col items-center justify-center p-6 backface-hidden"
            style={{ transform: "rotateY(180deg)" }}
          >
            <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
              Answer
            </div>
            <p className="text-center text-base font-medium leading-relaxed">
              {currentCard?.back}
            </p>
          </Card>
        </div>
      </div>

      {isFlipped && (
        <div className="space-y-3">
          <p className="text-center text-sm text-muted-foreground">How well did you know this?</p>
          <div className="grid grid-cols-4 gap-2">
            {QUALITY_BUTTONS.map(({ quality, label, color }) => (
              <Button
                key={quality}
                variant="outline"
                className="h-auto py-3 text-sm font-medium"
                disabled={isSubmitting}
                onClick={() => handleRate(quality)}
                style={{ borderColor: color, color }}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {!isFlipped && (
        <Button className="w-full" onClick={handleFlip}>
          Show Answer
        </Button>
      )}
    </div>
  )
}
