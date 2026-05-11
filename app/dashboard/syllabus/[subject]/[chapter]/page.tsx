import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import {
  getSubjectBySlug,
  getChapterBySlug,
  getTopicsForChapter,
  getProgressForTopics,
} from "@/lib/syllabus/queries"
import { subjectAccent } from "@/lib/syllabus/ui"
import { TopicRow } from "@/components/syllabus/topic-row"
import { SyllabusBreadcrumbs } from "@/components/syllabus/breadcrumbs"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; chapter: string }>
}) {
  const { subject: subjectSlug, chapter: chapterSlug } = await params
  const subject = await getSubjectBySlug(subjectSlug)
  if (!subject) return { title: "Not found — NEET-LAB" }
  const chapter = await getChapterBySlug(subject.id, chapterSlug)
  if (!chapter) return { title: "Not found — NEET-LAB" }
  return {
    title: `${chapter.name} — ${subject.name} — NEET-LAB`,
    description: `Master ${chapter.name} for NEET 2026. ${chapter.neet_weightage}% NEET weightage.`,
  }
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ subject: string; chapter: string }>
}) {
  const { subject: subjectSlug, chapter: chapterSlug } = await params

  const subject = await getSubjectBySlug(subjectSlug)
  if (!subject) notFound()

  const chapter = await getChapterBySlug(subject.id, chapterSlug)
  if (!chapter) notFound()

  const accent = subjectAccent(subject.color)

  const topics = await getTopicsForChapter(chapter.id)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const progressMap = user
    ? await getProgressForTopics(
        user.id,
        topics.map((t) => t.id),
      )
    : new Map()

  const masteryPct =
    topics.length > 0
      ? Math.round(
          topics.reduce((s, t) => s + (progressMap.get(t.id)?.mastery ?? 0), 0) /
            topics.length,
        )
      : 0

  const masteredCount = topics.filter(
    (t) => progressMap.get(t.id)?.status === "mastered",
  ).length

  const avgWeightage =
    topics.length > 0
      ? topics.reduce((s, t) => s + Number(t.topic_weightage ?? 0), 0) /
        topics.length
      : 0
  const avgPyq =
    topics.length > 0
      ? Math.round(
          topics.reduce((s, t) => s + Number(t.pyq_frequency ?? 0), 0) /
            topics.length,
        )
      : 0

  const studyTypeCounts = new Map<string, number>()
  for (const t of topics) {
    if (!t.study_type) continue
    studyTypeCounts.set(t.study_type, (studyTypeCounts.get(t.study_type) ?? 0) + 1)
  }
  const dominantStudyType = [...studyTypeCounts.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0]
  const studyLabel = dominantStudyType
    ? studyTypeLabel(dominantStudyType)
    : "Mixed"
  const importance = chapter.importance_band
    ? importanceBadge(chapter.importance_band)
    : null

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <SyllabusBreadcrumbs
          items={[
            { label: "Syllabus", href: "/dashboard/syllabus" },
            { label: subject.name, href: `/dashboard/syllabus/${subject.slug}` },
            { label: chapter.name },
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
          <div className="relative flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/dashboard/syllabus/${subject.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3 w-3" />
                {subject.name}
              </Link>
              <span
                className="inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                style={{ borderColor: "var(--border)" }}
              >
                Class {chapter.class_level}
              </span>
              <span
                className="inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px]"
                style={{ borderColor: accent.border, color: accent.text }}
              >
                {chapter.neet_weightage.toFixed(1)}% NEET wt
              </span>
            </div>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  {chapter.name}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {topics.length} topics · {masteredCount} mastered
                </p>
              </div>
              <div className="flex flex-col items-start gap-1 sm:items-end">
                <div className="text-xs text-muted-foreground">Chapter mastery</div>
                <div
                  className="font-mono text-3xl font-semibold tabular-nums"
                  style={{ color: accent.text }}
                >
                  {masteryPct}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {topics.length === 0 ? (
        <EmptyTopics accentColor={accent.text} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoCard label="Importance" value={importance?.label ?? "Standard"} />
            <InfoCard
              label="Importance score"
              value={
                chapter.importance_score !== null
                  ? `${chapter.importance_score.toFixed(1)}/10`
                  : "—"
              }
            />
            <InfoCard
              label="Avg topic weight"
              value={`${avgWeightage.toFixed(1)}%`}
            />
            <InfoCard label="Avg PYQ count" value={`${avgPyq}`} />
          </div>

          <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] px-4 py-3 text-xs text-muted-foreground">
            <span>
              Dominant study mode: {studyLabel}
            </span>
            <span className="font-mono">
              {masteredCount}/{topics.length} mastered
            </span>
          </div>

          <div className="space-y-2.5">
            {topics.map((topic) => (
              <TopicRow
                key={topic.id}
                topic={topic}
                href={`/dashboard/syllabus/${subject.slug}/${chapter.slug}/${topic.slug}`}
                progress={progressMap.get(topic.id)}
                subjectColor={subject.color}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function EmptyTopics({ accentColor }: { accentColor: string }) {
  return (
    <div className="glass flex flex-col items-center gap-3 rounded-2xl p-12 text-center">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl"
        style={{
          background: "rgba(0,229,255,0.08)",
          border: "1px solid var(--border)",
        }}
      >
        <Sparkles className="h-5 w-5" style={{ color: accentColor }} />
      </div>
      <div>
        <h2 className="font-display text-lg font-semibold">Topics coming soon</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          We are seeding this chapter with structured topics, NCERT-aligned
          summaries, and PYQs. Check back shortly or pick another chapter.
        </p>
      </div>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl border border-[var(--border)] px-4 py-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-lg text-foreground">{value}</div>
    </div>
  )
}

function importanceBadge(band: string) {
  const key = band.toLowerCase()
  if (key === "critical" || key === "high") return { label: "High" }
  if (key === "medium") return { label: "Medium" }
  if (key === "low") return { label: "Low" }
  return { label: band }
}

function studyTypeLabel(value: string) {
  const key = value.toLowerCase()
  if (key === "theory") return "Theory"
  if (key === "numericals") return "Numericals"
  if (key === "practical") return "Practical"
  return "Mixed"
}
