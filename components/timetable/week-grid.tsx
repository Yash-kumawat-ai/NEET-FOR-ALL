"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { SUBJECT_COLORS } from "@/lib/constants/subjects"
import type { WeekDay, StudyBlock } from "@/lib/timetable/types"
import { DayView } from "./day-view"

interface WeekGridProps {
  week: WeekDay[]
  nowBlockId?: string | null
  selectedDay?: number
  onSelectDay?: (dayIndex: number) => void
  onComplete?: (blockId: string) => void
  onSkip?: (blockId: string) => void
}

function ProgressRing({ pct, size = 28, stroke = 3 }: { pct: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const filled = (pct / 100) * circ
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#00e5ff"
        strokeWidth={stroke}
        strokeDasharray={`${filled} ${circ}`}
        strokeLinecap="round"
        className="transition-all duration-500"
      />
    </svg>
  )
}

export function WeekGrid({
  week,
  nowBlockId,
  selectedDay = -1,
  onSelectDay,
  onComplete,
  onSkip,
}: WeekGridProps) {
  const [expandedDay, setExpandedDay] = useState<number>(selectedDay >= 0 ? selectedDay : new Date().getDay())

  const handleSelect = (idx: number) => {
    setExpandedDay(idx)
    onSelectDay?.(idx)
  }

  const today = new Date().getDay()

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-7 gap-2">
        {week.map((day, idx) => {
          const pct = day.totalMinutes > 0 ? Math.round((day.completedMinutes / day.totalMinutes) * 100) : 0
          const isToday = idx === today
          const isExpanded = expandedDay === idx

          return (
            <button
              key={day.date}
              onClick={() => handleSelect(idx)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-3 transition-all",
                isExpanded
                  ? "border-[#00e5ff]/40 bg-[#00e5ff]/5 ring-1 ring-[#00e5ff]/20"
                  : "border-border/50 bg-card/40 hover:border-border/80",
                isToday && !isExpanded && "border-[#00e5ff]/20",
              )}
            >
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-wider",
                  isExpanded ? "text-[#00e5ff]" : "text-muted-foreground",
                )}
              >
                {day.dayName}
              </span>

              <div className="relative">
                <ProgressRing pct={pct} />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold text-foreground">
                  {day.blocks.length > 0 ? day.completedCount : "-"}
                </span>
              </div>

              <div className="flex flex-col items-center gap-0.5">
                <span className="font-mono text-[10px] text-foreground">{pct}%</span>
                {day.blocks.length > 0 && (
                  <span className="font-mono text-[9px] text-muted-foreground">
                    {day.blocks.length} blocks
                  </span>
                )}
              </div>

              {isToday && (
                <div className="h-1 w-4 rounded-full bg-[#00e5ff]" />
              )}
            </button>
          )
        })}
      </div>

      {expandedDay >= 0 && (
        <div className="rounded-xl border border-border/50 bg-card/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">
              {week[expandedDay]?.dayName} schedule
            </h3>
            <span className="font-mono text-xs text-muted-foreground">
              {week[expandedDay]?.date}
            </span>
          </div>
          <DayView
            blocks={week[expandedDay]?.blocks ?? []}
            nowBlockId={nowBlockId}
            showActions
            onComplete={onComplete}
            onSkip={onSkip}
          />
        </div>
      )}
    </div>
  )
}
