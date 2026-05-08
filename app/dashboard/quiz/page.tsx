import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getRecentSessions, getResumableSessions } from "@/lib/quiz/queries"
import { ModePicker } from "@/components/quiz/mode-picker"
import { ResumeStrip } from "@/components/quiz/resume-strip"
import { RecentSessionsList } from "@/components/quiz/recent-sessions-list"
import { Card } from "@/components/ui/card"
import { Sparkles, Target, Trophy } from "lucide-react"

export const metadata = {
  title: "Quizzes · NEET Lab",
  description:
    "Six quiz modes with mistake intelligence, confidence calibration, and pause-anywhere autosave.",
}

export default async function QuizHubPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const [resumable, recent] = await Promise.all([
    getResumableSessions(user.id, 5),
    getRecentSessions(user.id, 8),
  ])

  const totalCompleted = recent.length
  const meanAccuracy =
    recent.length === 0
      ? 0
      : recent.reduce((acc, r) => acc + r.accuracy, 0) / recent.length
  const bestAccuracy = recent.reduce((m, r) => Math.max(m, r.accuracy), 0)

  return (
    <div className="flex flex-col gap-6 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <header className="flex flex-col gap-2">
        <div className="inline-flex w-max items-center gap-1.5 rounded-full border border-border/60 bg-background/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          <Sparkles className="h-3 w-3" />
          Adaptive Quiz Engine
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Sharpen your edge.
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Six quiz modes, mistake intelligence, confidence calibration, and
          pause-anywhere autosave. Each answer feeds your topic mastery and
          revision urgency in real time.
        </p>
      </header>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatTile
          label="Tests completed"
          value={totalCompleted.toString()}
          accent="#00e5ff"
          icon={<Trophy className="h-4 w-4" />}
        />
        <StatTile
          label="Average accuracy"
          value={`${meanAccuracy.toFixed(0)}%`}
          accent="#3ddc97"
          icon={<Target className="h-4 w-4" />}
        />
        <StatTile
          label="Personal best"
          value={`${bestAccuracy.toFixed(0)}%`}
          accent="#ffc947"
          icon={<Sparkles className="h-4 w-4" />}
        />
      </div>

      {/* Resume strip */}
      {resumable.length > 0 && <ResumeStrip sessions={resumable} />}

      {/* Mode grid */}
      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl font-semibold">Pick a mode</h2>
          <Link
            href="/dashboard/syllabus"
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Or browse syllabus →
          </Link>
        </div>
        <ModePicker />
      </section>

      {/* Recent */}
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xl font-semibold">Recent sessions</h2>
        <RecentSessionsList sessions={recent} />
      </section>
    </div>
  )
}

function StatTile({
  label,
  value,
  accent,
  icon,
}: {
  label: string
  value: string
  accent: string
  icon: React.ReactNode
}) {
  return (
    <Card className="glass relative overflow-hidden border-border/40 p-4">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}80, transparent)`,
        }}
      />
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <span style={{ color: accent }}>{icon}</span>
        {label}
      </div>
      <div className="mt-2 font-display text-3xl font-semibold tabular-nums">
        {value}
      </div>
    </Card>
  )
}
