import Link from "next/link"
import { Atom, FlaskConical, Dna, ArrowUpRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import type { Subject } from "@/lib/syllabus/queries"
import { subjectAccent } from "@/lib/syllabus/ui"

const iconMap: Record<
  string,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  atom: Atom,
  flask: FlaskConical,
  dna: Dna,
}

export function SubjectCard({
  subject,
  chapterCount,
  topicCount,
  totalWeightage,
  masteryPct,
}: {
  subject: Subject
  chapterCount: number
  topicCount: number
  totalWeightage: number
  masteryPct: number
}) {
  const accent = subjectAccent(subject.color)
  const Icon = iconMap[subject.icon ?? "atom"] ?? Atom

  return (
    <Link
      href={`/dashboard/syllabus/${subject.slug}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
    >
      <Card
        className="glass lift relative overflow-hidden p-6 h-full"
        style={{ borderColor: accent.border }}
      >
        {/* corner glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-50 blur-3xl"
          style={{ background: accent.bg }}
        />

        <div className="relative flex items-start justify-between">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl"
            style={{
              background: accent.bg,
              border: `1px solid ${accent.border}`,
            }}
          >
            <Icon className="h-6 w-6" style={{ color: accent.text }} />
          </div>
          <ArrowUpRight
            className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </div>

        <h3
          className="relative mt-5 font-display text-2xl font-semibold tracking-tight"
          style={{ color: "var(--foreground)" }}
        >
          {subject.name}
        </h3>

        <div className="relative mt-4 grid grid-cols-3 gap-3 text-xs text-muted-foreground">
          <div>
            <div
              className="font-mono text-base font-medium text-foreground"
              style={{ color: accent.text }}
            >
              {chapterCount}
            </div>
            <div>Chapters</div>
          </div>
          <div>
            <div
              className="font-mono text-base font-medium"
              style={{ color: accent.text }}
            >
              {topicCount}
            </div>
            <div>Topics</div>
          </div>
          <div>
            <div
              className="font-mono text-base font-medium"
              style={{ color: accent.text }}
            >
              {totalWeightage.toFixed(0)}%
            </div>
            <div>NEET wt.</div>
          </div>
        </div>

        <div className="relative mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Your mastery</span>
            <span className="font-mono text-foreground">{masteryPct}%</span>
          </div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${Math.max(2, masteryPct)}%`,
                background: accent.text,
                boxShadow: `0 0 12px ${accent.text}66`,
              }}
            />
          </div>
        </div>
      </Card>
    </Link>
  )
}
