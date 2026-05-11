"use client"

import { CheckCircle2, Clock, Circle } from "lucide-react"
import { cn } from "@/lib/utils"
import { SUBJECT_COLORS } from "@/lib/constants/subjects"
import type { StudyBlock } from "@/lib/timetable/types"

interface DayViewProps {
  blocks: StudyBlock[]
  nowBlockId?: string | null
  showActions?: boolean
  onComplete?: (blockId: string) => void
  onSkip?: (blockId: string) => void
  compact?: boolean
}

const BLOCK_TYPE_LABELS: Record<StudyBlock["blockType"], string> = {
  focus: "Focus",
  break: "Break",
  revision: "Revision",
  new_topic: "New Topic",
  mock_test: "Mock Test",
}

export function DayView({
  blocks,
  nowBlockId,
  showActions = false,
  onComplete,
  onSkip,
  compact = false,
}: DayViewProps) {
  if (blocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-border/40 bg-card/40">
          <Clock className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">No blocks scheduled</p>
        <p className="mt-1 text-xs text-muted-foreground/60">
          Generate a timetable to see your study plan
        </p>
      </div>
    )
  }

  const sorted = [...blocks].sort((a, b) => a.startTime.localeCompare(b.startTime))

  return (
    <div className={cn("flex flex-col gap-2", compact ? "p-3" : "p-4")}>
      {sorted.map((block) => {
        const subject = (block.subjectSlug.charAt(0).toUpperCase() + block.subjectSlug.slice(1)) as "Physics" | "Chemistry" | "Biology"
        const color = SUBJECT_COLORS[subject] ?? { hex: "#888", soft: "rgba(136,136,136,0.12)" }
        const isNow = nowBlockId === block.id
        const isBreak = block.blockType === "break"
        const sc = isBreak ? "rgba(136,136,136,0.12)" : color.soft
        const hc = isBreak ? "#888" : color.hex

        return (
          <div
            key={block.id}
            className={cn(
              "group relative flex items-start gap-3 rounded-xl border p-3 transition-all",
              block.completed
                ? "border-border/30 bg-card/30 opacity-70"
                : isNow
                ? "border-[#00e5ff]/40 bg-[#00e5ff]/5 ring-1 ring-[#00e5ff]/30"
                : "border-border/50 bg-card/40 hover:border-border/80",
              isBreak && "opacity-80",
            )}
          >
            {block.completed && (
              <div className="absolute right-3 top-3">
                <CheckCircle2 className="h-4 w-4 text-[#00ff88]" />
              </div>
            )}

            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold uppercase"
              style={{
                background: sc,
                color: hc,
                border: `1px solid ${hc}33`,
              }}
            >
              {block.subjectSlug.slice(0, 3)}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                    block.completed ? "text-muted-foreground line-through" : "text-foreground",
                  )}
                  style={{ color: hc }}
                >
                  {block.subjectSlug}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {BLOCK_TYPE_LABELS[block.blockType]}
                </span>
              </div>

              <p className={cn("text-sm font-medium", block.completed && "text-muted-foreground line-through")}>
                {block.name}
              </p>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {block.startTime} – {block.endTime}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {block.estimatedMinutes}m
                </span>
                {block.difficulty != null && (
                  <span className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((d) => (
                      <span
                        key={d}
                        className={cn("h-1.5 w-1.5 rounded-full", d <= block.difficulty! ? "" : "bg-border/40")}
                        style={d <= block.difficulty! ? { background: hc } : {}}
                      />
                    ))}
                  </span>
                )}
              </div>
            </div>

            {showActions && !block.completed && (
              <div className="flex shrink-0 flex-col gap-1.5">
                <button
                  onClick={() => onComplete?.(block.id)}
                  className="inline-flex h-7 items-center justify-center rounded-md bg-[#00ff88]/20 px-2 text-[11px] font-medium text-[#00ff88] transition-colors hover:bg-[#00ff88]/30"
                >
                  Done
                </button>
                <button
                  onClick={() => onSkip?.(block.id)}
                  className="inline-flex h-7 items-center justify-center rounded-md border border-border/40 px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-secondary/60"
                >
                  Skip
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
