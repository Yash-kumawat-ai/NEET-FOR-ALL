import type { SupabaseClient } from "@supabase/supabase-js"
import type { QuizMode } from "./types"

export type SelectionScope = {
  mode: QuizMode
  subjectId?: string
  chapterId?: string
  topicId?: string
  mockTestId?: string
  count: number
}

/**
 * Pick the question pool for a given session.
 * Adaptive sessions start mid-difficulty and let the player adjust live.
 * Full mocks try to honor NEET pattern: 45 P + 45 C + 90 B.
 */
export async function selectQuestions(
  supabase: SupabaseClient,
  scope: SelectionScope,
): Promise<{ id: string; difficulty: number }[]> {
  const { mode, subjectId, chapterId, topicId, count } = scope

  // Topic-scoped
  if (topicId) {
    const { data } = await supabase
      .from("questions")
      .select("id, difficulty")
      .eq("topic_id", topicId)
    return shuffle(data ?? []).slice(0, count)
  }

  // Chapter-scoped: questions whose topic belongs to the chapter
  if (chapterId) {
    const { data: topics } = await supabase
      .from("topics")
      .select("id")
      .eq("chapter_id", chapterId)
    const topicIds = (topics ?? []).map((t) => t.id)
    if (topicIds.length === 0) return []
    const { data } = await supabase
      .from("questions")
      .select("id, difficulty")
      .in("topic_id", topicIds)
    return shuffle(data ?? []).slice(0, count)
  }

  // Full NEET mock: 45/45/90 by subject
  if (mode === "full_mock") {
    const physics = await pickBySubjectSlug(supabase, "physics", 45)
    const chemistry = await pickBySubjectSlug(supabase, "chemistry", 45)
    const biology = await pickBySubjectSlug(supabase, "biology", 90)
    return [...physics, ...chemistry, ...biology]
  }

  // Subject-scoped
  if (subjectId) {
    const { data: chapters } = await supabase
      .from("chapters")
      .select("id")
      .eq("subject_id", subjectId)
    const chapIds = (chapters ?? []).map((c) => c.id)
    if (chapIds.length === 0) return []
    const { data: topics } = await supabase
      .from("topics")
      .select("id")
      .in("chapter_id", chapIds)
    const topicIds = (topics ?? []).map((t) => t.id)
    if (topicIds.length === 0) return []
    const { data } = await supabase
      .from("questions")
      .select("id, difficulty")
      .in("topic_id", topicIds)
    return shuffle(data ?? []).slice(0, count)
  }

  // Default (adaptive / timed / practice without scope): sample broadly
  const { data } = await supabase.from("questions").select("id, difficulty")
  return shuffle(data ?? []).slice(0, count)
}

async function pickBySubjectSlug(
  supabase: SupabaseClient,
  slug: string,
  count: number,
): Promise<{ id: string; difficulty: number }[]> {
  const { data: subj } = await supabase
    .from("subjects")
    .select("id")
    .eq("slug", slug)
    .maybeSingle()
  if (!subj) return []
  const { data: chapters } = await supabase
    .from("chapters")
    .select("id")
    .eq("subject_id", subj.id)
  const chapIds = (chapters ?? []).map((c) => c.id)
  if (chapIds.length === 0) return []
  const { data: topics } = await supabase
    .from("topics")
    .select("id")
    .in("chapter_id", chapIds)
  const topicIds = (topics ?? []).map((t) => t.id)
  if (topicIds.length === 0) return []
  const { data } = await supabase
    .from("questions")
    .select("id, difficulty")
    .in("topic_id", topicIds)
  return shuffle(data ?? []).slice(0, count)
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
