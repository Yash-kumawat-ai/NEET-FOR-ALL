"use client"

import { useState, useTransition } from "react"
import { Bookmark, BookmarkCheck } from "lucide-react"
import { toast } from "sonner"
import { addTopicBookmarkAction } from "@/app/dashboard/syllabus/actions"
import { cn } from "@/lib/utils"

export function BookmarkButton({
  topicId,
  alreadyBookmarked = false,
  className,
}: {
  topicId: string
  alreadyBookmarked?: boolean
  className?: string
}) {
  const [bookmarked, setBookmarked] = useState(alreadyBookmarked)
  const [pending, startTransition] = useTransition()

  function handleClick() {
    if (bookmarked || pending) return
    startTransition(async () => {
      const res = await addTopicBookmarkAction(topicId)
      if (res.ok) {
        setBookmarked(true)
        toast.success("Bookmarked", {
          description: "Saved to your revision queue",
        })
      } else {
        toast.error("Could not bookmark", { description: res.error })
      }
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={bookmarked || pending}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? "Bookmarked" : "Bookmark this topic"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium transition-colors",
        bookmarked
          ? "bg-[rgba(0,255,136,0.10)] text-[var(--success)]"
          : "bg-[rgba(255,255,255,0.02)] text-foreground hover:border-[var(--border-strong)] hover:bg-[rgba(255,255,255,0.04)]",
        className,
      )}
    >
      {bookmarked ? (
        <>
          <BookmarkCheck className="h-3.5 w-3.5" />
          Bookmarked
        </>
      ) : (
        <>
          <Bookmark className="h-3.5 w-3.5" />
          {pending ? "Saving..." : "Bookmark"}
        </>
      )}
    </button>
  )
}
