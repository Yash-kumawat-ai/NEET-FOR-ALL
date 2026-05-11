"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"

type FlashcardDisplayProps = {
  front: string
  back: string
  imageUrl?: string | null
  flipped?: boolean
  onFlip?: () => void
}

export function FlashcardDisplay({ front, back, imageUrl, flipped, onFlip }: FlashcardDisplayProps) {
  const [isFlipped, setIsFlipped] = useState(flipped ?? false)

  const handleFlip = () => {
    const next = !isFlipped
    setIsFlipped(next)
    onFlip?.()
  }

  return (
    <div
      className="relative h-72 w-full cursor-pointer perspective-1000"
      onClick={handleFlip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === " " && handleFlip()}
    >
      <div
        className="absolute inset-0 transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        <Card
          className="absolute inset-0 flex flex-col items-center justify-center p-6"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
            Question
          </div>
          <p className="text-center text-base font-medium leading-relaxed">
            {front}
          </p>
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              className="mt-3 max-h-32 rounded object-contain"
            />
          )}
          <div className="mt-4 text-xs text-muted-foreground">Tap to reveal</div>
        </Card>

        <Card
          className="absolute inset-0 flex flex-col items-center justify-center p-6"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
            Answer
          </div>
          <p className="text-center text-base font-medium leading-relaxed">
            {back}
          </p>
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              className="mt-3 max-h-32 rounded object-contain"
            />
          )}
        </Card>
      </div>
    </div>
  )
}
