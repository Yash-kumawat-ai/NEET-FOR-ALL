import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getSessionAttempts,
  getSessionQuestions,
  getSessionSummary,
} from "@/lib/quiz/queries"
import { QuizPlayer } from "@/components/quiz/quiz-player"

export default async function QuizSessionPage({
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

  if (summary.status === "completed") {
    redirect(`/dashboard/quiz/${sessionId}/review`)
  }

  const [questions, attempts] = await Promise.all([
    getSessionQuestions(sessionId),
    getSessionAttempts(sessionId),
  ])

  return (
    <QuizPlayer
      summary={summary}
      questions={questions}
      initialAttempts={attempts}
    />
  )
}
