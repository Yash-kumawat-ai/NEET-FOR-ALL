import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getTodaysBlocks, getWeeklySchedule, getScheduleSummary } from "@/lib/timetable/engine"
import { WeekGrid } from "@/components/timetable/week-grid"
import { DayView } from "@/components/timetable/day-view"
import { ScheduleSummaryView } from "@/components/timetable/schedule-summary"
import { SetupWizard } from "@/components/timetable/setup-wizard"
import { CalendarDays } from "lucide-react"
import Link from "next/link"

export const metadata = {
  title: "Timetable · NEET Lab",
  description: "Adaptive daily and weekly study plan for NEET 2026.",
}

export default async function TimetablePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard/timetable")
  }

  const [week, { blocks: todaysBlocks, nowBlock, nextBlock }, summary] = await Promise.all([
    getWeeklySchedule(user.id),
    getTodaysBlocks(user.id),
    getScheduleSummary(user.id),
  ])

  const hasBlocks = week.some((d) => d.blocks.length > 0) || todaysBlocks.length > 0

  if (!hasBlocks) {
    return (
      <div className="flex min-h-svh flex-col">
        <div className="glass relative mx-auto w-full max-w-xl flex-1 flex-col overflow-hidden rounded-xl p-8 sm:p-12">
          <div className="mb-8 flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#00e5ff]/55 bg-[#00e5ff]/14 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#00e5ff]">
              <CalendarDays className="h-4 w-4" />
              Adaptive Timetable
            </span>
            <h1 className="font-display text-3xl font-semibold">
              Build your personal study plan
            </h1>
            <p className="text-muted-foreground">
              Your timetable adapts daily — prioritising what you need most,
              tightening as NEET 2026 approaches. Let&apos;s set it up in 2 minutes.
            </p>
          </div>
          <SetupWizard />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {summary.daysToExam > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-[#00e5ff]/20 bg-[#00e5ff]/5 p-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              NEET 2026 Countdown
            </span>
            <span className="font-display text-3xl font-bold text-[#00e5ff]">
              {summary.daysToExam}d
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="font-mono text-sm text-foreground">
              {summary.intensity.charAt(0).toUpperCase() + summary.intensity.slice(1)} intensity
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {todaysBlocks.filter((b) => b.completed).length}/{todaysBlocks.length} blocks done
            </span>
          </div>
        </div>
      )}

      <ScheduleSummaryView summary={summary} />

      {week.length > 0 && (
        <section className="glass rounded-xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">This week</h2>
            <Link
              href="/dashboard/timetable/setup"
              className="font-mono text-[11px] text-[#00e5ff] hover:underline"
            >
              Regenerate
            </Link>
          </div>
          <WeekGrid
            week={week}
            nowBlockId={nowBlock?.id}
          />
        </section>
      )}

      {todaysBlocks.length > 0 && (
        <section className="glass rounded-xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Today&apos;s schedule</h2>
            <span className="font-mono text-[11px] text-muted-foreground">
              {nowBlock ? (
                <span className="text-[#00e5ff]">Now: {nowBlock.name}</span>
              ) : nextBlock ? (
                <span>Next: {nextBlock.name}</span>
              ) : (
                "All done!"
              )}
            </span>
          </div>
          <DayView blocks={todaysBlocks} nowBlockId={nowBlock?.id} />
        </section>
      )}
    </div>
  )
}
