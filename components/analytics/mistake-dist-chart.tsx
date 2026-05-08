"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { MistakeBar } from "@/lib/intelligence/analytics-queries"

export function MistakeDistChart({ data }: { data: MistakeBar[] }) {
  const total = data.reduce((s, d) => s + d.count, 0)
  if (total === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-border/50 px-6 text-center text-xs text-muted-foreground">
        Tag mistake types after quizzes (review screen) to populate this chart.
      </div>
    )
  }
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 12, bottom: 0, left: -24 }}
        >
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }}
            stroke="rgba(255,255,255,0.1)"
            tickLine={false}
            interval={0}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }}
            stroke="rgba(255,255,255,0.1)"
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(239,68,68,0.05)" }}
            contentStyle={{
              background: "rgba(15,23,30,0.95)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(v: number) => [`${v}`, "Count"]}
          />
          <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
