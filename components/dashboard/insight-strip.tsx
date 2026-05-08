import Link from "next/link"
import { AlertTriangle, Info, Sparkles, TrendingUp, ArrowRight } from "lucide-react"
import type { Insight, InsightTone } from "@/lib/intelligence/types"

const TONE: Record<
  InsightTone,
  { fg: string; bg: string; ring: string; icon: typeof Info }
> = {
  alert: {
    fg: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    ring: "rgba(239,68,68,0.3)",
    icon: AlertTriangle,
  },
  warn: {
    fg: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    ring: "rgba(245,158,11,0.3)",
    icon: AlertTriangle,
  },
  info: {
    fg: "#00e5ff",
    bg: "rgba(0,229,255,0.06)",
    ring: "rgba(0,229,255,0.25)",
    icon: Sparkles,
  },
  win: {
    fg: "#22c55e",
    bg: "rgba(34,197,94,0.08)",
    ring: "rgba(34,197,94,0.3)",
    icon: TrendingUp,
  },
}

export function InsightStrip({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) {
    return (
      <section className="glass flex items-center gap-3 rounded-xl px-4 py-3 sm:px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#00e5ff]/10 text-[#00e5ff]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Take a few quizzes — once we have signal, this strip will surface what to do
          next.
        </p>
      </section>
    )
  }

  return (
    <section
      aria-label="Today's insights"
      className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
    >
      {insights.map((ins) => {
        const tone = TONE[ins.tone]
        const Icon = tone.icon
        const Body = (
          <article
            className="glass flex h-full flex-col gap-2.5 rounded-xl p-4 transition-colors"
            style={{ borderColor: tone.ring }}
          >
            <div className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-md"
                style={{ background: tone.bg, color: tone.fg }}
                aria-hidden="true"
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <h3 className="font-display text-sm font-semibold leading-tight">
                {ins.title}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{ins.body}</p>
            {ins.ctaLabel && ins.ctaHref ? (
              <span
                className="mt-1 inline-flex items-center gap-1 self-start text-[11px] font-medium"
                style={{ color: tone.fg }}
              >
                {ins.ctaLabel}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            ) : null}
          </article>
        )
        return ins.ctaHref ? (
          <Link
            key={ins.id}
            href={ins.ctaHref}
            className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#00e5ff]/60"
          >
            {Body}
          </Link>
        ) : (
          <div key={ins.id}>{Body}</div>
        )
      })}
    </section>
  )
}
