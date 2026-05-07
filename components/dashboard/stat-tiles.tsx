import { dashboardStats } from "@/lib/mock/dashboard"
import { Target, BookOpen, Trophy, Timer } from "lucide-react"

const tiles = [
  {
    label: "Topics done",
    valueText: `${dashboardStats.topicsDone}/${dashboardStats.topicsTotal}`,
    sub: `${Math.round((dashboardStats.topicsDone / dashboardStats.topicsTotal) * 100)}% syllabus`,
    icon: BookOpen,
    color: "#00e5ff",
  },
  {
    label: "Mock avg",
    valueText: `${dashboardStats.mockAvg}`,
    sub: "+24 this week",
    icon: Trophy,
    color: "#ffc947",
  },
  {
    label: "Accuracy",
    valueText: `${dashboardStats.accuracy}%`,
    sub: "Last 200 questions",
    icon: Target,
    color: "#00ff88",
  },
  {
    label: "Avg time / Q",
    valueText: "54s",
    sub: "Goal ≤ 50s",
    icon: Timer,
    color: "#7c3aed",
  },
]

export function StatTiles() {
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
                className="font-display text-2xl font-bold leading-none text-foreground"
                style={{ color: tile.color }}
              >
                {tile.valueText}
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
