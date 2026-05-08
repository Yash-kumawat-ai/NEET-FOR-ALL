import Link from "next/link"
import type { ChapterCell } from "@/lib/intelligence/analytics-queries"

function masteryTone(m: number, base: string): { fg: string; bg: string } {
  // m=0..100 → opacity 0.05..0.85 against the subject color
  const a = 0.05 + (m / 100) * 0.8
  return {
    fg: m >= 50 ? "#03121a" : base,
    bg: `${base}${Math.round(a * 255)
      .toString(16)
      .padStart(2, "0")}`,
  }
}

export function MasteryHeatmap({ cells }: { cells: ChapterCell[] }) {
  if (cells.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border/50 px-6 text-center text-xs text-muted-foreground">
        No chapters yet.
      </div>
    )
  }

  const bySubject = new Map<string, { color: string; chapters: ChapterCell[] }>()
  for (const c of cells) {
    const cur = bySubject.get(c.subjectName) ?? { color: c.subjectColor, chapters: [] }
    cur.chapters.push(c)
    bySubject.set(c.subjectName, cur)
  }

  return (
    <div className="flex flex-col gap-5">
      {[...bySubject.entries()].map(([subjectName, group]) => (
        <div key={subjectName} className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: group.color }}
              aria-hidden="true"
            />
            <h3 className="text-sm font-medium">{subjectName}</h3>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {group.chapters.length} chapters
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
            {group.chapters.map((c) => {
              const tone = masteryTone(c.mastery, group.color)
              return (
                <Link
                  key={`${c.subjectSlug}/${c.chapterSlug}`}
                  href={`/dashboard/syllabus/${c.subjectSlug}/${c.chapterSlug}`}
                  title={`${c.chapterName} · ${c.studiedCount}/${c.topicCount} topics studied · ${c.mastery}% mastery`}
                  className="group flex flex-col gap-1 rounded-md border border-border/40 px-2 py-2 transition-colors hover:border-[#00e5ff]/40"
                  style={{ background: tone.bg }}
                >
                  <span
                    className="line-clamp-2 text-[11px] font-medium leading-tight"
                    style={{ color: tone.fg }}
                  >
                    {c.chapterName}
                  </span>
                  <span
                    className="font-mono text-[10px] tabular-nums"
                    style={{ color: tone.fg, opacity: 0.85 }}
                  >
                    {c.mastery}%
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
