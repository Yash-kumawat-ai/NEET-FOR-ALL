import Link from "next/link"
import { ChevronRight, Clock } from "lucide-react"
import type { Topic, TopicProgressRow } from "@/lib/syllabus/queries"
import { statusBadge, subjectAccent } from "@/lib/syllabus/ui"

const STUDY_LABEL: Record<string, string> = {
  theory: "Theory",
  numericals: "Numericals",
  mixed: "Mixed",
  practical: "Practical",
}

export function TopicRow({
  topic,
  href,
  progress,
  subjectColor,
}: {
  topic: Topic
  href: string
  progress?: TopicProgressRow
  subjectColor: string
}) {
  const status = statusBadge(progress?.status)
  const accent = subjectAccent(subjectColor)

  return (
    <Link
      href={href}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
    >
      <div
        className="glass lift flex items-center gap-4 rounded-xl p-4"
        style={{ borderColor: "var(--border)" }}
      >
        {/* difficulty pips */}
        <div
          className="hidden flex-col gap-0.5 sm:flex"
          aria-label={`Difficulty ${topic.difficulty} of 5`}
        >
          {[5, 4, 3, 2, 1].map((lvl) => (
            <span
              key={lvl}
              className="block h-1 w-3 rounded-full"
              style={{
                background: lvl <= topic.difficulty ? accent.text : "var(--muted)",
                opacity: lvl <= topic.difficulty ? 0.85 : 0.4,
              }}
            />
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="truncate font-display text-base font-medium">
              {topic.name}
            </h4>
            <span
              className="hidden shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider sm:inline-flex"
              style={{ borderColor: "var(--border)", color: status.color }}
            >
              <span
                className="mr-1 h-1.5 w-1.5 rounded-full"
                style={{ background: status.color }}
              />
              {status.label}
            </span>
          </div>
          {topic.summary && (
            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
              {topic.summary}
            </p>
          )}
          <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="font-mono" style={{ color: accent.text }}>
              {topic.neet_weightage.toFixed(1)}% wt
            </span>
            {topic.study_type && (
              <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-mono uppercase tracking-wider">
                {STUDY_LABEL[topic.study_type] ?? topic.study_type}
              </span>
            )}
            {typeof topic.pyq_frequency === "number" && (
              <span className="font-mono">{topic.pyq_frequency} PYQs</span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {topic.estimated_minutes ?? 30}m
            </span>
            {progress?.mastery ? (
              <span className="font-mono">
                Mastery {progress.mastery}%
              </span>
            ) : null}
          </div>
        </div>

        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
      </div>
    </Link>
  )
}
