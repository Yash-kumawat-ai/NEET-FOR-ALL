import { createClient } from "@/lib/supabase/server"
import {
  getSubjects,
  getChaptersForSubject,
  getProgressForTopics,
  getSyllabusTree,
  getSyllabusSearchIndex,
} from "@/lib/syllabus/queries"
import { getMasteryHeatmap } from "@/lib/intelligence/analytics-queries"
import { SubjectCard } from "@/components/syllabus/subject-card"
import { SyllabusBreadcrumbs } from "@/components/syllabus/breadcrumbs"
import { SyllabusSearch } from "@/components/syllabus/syllabus-search"
import { SyllabusExplorer } from "@/components/syllabus/syllabus-explorer"
import { MasteryHeatmap } from "@/components/analytics/mastery-heatmap"

export const metadata = {
  title: "Syllabus — NEET-LAB",
  description: "Browse the complete NEET 2026 syllabus across Physics, Chemistry, and Biology.",
}

export default async function SyllabusIndexPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const subjects = await getSubjects()
  const searchItems = await getSyllabusSearchIndex()
  const tree = await getSyllabusTree()
  const masteryCells = user ? await getMasteryHeatmap(user.id) : []

  // Compute per-subject stats: chapter count, topic count, total weightage, mastery
  const subjectStats = await Promise.all(
    subjects.map(async (subject) => {
      const chapters = await getChaptersForSubject(subject.id)
      const totalWeightage = chapters.reduce(
        (sum, c) => sum + Number(c.neet_weightage ?? 0),
        0,
      )
      // Get all topic ids for this subject
      const { data: topicRows } = await supabase
        .from("topics")
        .select("id, neet_weightage")
        .in(
          "chapter_id",
          chapters.map((c) => c.id).length ? chapters.map((c) => c.id) : ["00000000-0000-0000-0000-000000000000"],
        )
      const topicIds = (topicRows ?? []).map((t) => t.id)

      let masteryPct = 0
      if (user && topicIds.length > 0) {
        const progressMap = await getProgressForTopics(user.id, topicIds)
        const sumMastery = topicIds.reduce(
          (sum, id) => sum + (progressMap.get(id)?.mastery ?? 0),
          0,
        )
        masteryPct = Math.round(sumMastery / topicIds.length)
      }

      return {
        subject,
        chapterCount: chapters.length,
        topicCount: topicIds.length,
        totalWeightage,
        masteryPct,
      }
    }),
  )

  const grandWeightage = subjectStats.reduce((s, r) => s + r.totalWeightage, 0)
  const grandTopics = subjectStats.reduce((s, r) => s + r.topicCount, 0)
  const grandChapters = subjectStats.reduce((s, r) => s + r.chapterCount, 0)

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <SyllabusBreadcrumbs items={[{ label: "Syllabus" }]} />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              The NEET Universe
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Every official NEET chapter, mapped and weighted by NTA exam frequency.
              Pick a subject to dive into chapters, then drill into topics with
              progress tracking, PYQs, and AI-generated insights.
            </p>
          </div>

          {/* Stat strip */}
          <div className="glass grid grid-cols-3 gap-6 rounded-xl px-5 py-3">
            <Stat label="Subjects" value={subjects.length.toString()} />
            <Stat label="Chapters" value={grandChapters.toString()} />
            <Stat
              label="Total weight"
              value={`${Math.round(grandWeightage)}%`}
              hint={`${grandTopics} topics`}
            />
          </div>
        </div>

        <SyllabusSearch items={searchItems} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {subjectStats.map((row) => (
          <SubjectCard
            key={row.subject.id}
            subject={row.subject}
            chapterCount={row.chapterCount}
            topicCount={row.topicCount}
            totalWeightage={row.totalWeightage}
            masteryPct={row.masteryPct}
          />
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Syllabus explorer
          </h2>
          <span className="text-xs text-muted-foreground">
            Drill from subject to topic in one view
          </span>
        </div>
        <SyllabusExplorer data={tree} />
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Mastery heatmap
          </h2>
          <span className="text-xs text-muted-foreground">
            Chapter mastery across all subjects
          </span>
        </div>
        {masteryCells.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[rgba(255,255,255,0.02)] p-8 text-center text-sm text-muted-foreground">
            Start studying to unlock your mastery heatmap.
          </div>
        ) : (
          <MasteryHeatmap cells={masteryCells} />
        )}
      </section>
    </div>
  )
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <div>
      <div className="font-mono text-lg font-medium text-foreground">{value}</div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {hint && <div className="text-[10px] text-muted-foreground/70">{hint}</div>}
    </div>
  )
}
