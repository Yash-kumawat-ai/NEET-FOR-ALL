"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "sonner"
import type { QuizMode } from "@/lib/quiz/types"
import { createSessionAction } from "@/app/dashboard/quiz/actions"

type Subject = { id: string; slug: string; name: string; color: string }
type Chapter = { id: string; slug: string; name: string; subject_id: string }
type Topic = { id: string; slug: string; name: string; chapter_id: string }

const COUNT_PRESETS: Record<QuizMode, number[]> = {
  adaptive: [10, 15, 25, 40],
  practice: [10, 15, 25, 40],
  timed: [15, 25, 40],
  topic: [5, 10, 15, 25],
  chapter: [15, 25, 40],
  subject: [25, 45, 90],
  full_mock: [180],
}

const DURATION_OPTIONS: { label: string; seconds: number | null }[] = [
  { label: "Untimed", seconds: null },
  { label: "10 min", seconds: 10 * 60 },
  { label: "20 min", seconds: 20 * 60 },
  { label: "30 min", seconds: 30 * 60 },
  { label: "60 min", seconds: 60 * 60 },
  { label: "200 min", seconds: 200 * 60 },
]

export function NewSessionForm({
  mode,
  initialTopicSlug,
  initialChapterSlug,
  initialSubjectSlug,
  subjects,
  chapters,
  topics,
}: {
  mode: QuizMode
  initialTopicSlug?: string
  initialChapterSlug?: string
  initialSubjectSlug?: string
  subjects: Subject[]
  chapters: Chapter[]
  topics: Topic[]
}) {
  const router = useRouter()
  const [pending, start] = useTransition()

  const presets = COUNT_PRESETS[mode]
  const defaultCount = presets[Math.min(1, presets.length - 1)]

  const initSubject = subjects.find((s) => s.slug === initialSubjectSlug)
  const initChapter = chapters.find((c) => c.slug === initialChapterSlug)
  const initTopic = topics.find((t) => t.slug === initialTopicSlug)

  const [subjectId, setSubjectId] = useState<string>(
    initSubject?.id ??
      (initChapter ? initChapter.subject_id : "") ??
      (initTopic
        ? chapters.find((c) => c.id === initTopic.chapter_id)?.subject_id ?? ""
        : ""),
  )
  const [chapterId, setChapterId] = useState<string>(
    initChapter?.id ?? (initTopic ? initTopic.chapter_id : ""),
  )
  const [topicId, setTopicId] = useState<string>(initTopic?.id ?? "")
  const [count, setCount] = useState<number>(defaultCount)
  const [durationSeconds, setDurationSeconds] = useState<number | null>(
    mode === "full_mock"
      ? 200 * 60
      : mode === "timed"
        ? 30 * 60
        : mode === "subject"
          ? 60 * 60
          : null,
  )

  const filteredChapters = useMemo(
    () => chapters.filter((c) => !subjectId || c.subject_id === subjectId),
    [chapters, subjectId],
  )
  const filteredTopics = useMemo(
    () => topics.filter((t) => !chapterId || t.chapter_id === chapterId),
    [topics, chapterId],
  )

  // Decide which scope fields are required
  const showSubject = mode === "subject" || mode === "chapter" || mode === "topic"
  const showChapter = mode === "chapter" || mode === "topic"
  const showTopic = mode === "topic"
  const showDuration =
    mode === "timed" || mode === "full_mock" || mode === "subject" || mode === "chapter"

  const canSubmit =
    (mode === "topic" ? !!topicId : true) &&
    (mode === "chapter" ? !!chapterId : true) &&
    (mode === "subject" ? !!subjectId : true) &&
    count > 0

  function onStart() {
    start(async () => {
      const res = await createSessionAction({
        mode,
        count,
        durationSeconds: showDuration ? durationSeconds : null,
        subjectId: subjectId || undefined,
        chapterId: chapterId || undefined,
        topicId: topicId || undefined,
      })
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      router.push(`/dashboard/quiz/${res.sessionId}`)
    })
  }

  return (
    <Card className="glass border-border/40 p-5">
      <div className="flex flex-col gap-5">
        {showSubject && (
          <div className="flex flex-col gap-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              Subject
            </Label>
            <Select
              value={subjectId}
              onValueChange={(v) => {
                setSubjectId(v)
                setChapterId("")
                setTopicId("")
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pick a subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: s.color }}
                        aria-hidden
                      />
                      {s.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {showChapter && (
          <div className="flex flex-col gap-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              Chapter
            </Label>
            <Select
              value={chapterId}
              onValueChange={(v) => {
                setChapterId(v)
                setTopicId("")
              }}
              disabled={!subjectId}
            >
              <SelectTrigger>
                <SelectValue placeholder={subjectId ? "Pick a chapter" : "Pick subject first"} />
              </SelectTrigger>
              <SelectContent>
                {filteredChapters.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {showTopic && (
          <div className="flex flex-col gap-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              Topic
            </Label>
            <Select
              value={topicId}
              onValueChange={setTopicId}
              disabled={!chapterId}
            >
              <SelectTrigger>
                <SelectValue placeholder={chapterId ? "Pick a topic" : "Pick chapter first"} />
              </SelectTrigger>
              <SelectContent>
                {filteredTopics.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Question count */}
        <div className="flex flex-col gap-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Number of questions
          </Label>
          <div className="flex flex-wrap gap-2">
            {presets.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className="rounded-md border px-3 py-1.5 font-mono text-sm tabular-nums transition-colors"
                style={{
                  borderColor: count === n ? "#00e5ff" : "var(--border)",
                  background:
                    count === n ? "rgba(0, 229, 255, 0.10)" : "transparent",
                  color: count === n ? "#00e5ff" : "inherit",
                }}
                aria-pressed={count === n}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        {showDuration && (
          <div className="flex flex-col gap-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              Time limit
            </Label>
            <div className="flex flex-wrap gap-2">
              {DURATION_OPTIONS.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setDurationSeconds(d.seconds)}
                  className="rounded-md border px-3 py-1.5 text-sm transition-colors"
                  style={{
                    borderColor:
                      durationSeconds === d.seconds ? "#00e5ff" : "var(--border)",
                    background:
                      durationSeconds === d.seconds
                        ? "rgba(0, 229, 255, 0.10)"
                        : "transparent",
                    color:
                      durationSeconds === d.seconds ? "#00e5ff" : "inherit",
                  }}
                  aria-pressed={durationSeconds === d.seconds}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            onClick={onStart}
            disabled={!canSubmit || pending}
            className="bg-[#00e5ff] text-[#03121a] hover:bg-[#00e5ff]/90"
          >
            {pending ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Starting…
              </>
            ) : (
              "Start session"
            )}
          </Button>
        </div>
      </div>
    </Card>
  )
}
