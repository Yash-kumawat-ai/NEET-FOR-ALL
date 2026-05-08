"use client"

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { AccuracyPoint } from "@/lib/intelligence/analytics-queries"

export function AccuracyTrendChart({ data }: { data: AccuracyPoint[] }) {
  if (data.length === 0) {
    return (
      <Empty label="Complete a quiz to start tracking your accuracy trend." />
    )
  }
  if (data.length < 3) {
    return (
      <Empty label={`Take ${3 - data.length} more quizzes to see a meaningful trend.`} />
    )
  }
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="accFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e5ff" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#00e5ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="date"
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
            cursor={{ stroke: "rgba(0,229,255,0.2)" }}
            contentStyle={{
              background: "rgba(15,23,30,0.95)",
              border: "1px solid rgba(0,229,255,0.3)",
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(v: number) => [`${v}%`, "Accuracy"]}
          />
          <Area
            type="monotone"
            dataKey="accuracy"
            stroke="#00e5ff"
            strokeWidth={2}
            fill="url(#accFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function Empty({ label }: { label: string }) {
  return (
    <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-border/50 px-6 text-center text-xs text-muted-foreground">
      {label}
    </div>
  )
}
