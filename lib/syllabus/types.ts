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
