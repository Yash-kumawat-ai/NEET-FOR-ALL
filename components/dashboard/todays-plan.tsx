import Link from "next/link"
import { ArrowRight, CheckCircle2, Circle, PlayCircle } from "lucide-react"
import { SUBJECT_COLORS } from "@/lib/constants/subjects"
import { cn } from "@/lib/utils"

export type PlanItem = {
  id: string
  topic: string
  chapter: string
  subject: "Physics" | "Chemistry" | "Biology"
  difficulty: "Easy" | "Medium" | "Hard"
  minutes: number
  status: "todo" | "in-progress" | "done"
  href?: string
}

const statusMap: Record<
  PlanItem["status"],
  { icon: React.ComponentType<{ className?: string }>; label: string; color: string }
> = {
  todo: { icon: Circle, label: "Not started", color: "var(--muted-foreground)" },
  "in-progress": {
    icon: PlayCircle,
    label: "In progress",
    color: "#00e5ff",
  },
  done: { icon: CheckCircle2, label: "Complete", color: "#00ff88" },
}

export function TodaysPlan({
  items,
  heading = "Today's plan",
  subheading,
}: {
  items: PlanItem[]
  heading?: string
  subheading?: string
}) {
  const totalMinutes = items.reduce((acc, t) => acc + t.minutes, 0)
  const completedMinutes = items
    .filter((t) => t.status === "done")
    .reduce((acc, t) => acc + t.minutes, 0)
  const inProgressMinutes = items
    .filter((t) => t.status === "in-progress")
    .reduce((acc, t) => acc + t.minutes, 0)
  const pct =
    totalMinutes === 0
      ? 0
      : Math.round(
          ((completedMinutes + inProgressMinutes * 0.5) / totalMinutes) * 100,
        )

  const computedSubheading =
    subheading ??
    `${items.length} topics · ${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`

  return (
    <section className="glass rounded-xl">
      <header className="flex items-center justify-between gap-3 border-b border-border/40 p-5">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-lg font-semibold text-foreground">
            {heading}
          </h2>
          <p className="font-mono text-[11px] text-muted-foreground">
            {computedSubheading}
          </p>
        </div>
        <Link
          href="/dashboard/syllabus"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#00e5ff] hover:underline"
        >
          Open syllabus
          <ArrowRight className="h-3 w-3" />
        </Link>
      </header>

      {/* Progress strip */}
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Day progress
          </span>
          <span className="font-mono text-xs text-foreground">{pct}%</span>
        </div>
        <div
          className="mt-2 h-1 w-full overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[#00e5ff] transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="px-5 py-8 text-center text-sm text-muted-foreground">
          No topics queued yet. Open the syllabus to start your first one.
        </div>
      ) : (
        <ul className="flex flex-col p-3">
          {items.map((topic) => {
            const StatusIcon = statusMap[topic.status].icon
            const subjColor = SUBJECT_COLORS[topic.subject]
            const actionLabel = topic.status === "done" ? "Review" : "Start"
            const actionAria =
              topic.status === "done"
                ? `Review ${topic.topic}`
                : `Start ${topic.topic}`
            const actionClass = cn(
              "ml-1 inline-flex h-8 items-center justify-center rounded-md px-3 text-xs font-medium transition-colors",
              topic.status === "done"
                ? "border border-border/60 text-muted-foreground"
                : "bg-[#00e5ff] text-[#03121a] hover:bg-[#00e5ff]/90",
            )
            return (
              <li
                key={topic.id}
                className="group flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-secondary/40 sm:gap-4 sm:px-3"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-semibold uppercase"
                  style={{
                    background: subjColor.soft,
                    color: subjColor.hex,
                    border: `1px solid ${subjColor.hex}33`,
                  }}
                  aria-hidden="true"
                >
                  {topic.subject.slice(0, 3)}
                </span>

                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">
                    {topic.topic}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {topic.chapter} · {topic.difficulty}
                  </span>
                </div>

                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                  {topic.minutes}m
                </span>

                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px]"
                  style={{
                    color: statusMap[topic.status].color,
                  }}
                  aria-label={statusMap[topic.status].label}
                >
                  <StatusIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {statusMap[topic.status].label}
                  </span>
                </span>

                {topic.href ? (
                  <Link
                    href={topic.href}
                    className={actionClass}
                    aria-label={actionAria}
                  >
                    {actionLabel}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={actionClass}
                    aria-label={actionAria}
                  >
                    {actionLabel}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
