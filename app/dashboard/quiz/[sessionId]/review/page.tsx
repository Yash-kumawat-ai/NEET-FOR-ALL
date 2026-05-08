import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getSessionAttempts,
  getSessionQuestions,
  getSessionSummary,
} from "@/lib/quiz/queries"
import { calibrationScore } from "@/lib/quiz/scoring"
import { ReviewSummary } from "@/components/quiz/review-summary"
import { ReviewList } from "@/components/quiz/review-list"
import { RetryIncorrectButton } from "@/components/quiz/retry-incorrect-button"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import type { ConfidenceLevel } from "@/lib/quiz/types"

export default async function QuizReviewPage({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  const { sessionId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const summary = await getSessionSummary(sessionId)
  if (!summary) notFound()

  const [questions, attempts] = await Promise.all([
    getSessionQuestions(sessionId),
    getSessionAttempts(sessionId),
  ])

  const attemptByPos = new Map(attempts.map((a) => [a.position, a]))
  const items = questions.map((q, i) => ({
    question: q,
    attempt: attemptByPos.get(i) ?? null,
  }))

  const calSamples = attempts
    .filter((a) => a.confidenceLevel && a.isCorrect !== null)
    .map((a) => ({
      confidence: a.confidenceLevel as ConfidenceLevel,
      isCorrect: a.isCorrect as boolean,
    }))
  const calibration = calibrationScore(calSamples)

  const incorrectCount = attempts.filter((a) => a.isCorrect === false).length

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pb-20 pt-3 sm:px-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/quiz"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Back to quiz hub
        </Link>
        <div className="flex items-center gap-2">
          {incorrectCount > 0 && <RetryIncorrectButton sessionId={summary.id} />}
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/quiz/new?mode=adaptive">New session</Link>
          </Button>
        </div>
      </div>

      <ReviewSummary summary={summary} calibration={calibration} />
      <ReviewList sessionId={summary.id} items={items} />
    </div>
  )
}
