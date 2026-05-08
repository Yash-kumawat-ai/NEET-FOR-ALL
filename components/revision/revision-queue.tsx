"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import type { UrgencyTopic, UrgencyBand } from "@/lib/intelligence/types"
import { Search, ArrowRight, Brain } from "lucide-react"
import { cn } from "@/lib/utils"

const BAND_TONE: Record<
  UrgencyBand,
  { fg: string; bg: string; ring: string; label: string }
> = {
  critical: {
    fg: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    ring: "rgba(239,68,68,0.35)",
    label: "Critical",
  },
  soon: {
    fg: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    ring: "rgba(245,158,11,0.35)",
    label: "Soon",
  },
  scheduled: {
    fg: "#00e5ff",
    bg: "rgba(0,229,255,0.06)",
    ring: "rgba(0,229,255,0.3)",
    label: "Scheduled",
  },
  fresh: {
    fg: "#94a3b8",
    bg: "rgba(148,163,184,0.06)",
    ring: "rgba(148,163,184,0.25)",
    label: "Fresh",
  },
}

const FILTERS: Array<{ key: "all" | UrgencyBand; label: string }> = [
  { key: "all", label: "All" },
  { key: "critical", label: "Critical" },
  { key: "soon", label: "Soon" },
  { key: "scheduled", label: "Scheduled" },
  { key: "fresh", label: "Fresh" },
]

export function RevisionQueue({ queue }: { queue: UrgencyTopic[] }) {
  const [filter, setFilter] = useState<"all" | UrgencyBand>("all")
  const [q, setQ] = useState("")

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return queue.filter((row) => {
      if (filter !== "all" && row.band !== filter) return false
      if (!t) return true
      return (
        row.topicName.toLowerCase().includes(t) ||
        row.chapterName.toLowerCase().includes(t) ||
        row.subjectName.toLowerCase().includes(t)
      )
    })
  }, [queue, filter, q])

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => {
            const active = filter === f.key
            const count =
              f.key === "all"
                ? queue.length
                : queue.filter((q) => q.band === f.key).length
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-[#00e5ff]/40 bg-[#00e5ff]/10 text-[#00e5ff]"
                    : "border-border/60 text-muted-foreground hover:bg-secondary/40 hover:text-foreground",
                )}
              >
                {f.label}
                <span className="font-mono text-[10px] tabular-nums opacity-70">
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <label className="relative inline-flex w-full items-center sm:w-72">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search topics, chapters, subjects"
            className="h-9 w-full rounded-lg border border-border/60 bg-background/60 pl-9 pr-3 text-sm outline-none ring-0 transition-colors focus:border-[#00e5ff]/60 focus:bg-background"
            aria-label="Search revision queue"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center gap-2 rounded-xl py-12 text-center">
          <Brain className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium">Nothing matches your filters</p>
          <p className="text-xs text-muted-foreground">
            Try widening the filter or clearing the search.
          </p>
        </div>
      ) : (
        <ol className="flex flex-col gap-2">
          {filtered.map((row, i) => (
            <RevisionRow key={row.topicId} row={row} rank={i + 1} />
          ))}
        </ol>
      )}
    </section>
  )
}

function RevisionRow({ row, rank }: { row: UrgencyTopic; rank: number }) {
  const tone = BAND_TONE[row.band]
  const studyHref = `/dashboard/syllabus/${row.subjectSlug}/${row.chapterSlug}/${row.topicSlug}`
  const quizHref = `/dashboard/quiz/new?mode=topic&subject=${row.subjectSlug}&chapter=${row.chapterSlug}&topic=${row.topicSlug}`

  return (
    <li
      className="glass group flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-secondary/30 sm:px-4"
      style={{ borderColor: tone.ring }}
    >
      <div
        className="flex h-12 w-1 shrink-0 rounded-full"
        style={{ background: tone.fg }}
        aria-hidden="true"
      />

      <div className="flex w-12 shrink-0 flex-col items-center gap-0.5 sm:w-14">
        <span
          className="font-display text-2xl font-semibold tabular-nums leading-none"
          style={{ color: tone.fg }}
        >
          {row.urgencyScore}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          urgency
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider"
            style={{
              borderColor: row.subjectColor + "55",
              color: row.subjectColor,
              background: row.subjectColor + "10",
            }}
          >
            {row.subjectName.split(" ")[0]}
          </span>
          <span
            className="inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider"
            style={{
              borderColor: tone.ring,
              color: tone.fg,
              background: tone.bg,
            }}
          >
            {tone.label}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            #{rank}
          </span>
        </div>
        <p className="truncate text-sm font-medium text-foreground">{row.topicName}</p>
        <p className="truncate text-xs text-muted-foreground">
          {row.chapterName} · {row.reason}
        </p>
      </div>

      <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Retention
          </span>
          <span
            className="font-mono text-sm font-semibold tabular-nums"
            style={{ color: tone.fg }}
          >
            {row.daysSinceStudied == null ? "—" : `${row.retention}%`}
          </span>
        </div>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-secondary/60">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${row.daysSinceStudied == null ? 0 : row.retention}%`,
              background: tone.fg,
            }}
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Link
          href={studyHref}
          className="hidden h-8 items-center justify-center rounded-md border border-border/60 px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground sm:inline-flex"
          aria-label={`Study ${row.topicName}`}
        >
          Study
        </Link>
        <Link
          href={quizHref}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-[#00e5ff] px-3 text-xs font-medium text-[#03121a] transition-opacity hover:opacity-90"
          aria-label={`Practice ${row.topicName}`}
        >
          Practice
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}
