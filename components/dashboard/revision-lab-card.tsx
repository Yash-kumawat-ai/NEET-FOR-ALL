import Link from "next/link"
import { ArrowRight, RotateCcw } from "lucide-react"
import { revisionDue, SUBJECT_COLORS } from "@/lib/mock/dashboard"

function MasteryBars({ level }: { level: number }) {
  return (
    <div
      className="flex items-end gap-0.5"
      aria-label={`Mastery level ${level} of 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={
            i <= level
              ? "block h-3 w-1 rounded-sm bg-[#00e5ff]"
              : "block h-3 w-1 rounded-sm bg-secondary"
          }
          aria-hidden="true"
        />
      ))}
    </div>
  )
}

export function RevisionLabCard() {
  const overdue = revisionDue.filter((t) => t.daysOverdue > 0).length
  const dueToday = revisionDue.filter((t) => t.daysOverdue === 0).length

  return (
    <section className="glass flex flex-col gap-4 rounded-xl p-5 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            <RotateCcw className="h-3 w-3" />
            Revision Lab
          </span>
          <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
            Spaced repetition queue
          </h2>
          <p className="text-xs text-muted-foreground">
            <span className="text-foreground">{dueToday}</span> due today ·{" "}
            <span className="text-[#ff4d6d]">{overdue}</span> overdue
          </p>
        </div>
        <Link
          href="/dashboard/revision-lab"
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#00e5ff]/40 px-3 text-xs font-medium text-[#00e5ff] transition-colors hover:bg-[#00e5ff]/10"
        >
          Start session
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <ul className="flex flex-col gap-2">
        {revisionDue.map((rev) => {
          const subj = SUBJECT_COLORS[rev.subject]
          return (
            <li
              key={rev.id}
              className="flex items-center gap-3 rounded-lg border border-border/40 bg-card/40 p-3"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-semibold uppercase"
                style={{
                  background: subj.soft,
                  color: subj.hex,
                  border: `1px solid ${subj.hex}33`,
                }}
                aria-hidden="true"
              >
                {rev.subject.slice(0, 3)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-foreground">
                  {rev.topic}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {rev.daysOverdue > 0
                    ? `${rev.daysOverdue} days overdue`
                    : "Due today"}
                </span>
              </div>
              <MasteryBars level={rev.mastery} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
