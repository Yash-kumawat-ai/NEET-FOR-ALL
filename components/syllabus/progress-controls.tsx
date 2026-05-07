"use client"

import { useTransition, useState } from "react"
import { Check, Loader2, Sparkles, BookmarkPlus } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  setTopicStatusAction,
  type TopicStatus,
} from "@/app/dashboard/syllabus/actions"

const OPTIONS: { value: TopicStatus; label: string }[] = [
  { value: "learning", label: "Learning" },
  { value: "revising", label: "Revising" },
  { value: "mastered", label: "Mastered" },
]

export function ProgressControls({
  topicId,
  initialStatus,
}: {
  topicId: string
  initialStatus: TopicStatus
}) {
  const [pending, startTransition] = useTransition()
  const [status, setStatus] = useState<TopicStatus>(initialStatus)
  const [bookmarking, setBookmarking] = useState(false)

  function update(next: TopicStatus) {
    if (next === status || pending) return
    const previous = status
    setStatus(next)
    startTransition(async () => {
      const result = await setTopicStatusAction(topicId, next)
      if (!result.ok) {
        setStatus(previous)
        toast.error(result.error ?? "Could not update progress")
        return
      }
      toast.success(`Marked as ${next}`, {
        icon: <Sparkles className="h-4 w-4" />,
      })
    })
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="radiogroup"
        aria-label="Topic status"
        className="glass inline-flex w-full overflow-hidden rounded-xl p-1 sm:w-auto"
      >
        {OPTIONS.map((opt) => {
          const active = status === opt.value
          return (
            <button
              key={opt.value}
              role="radio"
              aria-checked={active}
              onClick={() => update(opt.value)}
              disabled={pending}
              className={cn(
                "relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 sm:flex-none",
                active
                  ? "bg-[rgba(0,229,255,0.12)] text-[#00e5ff]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {pending && active ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : active ? (
                <Check className="h-3.5 w-3.5" />
              ) : null}
              {opt.label}
            </button>
          )
        })}
      </div>

      <BookmarkButton
        topicId={topicId}
        bookmarking={bookmarking}
        setBookmarking={setBookmarking}
      />
    </div>
  )
}

function BookmarkButton({
  topicId,
  bookmarking,
  setBookmarking,
}: {
  topicId: string
  bookmarking: boolean
  setBookmarking: (b: boolean) => void
}) {
  async function handle() {
    setBookmarking(true)
    const { addTopicBookmarkAction } = await import(
      "@/app/dashboard/syllabus/actions"
    )
    const res = await addTopicBookmarkAction(topicId)
    setBookmarking(false)
    if (res.ok) toast.success("Bookmarked for revision")
    else toast.error(res.error ?? "Could not bookmark")
  }

  return (
    <button
      onClick={handle}
      disabled={bookmarking}
      className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-[var(--border-strong)] disabled:opacity-60"
    >
      {bookmarking ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <BookmarkPlus className="h-3.5 w-3.5" />
      )}
      Bookmark
    </button>
  )
}
