"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type TopicStatus = "learning" | "revising" | "mastered"

const MASTERY_BY_STATUS: Record<TopicStatus, number> = {
  learning: 25,
  revising: 60,
  mastered: 100,
}

export async function setTopicStatusAction(
  topicId: string,
  status: TopicStatus,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Not authenticated" }

  const now = new Date().toISOString()
  const { error } = await supabase.from("topic_progress").upsert(
    {
      user_id: user.id,
      topic_id: topicId,
      status,
      mastery: MASTERY_BY_STATUS[status],
      last_studied_at: now,
      updated_at: now,
    },
    { onConflict: "user_id,topic_id" },
  )

  if (error) {
    console.error("[v0] setTopicStatusAction error", error)
    return { ok: false, error: error.message }
  }

  revalidatePath("/dashboard/syllabus", "layout")
  return { ok: true }
}

export async function addTopicBookmarkAction(
  topicId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Not authenticated" }

  const { error } = await supabase.from("bookmarks").insert({
    user_id: user.id,
    topic_id: topicId,
    kind: "topic",
  })

  if (error) {
    console.error("[v0] addTopicBookmarkAction error", error)
    return { ok: false, error: error.message }
  }

  revalidatePath("/dashboard/syllabus", "layout")
  return { ok: true }
}
