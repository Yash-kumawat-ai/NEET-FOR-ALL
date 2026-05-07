import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"
import { Card } from "@/components/ui/card"
import { subjectAccent, type Chapter } from "@/lib/syllabus/queries"

export function ChapterCard({
  chapter,
  subjectSlug,
  subjectColor,
  topicCount,
  masteryPct,
}: {
  chapter: Chapter
  subjectSlug: string
  subjectColor: string
  topicCount: number
  masteryPct: number
}) {
  const accent = subjectAccent(subjectColor)

  return (
    <Link
      href={`/dashboard/syllabus/${subjectSlug}/${chapter.slug}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
    >
      <Card
        className="glass lift h-full p-5"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{
              background: accent.soft,
              border: `1px solid ${accent.border}`,
            }}
          >
            <BookOpen className="h-4 w-4" style={{ color: accent.text }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                style={{ borderColor: "var(--border)" }}
              >
                Class {chapter.class_level}
              </span>
              <span
                className="font-mono text-[11px]"
                style={{ color: accent.text }}
              >
                {chapter.neet_weightage.toFixed(1)}% wt
              </span>
            </div>
            <h3 className="mt-2 font-display text-base font-semibold leading-snug text-balance">
              {chapter.name}
            </h3>
            <div className="mt-1 text-xs text-muted-foreground">
              {topicCount > 0 ? `${topicCount} topics` : "Topics coming soon"}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Mastery</span>
            <span className="font-mono text-foreground">{masteryPct}%</span>
          </div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${Math.max(2, masteryPct)}%`,
                background: accent.text,
              }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-end text-xs text-muted-foreground transition-colors group-hover:text-foreground">
          Open chapter
          <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </Card>
    </Link>
  )
}
