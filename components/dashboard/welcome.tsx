import { xpProgress } from "@/lib/mock/dashboard"

interface WelcomeProps {
  fullName: string
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 5) return "Burning the midnight oil"
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  if (hour < 21) return "Good evening"
  return "Late lab session"
}

export function Welcome({ fullName }: WelcomeProps) {
  const firstName = fullName.split(" ")[0]
  const xpPct = Math.round(
    (xpProgress.currentXp / xpProgress.nextLevelXp) * 100,
  )

  return (
    <section className="flex flex-col gap-4 px-4 pt-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            {greeting()}
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {firstName}.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your lab is calibrated. Today&apos;s plan is below — let&apos;s
            ship it.
          </p>
        </div>

        {/* XP / level progress bar */}
        <div className="glass flex w-full max-w-xs flex-col gap-2 rounded-xl px-4 py-3 sm:w-auto">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Level {xpProgress.level} · {xpProgress.levelName}
            </span>
            <span className="font-mono text-xs text-foreground">
              {xpProgress.currentXp}
              <span className="text-muted-foreground">
                /{xpProgress.nextLevelXp}
              </span>
            </span>
          </div>
          <div
            className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-valuenow={xpPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Level ${xpProgress.level} progress`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00e5ff] to-[#7c3aed]"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
