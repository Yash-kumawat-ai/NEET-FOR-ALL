import { Flame, ShieldCheck } from "lucide-react"

interface StreakCardProps {
  streak: number
}

export function StreakCard({ streak }: StreakCardProps) {
  // Build the last 7 days as a small sparkline (mock data: last 6 done, today active)
  const days = ["M", "T", "W", "T", "F", "S", "S"]
  const dayStates: Array<"done" | "active" | "rest"> = [
    "done",
    "done",
    "done",
    "done",
    "done",
    "done",
    "active",
  ]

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
            <span className="text-xs text-muted-foreground">days</span>
          </div>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ff4d6d]/30 bg-[#ff4d6d]/10">
          <Flame className="h-5 w-5 text-[#ff4d6d]" />
        </div>
      </header>

      {/* 7-day sparkline */}
      <div className="flex items-end justify-between gap-1.5">
        {days.map((d, i) => {
          const state = dayStates[i]
          return (
            <div
              key={`${d}-${i}`}
              className="flex flex-1 flex-col items-center gap-1.5"
            >
              <span
                className={
                  state === "active"
                    ? "h-7 w-full rounded-md bg-[#ff4d6d] shadow-[0_0_12px_-2px_rgba(255,77,109,0.6)]"
                    : state === "done"
                      ? "h-7 w-full rounded-md bg-[#ff4d6d]/30"
                      : "h-7 w-full rounded-md border border-dashed border-border"
                }
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] text-muted-foreground">
                {d}
              </span>
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-2 rounded-md border border-border/40 bg-secondary/40 px-3 py-2 text-xs">
        <ShieldCheck className="h-3.5 w-3.5 text-[#00ff88]" />
        <span className="text-muted-foreground">
          Streak shield active —{" "}
          <span className="text-foreground">1 grace day</span> available
        </span>
      </div>
    </section>
  )
}
