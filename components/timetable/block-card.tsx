"use client"

import { PlayCircle, CheckCircle2, SkipForward, Clock } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { SUBJECT_COLORS } from "@/lib/constants/subjects"
import type { StudyBlock } from "@/lib/timetable/types"

interface BlockCardProps {
  block: StudyBlock
  variant?: "default" | "compact" | "highlight"
  onComplete?: (blockId: string) => void
  onSkip?: (blockId: string) => void
}

const BLOCK_TYPE_LABELS: Record<StudyBlock["blockType"], string> = {
  focus: "Focus",
  break: "Break",
  revision: "Revision",
  new_topic: "New Topic",
  mock_test: "Mock Test",
}

export function BlockCard({
  block,
  variant = "default",
  onComplete,
  onSkip,
}: BlockCardProps) {
  const subject = (block.subjectSlug.charAt(0).toUpperCase() + block.subjectSlug.slice(1)) as "Physics" | "Chemistry" | "Biology"
  const color = SUBJECT_COLORS[subject] ?? { hex: "#888", soft: "rgba(136,136,136,0.12)" }
  const isBreak = block.blockType === "break"
  const href = `/dashboard/syllabus/${block.subjectSlug}/${block.chapterSlug ?? ""}/${block.topicSlug ?? ""}`

  if (isBreak) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border/30 bg-card/30 p-4 opacity-70">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary/40">
          <Clock className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-muted-foreground">Short Break</span>
          <span className="font-mono text-xs text-muted-foreground">
            {block.startTime} – {block.endTime} · {block.estimatedMinutes}m
          </span>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "group relative flex flex-col gap-4 rounded-xl border p-4 transition-all",
        block.completed
          ? "border-border/30 bg-card/30 opacity-70"
          : "border-border/50 bg-card/40 hover:border-border/80",
        variant === "highlight" && !block.completed && "border-[#00e5ff]/40 bg-[#00e5ff]/5 ring-1 ring-[#00e5ff]/20",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold uppercase"
          style={{
            background: color.soft,
            color: color.hex,
            border: `1px solid ${color.hex}33`,
          }}
        >
          {block.subjectSlug.slice(0, 3)}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
              style={{ color: color.hex, background: color.soft }}
            >
              {subject}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {BLOCK_TYPE_LABELS[block.blockType]}
            </span>
            {block.difficulty != null && (
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((d) => (
                  <span
                    key={d}
                    className={cn("h-1.5 w-1.5 rounded-full", d <= block.difficulty! ? "" : "bg-border/40")}
                    style={d <= block.difficulty! ? { background: color.hex } : {}}
                  />
                ))}
              </span>
            )}
          </div>

          <p className={cn("text-sm font-medium leading-snug", block.completed && "text-muted-foreground line-through")}>
            {block.name}
          </p>

          {!block.completed && (block as any).priorityReason && (
            <p className="text-xs text-muted-foreground">{(block as any).priorityReason}</p>
          )}

          {!block.completed && (block as any).expectedImpact && (
            <p className="text-xs text-[#00e5ff]">{(block as any).expectedImpact}</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-muted-foreground">
              {block.startTime} – {block.endTime}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {block.estimatedMinutes}m
            </span>
            {(block as any).revisionType && (
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider bg-secondary/40 text-muted-foreground">
                {((block as any).revisionType as string).replace(/_/g, " ")}
              </span>
            )}
          </div>
        </div>

        {block.completed && (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#00ff88]" />
        )}
      </div>

      {!block.completed && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={href}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#00e5ff] px-3 text-xs font-medium text-[#03121a] transition-colors hover:bg-[#00e5ff]/90"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            Start now
          </Link>
          <button
            onClick={() => onComplete?.(block.id)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#00ff88]/30 bg-[#00ff88]/10 px-3 text-xs font-medium text-[#00ff88] transition-colors hover:bg-[#00ff88]/20"
          >
            Mark complete
          </button>
          <button
            onClick={() => onSkip?.(block.id)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border/40 px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/60"
          >
            <SkipForward className="h-3 w-3" />
            Skip
          </button>
        </div>
      )}
    </div>
  )
}
