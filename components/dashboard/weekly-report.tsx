import { Sparkles, TrendingUp } from "lucide-react"
import { weeklyReport } from "@/lib/mock/dashboard"

const kindStyles: Record<string, { color: string; bg: string }> = {
  Boost: { color: "#00e5ff", bg: "rgba(0, 229, 255, 0.1)" },
  "Lock-in": { color: "#00ff88", bg: "rgba(0, 255, 136, 0.1)" },
  Watch: { color: "#ffc947", bg: "rgba(255, 201, 71, 0.1)" },
}

export function WeeklyReport() {
  return (
    <section className="glass relative overflow-hidden rounded-xl p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_100%_50%,rgba(124,58,237,0.12),transparent_60%)]"
      />

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7c3aed]">
            <Sparkles className="h-3 w-3" />
            AI Weekly Lab Report
          </span>
          <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
            Your week in review
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">
            Generated {weeklyReport.generatedOn}
          </span>
        </div>

        {/* Predicted score band */}
        <div className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/40 px-3 py-2">
          <TrendingUp className="h-4 w-4 text-[#00ff88]" />
          <div className="flex flex-col leading-tight">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Predicted NEET
            </span>
            <span className="font-mono text-base font-semibold text-foreground">
              {weeklyReport.predictedScore.from}–
              {weeklyReport.predictedScore.to}
            </span>
          </div>
        </div>
      </header>

      <p className="relative mt-5 max-w-2xl text-sm leading-relaxed text-foreground/90">
        {weeklyReport.summary}
      </p>

      <ul className="relative mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {weeklyReport.recommendations.map((rec) => {
          const style = kindStyles[rec.kind] ?? kindStyles.Boost
          return (
            <li
              key={rec.kind}
              className="flex flex-col gap-2 rounded-lg border border-border/50 bg-card/40 p-4"
            >
              <span
                className="inline-flex w-fit items-center rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                style={{ background: style.bg, color: style.color }}
              >
                {rec.kind}
              </span>
              <p className="text-sm leading-relaxed text-foreground/90">
                {rec.text}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
