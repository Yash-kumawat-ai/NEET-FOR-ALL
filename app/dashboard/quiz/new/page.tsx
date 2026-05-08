import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import type { QuizMode } from "@/lib/quiz/types"
import { NewSessionForm } from "@/components/quiz/new-session-form"
import { ChevronLeft } from "lucide-react"

const VALID: QuizMode[] = [
  "adaptive",
  "practice",
  "timed",
  "topic",
  "chapter",
  "subject",
  "full_mock",
]

const TITLES: Record<QuizMode, string> = {
  adaptive: "Adaptive quiz",
  practice: "Practice quiz",
  timed: "Timed sprint",
  topic: "Topic practice",
  chapter: "Chapter test",
  subject: "Subject test",
  full_mock: "Full NEET mock",
}

const BLURBS: Record<QuizMode, string> = {
  adaptive:
    "Difficulty rebalances after each answer based on your live performance and confidence.",
  practice: "Untimed, mixed bag. Best for warming up.",
  timed:
    "Mixed-bag questions on a clock. Trains exam pacing without committing to a full mock.",
  topic: "Drill one topic until you own it. Mastery rolls up to the syllabus tree.",
  chapter:
    "Whole-chapter coverage. Best run right after you finish learning a chapter.",
  subject:
    "All chapters of a subject. Use as an end-of-month revision checkpoint.",
  full_mock:
    "180 questions across all three subjects, 200 minutes — exact NEET pattern.",
}

export default async function NewQuizPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; topic?: string; chapter?: string; subject?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const sp = await searchParams
  const mode = (VALID.includes(sp.mode as QuizMode) ? sp.mode : "adaptive") as QuizMode

  // Load subjects + chapters + topics for the dropdowns.
  const [subjectsRes, chaptersRes, topicsRes] = await Promise.all([
    supabase.from("subjects").select("id, slug, name, color").order("position"),
    supabase
      .from("chapters")
      .select("id, slug, name, subject_id")
      .order("position"),
    supabase
      .from("topics")
      .select("id, slug, name, chapter_id")
      .order("position"),
  ])

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-16 pt-4 sm:px-6">
      <Link
        href="/dashboard/quiz"
        className="inline-flex w-max items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to quiz hub
      </Link>

      <header className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          New session
        </span>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {TITLES[mode]}
        </h1>
        <p className="max-w-xl text-sm text-muted-foreground">{BLURBS[mode]}</p>
      </header>

      <NewSessionForm
        mode={mode}
        initialTopicSlug={sp.topic}
        initialChapterSlug={sp.chapter}
        initialSubjectSlug={sp.subject}
        subjects={subjectsRes.data ?? []}
        chapters={chaptersRes.data ?? []}
        topics={topicsRes.data ?? []}
      />
    </div>
  )
}
