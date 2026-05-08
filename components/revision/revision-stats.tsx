import type { UrgencyTopic } from "@/lib/intelligence/types"
import { Flame, Clock, CalendarCheck, Sparkles } from "lucide-react"

const TONE = {
  critical: { fg: "#ef4444", bg: "rgba(239,68,68,0.1)", label: "Critical" },
  soon: { fg: "#f59e0b", bg: "rgba(245,158,11,0.1)", label: "Soon" },
  scheduled: { fg: "#00e5ff", bg: "rgba(0,229,255,0.08)", label: "Scheduled" },
  fresh: { fg: "#94a3b8", bg: "rgba(148,163,184,0.08)", label: "Fresh" },
} as const

export function RevisionStats({ queue }: { queue: UrgencyTopic[] }) {
  const counts = {
    critical: queue.filter((q) => q.band === "critical").length,
    soon: queue.filter((q) => q.band === "soon").length,
    scheduled: queue.filter((q) => q.band === "scheduled").length,
    fresh: queue.filter((q) => q.band === "fresh").length,
  }

  const minutesCritical = queue
    .filter((q) => q.band === "critical")
    .reduce((sum, q) => sum + q.estimatedMinutes, 0)

  const cards = [
    {
      key: "critical",
      label: TONE.critical.label,
      value: counts.critical,
      hint:
        counts.critical === 0
          ? "Nothing urgent"
          : `${minutesCritical} min to clear`,
      tone: TONE.critical,
      icon: Flame,
    },
    {
      key: "soon",
      label: TONE.soon.label,
      value: counts.soon,
      hint: counts.soon > 0 ? "Review this week" : "Clear",
      tone: TONE.soon,
      icon: Clock,
    },
    {
      key: "scheduled",
      label: TONE.scheduled.label,
      value: counts.scheduled,
      hint: "On track",
      tone: TONE.scheduled,
      icon: CalendarCheck,
    },
    {
      key: "fresh",
      label: TONE.fresh.label,
      value: counts.fresh,
      hint: "New territory",
      tone: TONE.fresh,
      icon: Sparkles,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => {
        const Icon = c.icon
        return (
          <div
            key={c.key}
            className="glass flex flex-col gap-2 rounded-xl p-4"
            style={{
              borderColor: c.tone.fg + "33",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {c.label}
              </span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-md"
                style={{ background: c.tone.bg, color: c.tone.fg }}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className="font-display text-3xl font-semibold tabular-nums"
                style={{ color: c.tone.fg }}
              >
                {c.value}
              </span>
              <span className="text-xs text-muted-foreground">topics</span>
            </div>
            <p className="text-xs text-muted-foreground">{c.hint}</p>
          </div>
        )
      })}
    </div>
  )
}
