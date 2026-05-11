import { createClient } from "@/lib/supabase/server"

export type Subject = {
  id: string
  slug: string
  name: string
  color: string
  icon: string | null
  position: number
}

export type Chapter = {
  id: string
  slug: string
  name: string
  class_level: 11 | 12
  neet_weightage: number
  importance_score: number | null
  importance_band: string | null
  position: number
  subject_id: string
}

export type Topic = {
  id: string
  slug: string
  name: string
  summary: string | null
  estimated_minutes: number | null
  difficulty: number
  neet_weightage: number
  topic_weightage: number | null
  pyq_frequency: number | null
  study_type: string | null
  position: number
  chapter_id: string
}

export type TopicProgressRow = {
  topic_id: string
  status: "not_started" | "learning" | "revising" | "mastered"
  mastery: number
  last_studied_at: string | null
}

export async function getSubjects(): Promise<Subject[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("subjects")
    .select("id, slug, name, color, icon, position")
    .order("position", { ascending: true })
  if (error) throw error
  return (data ?? []) as Subject[]
}

export async function getSubjectBySlug(slug: string): Promise<Subject | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("subjects")
    .select("id, slug, name, color, icon, position")
    .eq("slug", slug)
    .maybeSingle()
  if (error) throw error
  return data as Subject | null
}

export async function getChaptersForSubject(subjectId: string): Promise<Chapter[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("chapters")
    .select(
      "id, slug, name, class_level, neet_weightage, importance_score, importance_band, position, subject_id",
    )
    .eq("subject_id", subjectId)
    .order("position", { ascending: true })
  if (error) throw error
  return (data ?? []) as Chapter[]
}

export async function getChapterBySlug(
  subjectId: string,
  chapterSlug: string,
): Promise<Chapter | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("chapters")
    .select(
      "id, slug, name, class_level, neet_weightage, importance_score, importance_band, position, subject_id",
    )
    .eq("subject_id", subjectId)
    .eq("slug", chapterSlug)
    .maybeSingle()
  if (error) throw error
  return data as Chapter | null
}

export async function getTopicsForChapter(chapterId: string): Promise<Topic[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("topics")
    .select(
      "id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, topic_weightage, pyq_frequency, study_type, position, chapter_id",
    )
    .eq("chapter_id", chapterId)
    .order("position", { ascending: true })
  if (error) throw error
  return (data ?? []) as Topic[]
}

export async function getTopicBySlug(
  chapterId: string,
  topicSlug: string,
): Promise<Topic | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("topics")
    .select(
      "id, slug, name, summary, estimated_minutes, difficulty, neet_weightage, topic_weightage, pyq_frequency, study_type, position, chapter_id",
    )
    .eq("chapter_id", chapterId)
    .eq("slug", topicSlug)
    .maybeSingle()
  if (error) throw error
  return data as Topic | null
}

export async function getChapterTopicCounts(
  chapterIds: string[],
): Promise<Map<string, number>> {
  const map = new Map<string, number>()
  if (chapterIds.length === 0) return map
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("topics")
    .select("chapter_id")
    .in("chapter_id", chapterIds)
  if (error) throw error
  for (const row of data ?? []) {
    map.set(row.chapter_id, (map.get(row.chapter_id) ?? 0) + 1)
  }
  return map
}

export async function getProgressForTopics(
  userId: string,
  topicIds: string[],
): Promise<Map<string, TopicProgressRow>> {
  const map = new Map<string, TopicProgressRow>()
  if (topicIds.length === 0) return map
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("topic_progress")
    .select("topic_id, status, mastery, last_studied_at")
    .eq("user_id", userId)
    .in("topic_id", topicIds)
  if (error) throw error
  for (const row of (data ?? []) as TopicProgressRow[]) {
    map.set(row.topic_id, row)
  }
  return map
}

export async function getProgressForTopic(
  userId: string,
  topicId: string,
): Promise<TopicProgressRow | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("topic_progress")
    .select("topic_id, status, mastery, last_studied_at")
    .eq("user_id", userId)
    .eq("topic_id", topicId)
    .maybeSingle()
  if (error) throw error
  return data as TopicProgressRow | null
}

export async function getTopicQuestions(topicId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("questions")
    .select("id, body, difficulty, source, options, correct_option, explanation")
    .eq("topic_id", topicId)
    .order("difficulty", { ascending: true })
    .limit(20)
  if (error) throw error
  return data ?? []
}

export async function getTopicPyqYears(topicId: string): Promise<number[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("questions")
    .select("id, pyqs(exam_year)")
    .eq("topic_id", topicId)
  if (error) throw error
  const years = new Set<number>()
  for (const q of (data ?? []) as { pyqs?: { exam_year: number }[] | null }[]) {
    for (const p of q.pyqs ?? []) years.add(p.exam_year)
  }
  return [...years].sort((a, b) => b - a)
}

