import { Target, BookOpen, Activity, Timer } from "lucide-react"

export type StatTilesData = {
  topicsStarted: number
  topicsTotal: number
  topicsMastered: number
  recentAccuracy: number | null
  totalAttempts: number
  avgTimeSeconds: number | null
}

export function StatTiles({ data }: { data: StatTilesData }) {
  const syllabusPct =
    data.topicsTotal > 0
      ? Math.round((data.topicsStarted / data.topicsTotal) * 100)
      : 0

  const tiles = [
    {
      label: "Syllabus",
      value: `${data.topicsStarted}/${data.topicsTotal}`,
      sub: `${syllabusPct}% touched · ${data.topicsMastered} mastered`,
      icon: BookOpen,
      color: "#00e5ff",
    },
    {
      label: "Accuracy",
      value: data.recentAccuracy == null ? "—" : `${data.recentAccuracy}%`,
      sub:
        data.totalAttempts === 0
          ? "Take a quiz to populate"
          : `Last ${Math.min(data.totalAttempts, 100)} attempts`,
      icon: Target,
      color: "#22c55e",
    },
    {
      label: "Attempts",
      value: data.totalAttempts.toString(),
      sub: data.totalAttempts === 0 ? "No attempts yet" : "Total questions answered",
      icon: Activity,
      color: "#7c3aed",
    },
    {
      label: "Avg time / Q",
      value: data.avgTimeSeconds == null ? "—" : `${data.avgTimeSeconds}s`,
      sub:
        data.avgTimeSeconds == null
          ? "Awaiting data"
          : data.avgTimeSeconds <= 50
            ? "On NEET pace"
            : `Goal ≤ 50s`,
      icon: Timer,
      color: "#f59e0b",
    },
  ]

  return (
    <section
      className="grid grid-cols-2 gap-3"
      aria-label="Performance summary"
    >
      {tiles.map((tile) => {
        const Icon = tile.icon
        return (
          <div
            key={tile.label}
            className="glass flex flex-col gap-3 rounded-xl p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {tile.label}
              </span>
              <Icon
                className="h-4 w-4"
                style={{ color: tile.color }}
                aria-hidden="true"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <span
                className="font-display text-2xl font-bold leading-none"
                style={{ color: tile.color }}
              >
                {tile.value}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {tile.sub}
              </span>
            </div>
          </div>
        )
      })}
    </section>
  )
}
