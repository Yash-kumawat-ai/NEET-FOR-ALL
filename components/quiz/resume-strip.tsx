import Link from "next/link"
import { Card } from "@/components/ui/card"
import { PauseCircle, Play } from "lucide-react"
import type { SessionSummary } from "@/lib/quiz/types"

export function ResumeStrip({ sessions }: { sessions: SessionSummary[] }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-semibold">Resume</h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {sessions.length} active
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {sessions.map((s) => {
          const progressPct =
            s.totalQuestions === 0
              ? 0
              : Math.round((s.currentIndex / s.totalQuestions) * 100)
          return (
            <Link
              key={s.id}
              href={`/dashboard/quiz/${s.id}`}
              className="group block focus-visible:outline-none"
              style={{ borderRadius: "var(--radius)" }}
            >
              <Card
                className="glass border-border/40 p-4 transition-colors hover:border-border hover:bg-secondary/40"
                style={{ borderRadius: "var(--radius)" }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                      style={{
                        background: "rgba(0, 229, 255, 0.10)",
                        color: "#00e5ff",
                        border: "1px solid rgba(0, 229, 255, 0.25)",
                      }}
                    >
                      {s.status === "paused" ? (
                        <PauseCircle className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{s.title}</div>
                      <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                        {s.mode.replace("_", " ")} ·{" "}
                        {s.currentIndex}/{s.totalQuestions}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-foreground">
                    {progressPct}%
                  </span>
                </div>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary/60">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${progressPct}%`,
                      background:
                        "linear-gradient(90deg, rgba(0,229,255,0.6), rgba(0,229,255,1))",
                    }}
                  />
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