export type SearchItem = {
  type: "subject" | "chapter" | "topic"
  name: string
  href: string
  subjectName: string
  subjectColor: string
  chapterName?: string
}

export type SyllabusTreeTopic = {
  id: string
  slug: string
  name: string
  study_type: string | null
  topic_weightage: number | null
  pyq_frequency: number | null
}

export type SyllabusTreeChapter = {
  id: string
  slug: string
  name: string
  class_level: 11 | 12
  importance_band: string | null
  importance_score: number | null
  topics: SyllabusTreeTopic[]
}

export type SyllabusTreeSubject = {
  id: string
  slug: string
  name: string
  color: string
  chapters: SyllabusTreeChapter[]
}

export async function getSyllabusTree(): Promise<SyllabusTreeSubject[]> {
  const supabase = await createClient()

  const { data: subjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id, slug, name, color, position")
    .order("position")
  if (subjectsError) throw subjectsError

  const { data: chapters, error: chaptersError } = await supabase
    .from("chapters")
    .select(
      "id, slug, name, class_level, importance_band, importance_score, subject_id, position",
    )
    .order("position")
  if (chaptersError) throw chaptersError

  const { data: topics, error: topicsError } = await supabase
    .from("topics")
    .select(
      "id, slug, name, study_type, topic_weightage, pyq_frequency, chapter_id, position",
    )
    .order("position")
  if (topicsError) throw topicsError

  const subjectsList = (subjects ?? []) as Subject[]
  const chaptersList = (chapters ?? []) as Array<{
    id: string
    slug: string
    name: string
    class_level: 11 | 12
    importance_band: string | null
    importance_score: number | null
    subject_id: string
  }>
  const topicsList = (topics ?? []) as Array<{
    id: string
    slug: string
    name: string
    study_type: string | null
    topic_weightage: number | null
    pyq_frequency: number | null
    chapter_id: string
  }>

  const chaptersBySubject = new Map<string, SyllabusTreeChapter[]>()
  for (const c of chaptersList) {
    const entry = chaptersBySubject.get(c.subject_id) ?? []
    entry.push({
      id: c.id,
      slug: c.slug,
      name: c.name,
      class_level: c.class_level,
      importance_band: c.importance_band ?? null,
      importance_score: c.importance_score ?? null,
      topics: [],
    })
    chaptersBySubject.set(c.subject_id, entry)
  }

  const chapterIndex = new Map<string, SyllabusTreeChapter>()
  for (const list of chaptersBySubject.values()) {
    for (const ch of list) chapterIndex.set(ch.id, ch)
  }

  for (const t of topicsList) {
    const chapter = chapterIndex.get(t.chapter_id)
    if (!chapter) continue
    chapter.topics.push({
      id: t.id,
      slug: t.slug,
      name: t.name,
      study_type: t.study_type ?? null,
      topic_weightage: t.topic_weightage ?? null,
      pyq_frequency: t.pyq_frequency ?? null,
    })
  }

  return subjectsList.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    color: s.color,
    chapters: chaptersBySubject.get(s.id) ?? [],
  }))
}

export async function getSyllabusSearchIndex(): Promise<SearchItem[]> {
  const supabase = await createClient()
  const { data: subjects } = await supabase
    .from("subjects")
    .select("slug, name, color")
    .order("position")
  const { data: chapters } = await supabase
    .from("chapters")
    .select("slug, name, subject:subjects!inner(slug, name, color)")
    .order("position")
  const { data: topics } = await supabase
    .from("topics")
    .select(
      "slug, name, chapter:chapters!inner(slug, name, subject:subjects!inner(slug, name, color))",
    )
    .order("position")

  const items: SearchItem[] = []

  for (const s of (subjects ?? []) as {
    slug: string
    name: string
    color: string
  }[]) {
    items.push({
      type: "subject",
      name: s.name,
      href: `/dashboard/syllabus/${s.slug}`,
      subjectName: s.name,
      subjectColor: s.color,
    })
  }

  for (const c of (chapters ?? []) as unknown as {
    slug: string
    name: string
    subject: { slug: string; name: string; color: string }
  }[]) {
    items.push({
      type: "chapter",
      name: c.name,
      href: `/dashboard/syllabus/${c.subject.slug}/${c.slug}`,
      subjectName: c.subject.name,
      subjectColor: c.subject.color,
    })
  }

  for (const t of (topics ?? []) as unknown as {
    slug: string
    name: string
    chapter: {
      slug: string
      name: string
      subject: { slug: string; name: string; color: string }
    }
  }[]) {
    items.push({
      type: "topic",
      name: t.name,
      href: `/dashboard/syllabus/${t.chapter.subject.slug}/${t.chapter.slug}/${t.slug}`,
      subjectName: t.chapter.subject.name,
      subjectColor: t.chapter.subject.color,
      chapterName: t.chapter.name,
    })
  }

  return items
}

