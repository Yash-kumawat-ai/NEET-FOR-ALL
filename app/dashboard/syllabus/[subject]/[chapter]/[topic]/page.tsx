import { notFound } from "next/navigation"
import Link from "next/link"
import { Clock, Flame, Layers, Play, Sparkles, Target } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import {
  getSubjectBySlug,
  getChapterBySlug,
  getTopicBySlug,
  getProgressForTopic,
  getTopicQuestions,
  getTopicPyqYears,
  isTopicBookmarked,
} from "@/lib/syllabus/queries"
import { subjectAccent } from "@/lib/syllabus/ui"
import { SyllabusBreadcrumbs } from "@/components/syllabus/breadcrumbs"
import { ProgressControls } from "@/components/syllabus/progress-controls"
import { BookmarkButton } from "@/components/syllabus/bookmark-button"
import { Card } from "@/components/ui/card"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; chapter: string; topic: string }>
}) {
  const { subject: subjectSlug, chapter: chapterSlug, topic: topicSlug } =
    await params
  const subject = await getSubjectBySlug(subjectSlug)
  if (!subject) return { title: "Not found — NEET-LAB" }
  const chapter = await getChapterBySlug(subject.id, chapterSlug)
  if (!chapter) return { title: "Not found — NEET-LAB" }
  const topic = await getTopicBySlug(chapter.id, topicSlug)
  if (!topic) return { title: "Not found — NEET-LAB" }
  return {
    title: `${topic.name} — ${chapter.name} — NEET-LAB`,
    description: topic.summary ?? undefined,
  }
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ subject: string; chapter: string; topic: string }>
}) {
  const {
    subject: subjectSlug,
    chapter: chapterSlug,
    topic: topicSlug,
  } = await params

  const subject = await getSubjectBySlug(subjectSlug)
  if (!subject) notFound()
  const chapter = await getChapterBySlug(subject.id, chapterSlug)
  if (!chapter) notFound()
  const topic = await getTopicBySlug(chapter.id, topicSlug)
  if (!topic) notFound()

  const accent = subjectAccent(subject.color)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [progress, questions, pyqYears, bookmarked] = await Promise.all([
    user ? getProgressForTopic(user.id, topic.id) : Promise.resolve(null),
    getTopicQuestions(topic.id),
    getTopicPyqYears(topic.id),
    user ? isTopicBookmarked(user.id, topic.id) : Promise.resolve(false),
  ])

  // ProgressControls only accepts learning/revising/mastered;
  // a "not_started" topic surfaces as "learning" until the user picks otherwise.
  const rawStatus = progress?.status ?? "learning"
  const initialStatus =
    rawStatus === "not_started" ? "learning" : rawStatus

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <SyllabusBreadcrumbs
          items={[
            { label: "Syllabus", href: "/dashboard/syllabus" },
            { label: subject.name, href: `/dashboard/syllabus/${subject.slug}` },
            {
              label: chapter.name,
              href: `/dashboard/syllabus/${subject.slug}/${chapter.slug}`,
            },
            { label: topic.name },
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
          <div className="relative space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider"
                  style={{
                    borderColor: accent.border,
                    color: accent.text,
                  }}
                >
                  {subject.name}
                </span>
                <span
                  className="inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                  style={{ borderColor: "var(--border)" }}
                >
                  {chapter.name}
                </span>
              </div>
              {user && (
                <BookmarkButton topicId={topic.id} alreadyBookmarked={bookmarked} />
              )}
            </div>

            <h1 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {topic.name}
            </h1>

            {topic.summary && (
              <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {topic.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground">
              <Meta
                icon={<Target className="h-3.5 w-3.5" />}
                label="NEET weight"
                value={`${topic.neet_weightage.toFixed(1)}%`}
                color={accent.text}
              />
              {typeof topic.topic_weightage === "number" && (
                <Meta
                  icon={<Target className="h-3.5 w-3.5" />}
                  label="Topic weight"
                  value={`${topic.topic_weightage.toFixed(1)}%`}
                  color={accent.text}
                />
              )}
              {topic.study_type && (
                <Meta
                  icon={<Layers className="h-3.5 w-3.5" />}
                  label="Study type"
                  value={studyTypeLabel(topic.study_type)}
                  color={accent.text}
                />
              )}
              <Meta
                icon={<Flame className="h-3.5 w-3.5" />}
                label="Difficulty"
                value={`${topic.difficulty}/5`}
                color={accent.text}
              />
              <Meta
                icon={<Clock className="h-3.5 w-3.5" />}
                label="Est."
                value={`${topic.estimated_minutes ?? 30} min`}
                color={accent.text}
              />
              {typeof topic.pyq_frequency === "number" && (
                <Meta
                  icon={<Layers className="h-3.5 w-3.5" />}
                  label="PYQ count"
                  value={`${topic.pyq_frequency}`}
                  color={accent.text}
                />
              )}
              {pyqYears.length > 0 && (
                <Meta
                  icon={<Layers className="h-3.5 w-3.5" />}
                  label="PYQs from"
                  value={pyqYears.slice(0, 4).join(", ")}
                  color={accent.text}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress controls */}
      {user && <ProgressControls topicId={topic.id} initialStatus={initialStatus} />}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Questions / PYQs panel */}
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Practice questions
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {questions.length} curated
            </span>
          </div>

          {questions.length === 0 ? (
            <Card className="glass p-8 text-center">
              <p className="text-sm text-muted-foreground">
                Curated questions for this topic are coming soon. In the meantime,
                you can mark your progress and bookmark the topic for revision.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {questions.map((q, idx) => (
                <QuestionCard key={q.id} index={idx + 1} question={q} accentColor={accent.text} />
              ))}
            </div>
          )}
        </div>

        {/* Side rail */}
        <aside className="space-y-4">
          <Card className="glass p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" style={{ color: accent.text }} />
              <h3 className="font-display text-sm font-semibold">
                Lab assistant
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              When the AI Doubt Solver ships in Phase 2, it will live here — open
              this exact topic context so you can ask follow-ups, request
              analogies, and get NCERT-line citations.
            </p>
            <button
              disabled
              className="mt-4 w-full rounded-lg border border-[var(--border)] py-2 text-xs text-muted-foreground"
            >
              Coming in Phase 2
            </button>
          </Card>

          <Card className="glass p-5">
            <h3 className="font-display text-sm font-semibold">Practice</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Generate a 10-question topic quiz — adaptive to your difficulty
              level.
            </p>
            <Link
              href={`/dashboard/quiz/new?mode=topic&subject=${subject.slug}&chapter=${chapter.slug}&topic=${topic.slug}`}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-[#03121a] transition-opacity hover:opacity-90"
              style={{ background: accent.text }}
            >
              <Play className="h-3.5 w-3.5" /> Start topic quiz
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function Meta({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  color: string
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span style={{ color }}>{icon}</span>
      <span>{label}</span>
      <span className="font-mono text-foreground" style={{ color }}>
        {value}
      </span>
    </div>
  )
}

function studyTypeLabel(value: string) {
  const key = value.toLowerCase()
  if (key === "theory") return "Theory"
  if (key === "numericals") return "Numericals"
  if (key === "practical") return "Practical"
  return "Mixed"
}

function QuestionCard({
  index,
  question,
  accentColor,
}: {
  index: number
  question: {
    id: string
    body: string
    difficulty: number | null
    source: string | null
    options: unknown
    correct_option: string
    explanation: string | null
  }
  accentColor: string
}) {
  const opts = (question.options ?? {}) as Record<string, string>
  return (
    <Card className="glass lift p-5" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-start gap-3">
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs"
          style={{
            background: "rgba(255,255,255,0.04)",
            color: accentColor,
            border: "1px solid var(--border)",
          }}
        >
          {index}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm leading-relaxed text-foreground">
              {question.body}
            </p>
            {question.source && (
              <span
                className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                style={{ borderColor: "var(--border)" }}
              >
                {question.source}
              </span>
            )}
          </div>

          <div className="grid gap-1.5 sm:grid-cols-2">
            {Object.entries(opts).map(([key, val]) => (
              <div
                key={key}
                className="flex items-start gap-2 rounded-lg border border-[var(--border)] bg-[rgba(255,255,255,0.02)] px-3 py-2 text-xs"
              >
                <span className="font-mono text-muted-foreground">{key}.</span>
                <span className="text-foreground">{val}</span>
              </div>
            ))}
          </div>

          <details className="group">
            <summary className="cursor-pointer list-none text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground">
              <span className="inline-flex items-center gap-1.5">
                Reveal answer & explanation
              </span>
            </summary>
            <div className="mt-2 space-y-1.5 rounded-lg border border-[var(--border)] bg-[rgba(0,229,255,0.04)] p-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground">Correct:</span>
                <span
                  className="font-mono font-semibold"
                  style={{ color: "var(--success)" }}
                >
                  {question.correct_option}
                </span>
              </div>
              {question.explanation && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {question.explanation}
                </p>
              )}
            </div>
          </details>
        </div>
      </div>
    </Card>
  )
}
