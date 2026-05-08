import { Card } from "@/components/ui/card"
import { Award, Brain, Clock, Target } from "lucide-react"
import type { SessionSummary } from "@/lib/quiz/types"

function fmtDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}m ${String(s).padStart(2, "0")}s`
}

export function ReviewSummary({
  summary,
  calibration,
}: {
  summary: SessionSummary
  calibration: number
}) {
  const accColor =
    summary.accuracy >= 80
      ? "#3ddc97"
      : summary.accuracy >= 60
        ? "#ffc947"
        : summary.accuracy >= 40
          ? "#ff9f43"
          : "#ff6b6b"

  const calLabel =
    calibration >= 0.85
      ? "Well-calibrated"
      : calibration >= 0.65
        ? "Mostly calibrated"
        : calibration >= 0.4
          ? "Miscalibrated"
          : "Insufficient data"

  return (
    <Card className="glass relative overflow-hidden border-border/40 p-5 sm:p-6">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${accColor}99, transparent)`,
        }}
      />
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {summary.mode.replace("_", " ")} · completed
        </span>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {summary.title}
        </h1>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric
          label="Score"
          value={`${summary.score}/${summary.totalQuestions}`}
          icon={<Award className="h-4 w-4" />}
          accent={accColor}
        />
        <Metric
          label="Accuracy"
          value={`${Math.round(summary.accuracy)}%`}
          icon={<Target className="h-4 w-4" />}
          accent={accColor}
        />
        <Metric
          label="Time"
          value={fmtDuration(summary.elapsedSeconds)}
          icon={<Clock className="h-4 w-4" />}
          accent="#8ed6ff"
        />
        <Metric
          label="Calibration"
          value={calLabel}
          icon={<Brain className="h-4 w-4" />}
          accent="#a78bfa"
          subtle
        />
      </div>
    </Card>
  )
}

function Metric({
  label,
  value,
  icon,
  accent,
  subtle = false,
}: {
  label: string
  value: string
  icon: React.ReactNode
  accent: string
  subtle?: boolean
}) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3.5">
      <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        <span style={{ color: accent }}>{icon}</span>
        {label}
      </div>
      <div
        className={
          subtle
            ? "mt-1.5 text-base font-medium"
            : "mt-1.5 font-display text-2xl font-semibold tabular-nums"
        }
        style={subtle ? { color: accent } : undefined}
      >
        {value}
      </div>
    </div>
  )
}
