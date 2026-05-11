import { Clock, Target, Zap, CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ScheduleSummary } from "@/lib/timetable/types"

interface ScheduleSummaryProps {
  summary: ScheduleSummary
}

const INTENSITY_CONFIG: Record<ScheduleSummary["intensity"], { label: string; color: string; desc: string }> = {
  relaxed: {
    label: "Relaxed",
    color: "#22c55e",
    desc: "Building foundation — take your time",
  },
  medium: {
    label: "Medium",
    color: "#f59e0b",
    desc: "Balanced pace — consistent revision key",
  },
  high: {
    label: "High",
    color: "#f97316",
    desc: "Intense schedule — mock tests + drilling",
  },
  final: {
    label: "Final",
    color: "#ef4444",
    desc: "Exam eve mode — pure revision only",
  },
}

export function ScheduleSummaryView({ summary }: ScheduleSummaryProps) {
  const ic = INTENSITY_CONFIG[summary.intensity]
  const dayPct =
    summary.totalMinutesToday > 0
      ? Math.round((summary.completedMinutesToday / summary.totalMinutesToday) * 100)
      : 0

  const tiles = [
    {
      label: "Blocks today",
      value: `${summary.completedToday}/${summary.blocksToday}`,
      sub: `${Math.round(summary.totalMinutesToday / 60)}h planned`,
      icon: CalendarDays,
      color: "#00e5ff",
    },
    {
      label: "Day progress",
      value: `${dayPct}%`,
      sub: `${summary.completedToday} completed`,
      icon: Target,
      color: "#00ff88",
    },
    {
      label: "Time done",
      value:
        summary.completedMinutesToday >= 60
          ? `${Math.floor(summary.completedMinutesToday / 60)}h ${summary.completedMinutesToday % 60}m`
          : `${summary.completedMinutesToday}m`,
      sub: `of ${summary.totalMinutesToday}m total`,
      icon: Clock,
      color: "#7c3aed",
    },
    {
      label: "Intensity",
      value: ic.label,
      sub: ic.desc,
      icon: Zap,
      color: ic.color,
    },
  ]

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => {
        const Icon = tile.icon
        return (
          <div key={tile.label} className="glass flex flex-col gap-3 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {tile.label}
              </span>
              <Icon className="h-4 w-4" style={{ color: tile.color }} aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span
                className="font-display text-2xl font-bold leading-none"
                style={{ color: tile.color }}
              >
                {tile.value}
              </span>
              <span className="text-[11px] text-muted-foreground">{tile.sub}</span>
            </div>
          </div>
        )
      })}
    </section>
  )
}
