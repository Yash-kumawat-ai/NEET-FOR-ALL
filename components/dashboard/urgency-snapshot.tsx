import Link from "next/link"
import { ArrowRight, RotateCcw } from "lucide-react"
import type { UrgencyTopic } from "@/lib/intelligence/types"

export function UrgencySnapshot({ queue }: { queue: UrgencyTopic[] }) {
  const critical = queue.filter((q) => q.band === "critical")
  const soon = queue.filter((q) => q.band === "soon")

  // Show 5 highest-priority items overall (critical first, then soon)
  const items = [...critical, ...soon].slice(0, 5)

  return (
    <section className="glass flex flex-col gap-4 rounded-xl p-5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Revision Urgency
          </span>
          <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
            What needs you most
          </h2>
          <p className="text-xs text-muted-foreground">
            <span className="text-[#ef4444]">{critical.length}</span> critical ·{" "}
            <span className="text-[#f59e0b]">{soon.length}</span> due soon
          </p>
        </div>
        <Link
          href="/dashboard/revision"
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#00e5ff]/40 px-3 text-xs font-medium text-[#00e5ff] transition-colors hover:bg-[#00e5ff]/10"
        >
          Open queue
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>

      {items.length === 0 ? (
        <p className="rounded-lg border border-border/40 bg-card/40 px-4 py-6 text-center text-sm text-muted-foreground">
          Nothing urgent — your forgetting curve is well managed.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((row) => {
            const fg = row.band === "critical" ? "#ef4444" : "#f59e0b"
            const studyHref = `/dashboard/quiz/new?mode=topic&subject=${row.subjectSlug}&chapter=${row.chapterSlug}&topic=${row.topicSlug}`
            return (
              <li
                key={row.topicId}
                className="flex items-center gap-3 rounded-lg border border-border/40 bg-card/40 p-3"
                style={{ borderColor: fg + "33" }}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-semibold uppercase"
                  style={{
                    background: row.subjectColor + "15",
                    color: row.subjectColor,
                    border: `1px solid ${row.subjectColor}33`,
                  }}
                  aria-hidden="true"
                >
                  {row.subjectName.split(" ")[0].slice(0, 3)}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">
                    {row.topicName}
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    {row.reason}
                  </span>
                </div>
                <div className="hidden items-center gap-2 sm:flex">
                  <span
                    className="font-mono text-xs tabular-nums"
                    style={{ color: fg }}
                  >
                    {row.daysSinceStudied == null ? "—" : `${row.retention}%`}
                  </span>
                </div>
                <Link
                  href={studyHref}
                  className="inline-flex h-8 items-center gap-1 rounded-md px-3 text-xs font-medium transition-colors"
                  style={{
                    background: fg + "15",
                    color: fg,
                    border: `1px solid ${fg}40`,
                  }}
                  aria-label={`Practice ${row.topicName}`}
                >
                  Practice
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
