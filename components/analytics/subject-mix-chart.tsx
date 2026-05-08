"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import type { SubjectSlice } from "@/lib/intelligence/analytics-queries"

export function SubjectMixChart({ data }: { data: SubjectSlice[] }) {
  const total = data.reduce((s, d) => s + d.attempts, 0)
  if (total === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-border/50 px-6 text-center text-xs text-muted-foreground">
        No attempts yet. Start a quiz to see your subject mix.
      </div>
    )
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="relative h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="attempts"
              nameKey="name"
              innerRadius={45}
              outerRadius={75}
              stroke="rgba(0,0,0,0)"
              paddingAngle={2}
            >
              {data.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "rgba(15,23,30,0.95)",
                border: "1px solid rgba(0,229,255,0.3)",
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(v: number, _n: string, p) => [
                `${v} attempts (${Math.round(((v as number) / total) * 100)}%)`,
                (p as { payload: { name: string } }).payload.name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-semibold tabular-nums leading-none">
            {total}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            attempts
          </span>
        </div>
      </div>
      <ul className="flex flex-col justify-center gap-2">
        {data.map((s) => {
          const pct = Math.round((s.attempts / total) * 100)
          return (
            <li key={s.name} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: s.color }}
                    aria-hidden="true"
                  />
                  <span className="font-medium">{s.name}</span>
                </div>
                <span className="font-mono tabular-nums text-muted-foreground">
                  {pct}% · {s.accuracy}%
                </span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-secondary/60">
                <div
                  className="h-full"
                  style={{ width: `${pct}%`, background: s.color }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
