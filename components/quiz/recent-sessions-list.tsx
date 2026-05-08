import Link from "next/link"
import { Card } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"
import type { SessionSummary } from "@/lib/quiz/types"

function fmtDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m < 60) return `${m}m ${s.toString().padStart(2, "0")}s`
  const h = Math.floor(m / 60)
  const mm = m % 60
  return `${h}h ${mm}m`
}

function fmtRelative(iso: string | null) {
  if (!iso) return ""
  const d = new Date(iso).getTime()
  const diff = Date.now() - d
  const m = Math.round(diff / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  const days = Math.round(h / 24)
  return `${days}d ago`
}

function accColor(acc: number) {
  if (acc >= 80) return "#3ddc97"
  if (acc >= 60) return "#ffc947"
  if (acc >= 40) return "#ff9f43"
  return "#ff6b6b"
}

export function RecentSessionsList({ sessions }: { sessions: SessionSummary[] }) {
  if (sessions.length === 0) {
    return (
      <Card className="glass border-dashed border-border/60 p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No completed sessions yet. Pick a mode above and run your first quiz.
        </p>
      </Card>
    )
  }

  return (
    <Card className="glass overflow-hidden border-border/40 p-0">
      <ul className="divide-y divide-border/40">
        {sessions.map((s) => (
          <li key={s.id}>
            <Link
              href={`/dashboard/quiz/${s.id}/review`}
              className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-secondary/40"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{s.title}</div>
                <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  {s.mode.replace("_", " ")} · {s.score}/{s.totalQuestions} ·{" "}
                  {fmtDuration(s.elapsedSeconds)} ·{" "}
                  {fmtRelative(s.completedAt)}
                </div>
              </div>
              <span
                className="font-mono text-base font-semibold tabular-nums"
                style={{ color: accColor(s.accuracy) }}
              >
                {Math.round(s.accuracy)}%
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