export type ResumeItem = {
  topicId: string
  topicName: string
  topicSlug: string
  chapterName: string
  chapterSlug: string
  subjectName: string
  subjectSlug: string
  subjectColor: string
  difficulty: number
  minutes: number
  status: "not_started" | "learning" | "revising" | "mastered"
}

export async function getResumeFeed(userId: string, limit = 5): Promise<ResumeItem[]> {
  const supabase = await createClient()

  // 1) In-progress topics first
  const { data: prog } = await supabase
    .from("topic_progress")
    .select(
      `topic_id, status, last_studied_at,
       topic:topics!inner(
         id, slug, name, estimated_minutes, difficulty,
         chapter:chapters!inner(
           slug, name,
           subject:subjects!inner(slug, name, color)
         )
       )`,
    )
    .eq("user_id", userId)
    .in("status", ["learning", "revising"])
    .order("last_studied_at", { ascending: false, nullsFirst: false })
    .limit(limit)

  type ProgRow = {
    topic_id: string
    status: ResumeItem["status"]
    topic: {
      id: string
      slug: string
      name: string
      estimated_minutes: number | null
      difficulty: number
      chapter: {
        slug: string
        name: string
        subject: { slug: string; name: string; color: string }
      }
    }
  }

  const inProgress: ResumeItem[] = ((prog ?? []) as unknown as ProgRow[]).map((row) => ({
    topicId: row.topic_id,
    topicName: row.topic.name,
    topicSlug: row.topic.slug,
    chapterName: row.topic.chapter.name,
    chapterSlug: row.topic.chapter.slug,
    subjectName: row.topic.chapter.subject.name,
    subjectSlug: row.topic.chapter.subject.slug,
    subjectColor: row.topic.chapter.subject.color,
    difficulty: row.topic.difficulty,
    minutes: row.topic.estimated_minutes ?? 30,
    status: row.status,
  }))

  if (inProgress.length >= limit) return inProgress

  // 2) Fallback: top weightage topics not yet in progress
  const remaining = limit - inProgress.length
  const seen = new Set(inProgress.map((i) => i.topicId))

  const { data: topRows } = await supabase
    .from("topics")
    .select(
      `id, slug, name, estimated_minutes, difficulty, neet_weightage,
       chapter:chapters!inner(
         slug, name,
         subject:subjects!inner(slug, name, color)
       )`,
    )
    .order("neet_weightage", { ascending: false })
    .limit(remaining + inProgress.length + 5)

  type TopRow = {
    id: string
    slug: string
    name: string
    estimated_minutes: number | null
    difficulty: number
    chapter: {
      slug: string
      name: string
      subject: { slug: string; name: string; color: string }
    }
  }

  const fallback: ResumeItem[] = []
  for (const row of (topRows ?? []) as unknown as TopRow[]) {
    if (seen.has(row.id)) continue
    fallback.push({
      topicId: row.id,
      topicName: row.name,
      topicSlug: row.slug,
      chapterName: row.chapter.name,
      chapterSlug: row.chapter.slug,
      subjectName: row.chapter.subject.name,
      subjectSlug: row.chapter.subject.slug,
      subjectColor: row.chapter.subject.color,
      difficulty: row.difficulty,
      minutes: row.estimated_minutes ?? 30,
      status: "not_started",
    })
    if (fallback.length >= remaining) break
  }

  return [...inProgress, ...fallback]
}

export async function isTopicBookmarked(
  userId: string,
  topicId: string,
): Promise<boolean> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("user_id", userId)
    .eq("topic_id", topicId)
    .eq("kind", "topic")
    .limit(1)
    .maybeSingle()
  return !!data
}

export function subjectAccent(color: string) {
  switch (color) {
    case "gold":
      return {
        text: "#ffc947",
        bg: "rgba(255,201,71,0.10)",
        border: "rgba(255,201,71,0.30)",
        soft: "rgba(255,201,71,0.06)",
      }
    case "green":
      return {
        text: "#00ff88",
        bg: "rgba(0,255,136,0.10)",
        border: "rgba(0,255,136,0.28)",
        soft: "rgba(0,255,136,0.06)",
      }
    case "cyan":
    default:
      return {
        text: "#00e5ff",
        bg: "rgba(0,229,255,0.10)",
        border: "rgba(0,229,255,0.30)",
        soft: "rgba(0,229,255,0.06)",
      }
  }
}

export function statusBadge(status: TopicProgressRow["status"] | undefined) {
  switch (status) {
    case "mastered":
      return { label: "Mastered", color: "var(--success)" }
    case "revising":
      return { label: "Revising", color: "var(--accent)" }
    case "learning":
      return { label: "Learning", color: "var(--primary)" }
    default:
      return { label: "Not started", color: "var(--muted-foreground)" }
  }
}
