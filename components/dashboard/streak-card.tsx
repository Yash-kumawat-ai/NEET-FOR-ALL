import { Flame, ShieldCheck } from "lucide-react"

interface StreakCardProps {
  streak: number
  /** ISO date strings of days with study activity in the last 7 days */
  activeDays: string[]
}

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"]

export function StreakCard({ streak, activeDays }: StreakCardProps) {
  // Build last 7 days, oldest → today
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days: { iso: string; label: string; isToday: boolean }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    days.push({
      iso: d.toISOString().slice(0, 10),
      label: DAY_LABELS[d.getDay()],
      isToday: i === 0,
    })
  }
  const activeSet = new Set(activeDays)

  return (
    <section className="glass relative flex flex-col gap-4 overflow-hidden rounded-xl p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,77,109,0.18),transparent_50%)]"
      />

      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Streak
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-foreground">
              {streak}
            </span>
            <span className="text-xs text-muted-foreground">
              {streak === 1 ? "day" : "days"}
            </span>
          </div>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ff4d6d]/30 bg-[#ff4d6d]/10">
          <Flame className="h-5 w-5 text-[#ff4d6d]" aria-hidden="true" />
        </div>
      </header>

      <div className="flex items-end justify-between gap-1.5">
        {days.map((d, i) => {
          const active = activeSet.has(d.iso)
          return (
            <div
              key={`${d.iso}-${i}`}
              className="flex flex-1 flex-col items-center gap-1.5"
            >
              <span
                className={
                  d.isToday && active
                    ? "h-7 w-full rounded-md bg-[#ff4d6d] shadow-[0_0_12px_-2px_rgba(255,77,109,0.6)]"
                    : active
                      ? "h-7 w-full rounded-md bg-[#ff4d6d]/30"
                      : "h-7 w-full rounded-md border border-dashed border-border"
                }
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] text-muted-foreground">
                {d.label}
              </span>
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-2 rounded-md border border-border/40 bg-secondary/40 px-3 py-2 text-xs">
        <ShieldCheck className="h-3.5 w-3.5 text-[#00ff88]" aria-hidden="true" />
        <span className="text-muted-foreground">
          {streak === 0 ? (
            <>
              <span className="text-foreground">Start a quiz today</span> to
              ignite your streak
            </>
          ) : (
            <>
              Keep going —{" "}
              <span className="text-foreground">
                {streak < 7 ? `${7 - streak} days to a 7-day streak` : "you're on fire"}
              </span>
            </>
          )}
        </span>
      </div>
    </section>
  )
}
