import { redirect } from "next/navigation"
import { LineChart as LineChartIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { AccuracyTrendChart } from "@/components/analytics/accuracy-trend-chart"
import { SubjectMixChart } from "@/components/analytics/subject-mix-chart"
import { MistakeDistChart } from "@/components/analytics/mistake-dist-chart"
import { CalibrationChart } from "@/components/analytics/calibration-chart"
import { MasteryHeatmap } from "@/components/analytics/mastery-heatmap"
import {
  getAccuracyTrend,
  getSubjectMix,
  getMistakeDistribution,
  getMasteryHeatmap,
} from "@/lib/intelligence/analytics-queries"
import { computeCalibrationReport } from "@/lib/intelligence/confidence"

export const metadata = {
  title: "Analytics · NEET Lab",
  description:
    "Deep performance analytics across subjects, mistake patterns, and calibration.",
}

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const [accuracy, subjects, mistakes, calibration, heatmap] = await Promise.all([
    getAccuracyTrend(user.id, 20),
    getSubjectMix(user.id),
    getMistakeDistribution(user.id),
    computeCalibrationReport(user.id),
    getMasteryHeatmap(user.id),
  ])

  return (
    <div className="flex flex-col gap-6 px-4 pb-12 sm:px-6 lg:px-8">
      <header className="glass relative flex flex-col gap-3 overflow-hidden rounded-xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(124,58,237,0.18),transparent_55%)]"
        />
        <div className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7c3aed]/80">
            <LineChartIcon className="h-3 w-3" aria-hidden="true" />
            Analytics
          </span>
          <h1 className="text-balance font-display text-2xl font-bold leading-tight sm:text-3xl">
            Where your marks are leaking — and where they hide
          </h1>
          <p className="max-w-2xl text-pretty text-sm text-muted-foreground">
            Every metric below is built from your own attempts. No averages, no
            class medians — just the patterns that move <em>your</em> NEET score.
          </p>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <article className="glass flex flex-col gap-4 rounded-xl p-5">
          <header className="flex items-baseline justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-display text-base font-semibold">Accuracy trend</h2>
              <p className="text-xs text-muted-foreground">
                Last {accuracy.length} completed sessions
              </p>
            </div>
          </header>
          <AccuracyTrendChart data={accuracy} />
        </article>

        <article className="glass flex flex-col gap-4 rounded-xl p-5">
          <header className="flex items-baseline justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-display text-base font-semibold">Subject mix</h2>
              <p className="text-xs text-muted-foreground">
                Share of attempts · subject accuracy
              </p>
            </div>
          </header>
          <SubjectMixChart data={subjects} />
        </article>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <article className="glass flex flex-col gap-4 rounded-xl p-5">
          <header className="flex items-baseline justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-display text-base font-semibold">
                Mistake distribution
              </h2>
              <p className="text-xs text-muted-foreground">
                What types of errors hurt you most
              </p>
            </div>
          </header>
          <MistakeDistChart data={mistakes} />
        </article>

        <article className="glass flex flex-col gap-4 rounded-xl p-5">
          <header className="flex items-baseline justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-display text-base font-semibold">
                Confidence calibration
              </h2>
              <p className="text-xs text-muted-foreground">
                Are you over- or under-confident? Honest self-rating wins NEET.
              </p>
            </div>
          </header>
          <CalibrationChart report={calibration} />
        </article>
      </section>

      <section className="glass flex flex-col gap-4 rounded-xl p-5">
        <header className="flex items-baseline justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-display text-base font-semibold">
              Chapter mastery heatmap
            </h2>
            <p className="text-xs text-muted-foreground">
              Darker = stronger. Click any chapter to drill in.
            </p>
          </div>
        </header>
        <MasteryHeatmap cells={heatmap} />
      </section>
    </div>
  )
}
