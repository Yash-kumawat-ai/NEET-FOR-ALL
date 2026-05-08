"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { CalibrationReport } from "@/lib/intelligence/types"

const TARGET = { low: 25, medium: 60, high: 90 } as const
const LABEL: Record<"low" | "medium" | "high", string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
}

export function CalibrationChart({ report }: { report: CalibrationReport }) {
  if (report.insufficient_data) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-border/50 px-6 text-center text-xs text-muted-foreground">
        Capture confidence on {report.attemptsNeeded} more questions to unlock
        calibration analysis.
      </div>
    )
  }

  const data = report.cells.map((c) => ({
    label: LABEL[c.level],
    actual: c.accuracy ?? 0,
    target: TARGET[c.level],
    attempts: c.attempts,
  }))

  return (
    <div className="flex flex-col gap-3">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }}
              stroke="rgba(255,255,255,0.1)"
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }}
              stroke="rgba(255,255,255,0.1)"
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              cursor={{ fill: "rgba(0,229,255,0.05)" }}
              contentStyle={{
                background: "rgba(15,23,30,0.95)",
                border: "1px solid rgba(0,229,255,0.3)",
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(v: number, n: string) => [
                `${v}%`,
                n === "target" ? "Target" : "Your accuracy",
              ]}
            />
            <Legend
              iconSize={8}
              wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}
            />
            <Bar dataKey="target" name="Target" fill="rgba(255,255,255,0.12)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="actual" name="You" radius={[4, 4, 0, 0]}>
              {data.map((d) => {
                const drift = d.actual - d.target
                const color =
                  Math.abs(drift) <= 10 ? "#22c55e" : drift < 0 ? "#ef4444" : "#f59e0b"
                return <Cell key={d.label} fill={color} />
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-xs text-muted-foreground">
        {report.summary}
      </p>
    </div>
  )
}
