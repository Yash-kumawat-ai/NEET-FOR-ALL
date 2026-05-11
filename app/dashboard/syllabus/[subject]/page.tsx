import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getSubjectBySlug,
  getChaptersForSubject,
  getChapterTopicCounts,
  getProgressForTopics,
} from "@/lib/syllabus/queries"
import { subjectAccent } from "@/lib/syllabus/ui"
import { ChapterCard } from "@/components/syllabus/chapter-card"
import { SyllabusBreadcrumbs } from "@/components/syllabus/breadcrumbs"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>
}) {
  const { subject: slug } = await params
  const subject = await getSubjectBySlug(slug)
  if (!subject) return { title: "Subject not found — NEET-LAB" }
  return {
    title: `${subject.name} — NEET-LAB`,
    description: `Explore the full ${subject.name} syllabus for NEET 2026.`,
  }
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>
}) {
  const { subject: subjectSlug } = await params

  const subject = await getSubjectBySlug(subjectSlug)
  if (!subject) notFound()

  const accent = subjectAccent(subject.color)

  const chapters = await getChaptersForSubject(subject.id)
  const chapterIds = chapters.map((c) => c.id)
  const topicCountByChapter = await getChapterTopicCounts(chapterIds)

  // Pull progress for all topics under this subject in one shot
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: topicRows } = await supabase
    .from("topics")
    .select("id, chapter_id")
    .in("chapter_id", chapterIds.length ? chapterIds : ["00000000-0000-0000-0000-000000000000"])

  const topicIds = (topicRows ?? []).map((t) => t.id)
  const topicChapterMap = new Map<string, string>()
  for (const t of topicRows ?? []) topicChapterMap.set(t.id, t.chapter_id)

  const progressMap = user
    ? await getProgressForTopics(user.id, topicIds)
    : new Map()

  // mastery % per chapter
  const masteryByChapter = new Map<string, number>()
  for (const c of chapters) {
    const ids = topicIds.filter((id) => topicChapterMap.get(id) === c.id)
    if (ids.length === 0) {
      masteryByChapter.set(c.id, 0)
      continue
    }
    const sum = ids.reduce((s, id) => s + (progressMap.get(id)?.mastery ?? 0), 0)
    masteryByChapter.set(c.id, Math.round(sum / ids.length))
  }

  const class11 = chapters.filter((c) => c.class_level === 11)
  const class12 = chapters.filter((c) => c.class_level === 12)

  const totalWeightage = chapters.reduce(
    (s, c) => s + Number(c.neet_weightage ?? 0),
    0,
  )
  const overallMastery =
    topicIds.length > 0
      ? Math.round(
          topicIds.reduce(
            (s, id) => s + (progressMap.get(id)?.mastery ?? 0),
            0,
          ) / topicIds.length,
        )
      : 0

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <SyllabusBreadcrumbs
          items={[
            { label: "Syllabus", href: "/dashboard/syllabus" },
            { label: subject.name },
          ]}
        />

        <div
          className="glass relative overflow-hidden rounded-2xl p-6"
          style={{ borderColor: accent.border }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl"
            style={{ background: accent.bg }}
          />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div
                className="font-mono text-[11px] uppercase tracking-wider"
                style={{ color: accent.text }}
              >
                Subject
              </div>
              <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {subject.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {chapters.length} chapters · {topicIds.length} topics ·{" "}
                {Math.round(totalWeightage)}% of NEET paper
              </p>
            </div>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <div className="text-xs text-muted-foreground">Overall mastery</div>
              <div className="font-mono text-3xl font-semibold tabular-nums" style={{ color: accent.text }}>
                {overallMastery}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {class11.length > 0 && (
        <ChapterSection
          title="Class 11"
          subtitle="Foundations"
          chapters={class11}
          subjectSlug={subject.slug}
          subjectColor={subject.color}
          topicCountByChapter={topicCountByChapter}
          masteryByChapter={masteryByChapter}
        />
      )}

      {class12.length > 0 && (
        <ChapterSection
          title="Class 12"
          subtitle="High-yield NEET focus"
          chapters={class12}
          subjectSlug={subject.slug}
          subjectColor={subject.color}
          topicCountByChapter={topicCountByChapter}
          masteryByChapter={masteryByChapter}
        />
      )}
    </div>
  )
}

function ChapterSection({
  title,
  subtitle,
  chapters,
  subjectSlug,
  subjectColor,
  topicCountByChapter,
  masteryByChapter,
}: {
  title: string
  subtitle: string
  chapters: Awaited<ReturnType<typeof getChaptersForSubject>>
  subjectSlug: string
  subjectColor: string
  topicCountByChapter: Map<string, number>
  masteryByChapter: Map<string, number>
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold tracking-tight">
          {title}
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            {subtitle}
          </span>
        </h2>
        <span className="font-mono text-xs text-muted-foreground">
          {chapters.length} chapters
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {chapters.map((c) => (
          <ChapterCard
            key={c.id}
            chapter={c}
            subjectSlug={subjectSlug}
            subjectColor={subjectColor}
            topicCount={topicCountByChapter.get(c.id) ?? 0}
            masteryPct={masteryByChapter.get(c.id) ?? 0}
          />
        ))}
      </div>
    </section>
  )
}
