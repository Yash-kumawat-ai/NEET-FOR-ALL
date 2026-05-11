"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ChevronDown, ChevronRight, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  type SyllabusTreeSubject,
} from "@/lib/syllabus/queries"
import { subjectAccent } from "@/lib/syllabus/ui"

const STUDY_LABEL: Record<string, string> = {
  theory: "Theory",
  numericals: "Numericals",
  mixed: "Mixed",
  practical: "Practical",
}

export function SyllabusExplorer({ data }: { data: SyllabusTreeSubject[] }) {
  const [query, setQuery] = useState("")
  const [openSubjects, setOpenSubjects] = useState<Record<string, boolean>>({})
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({})

  const q = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    if (!q) return data
    return data
      .map((subject) => {
        const subjectMatch = subject.name.toLowerCase().includes(q)
        const chapters = subject.chapters
          .map((chapter) => {
            const chapterMatch = chapter.name.toLowerCase().includes(q)
            const topics = chapter.topics.filter((topic) =>
              topic.name.toLowerCase().includes(q),
            )
            if (chapterMatch) return chapter
            if (topics.length === 0) return null
            return { ...chapter, topics }
          })
          .filter(Boolean) as SyllabusTreeSubject["chapters"]

        if (subjectMatch) return subject
        if (chapters.length === 0) return null
        return { ...subject, chapters }
      })
      .filter(Boolean) as SyllabusTreeSubject[]
  }, [data, q])

  const hasResults = filtered.length > 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[rgba(255,255,255,0.02)] px-4 py-3 text-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects, chapters, or topics"
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      {!hasResults ? (
        <div className="rounded-xl border border-[var(--border)] bg-[rgba(255,255,255,0.02)] p-6 text-center text-sm text-muted-foreground">
          No matches yet. Try another keyword.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((subject) => {
            const accent = subjectAccent(subject.color)
            const subjectOpen = openSubjects[subject.id] ?? q.length > 0
            return (
              <div
                key={subject.id}
                className="glass rounded-2xl border border-[var(--border)] p-4"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenSubjects((prev) => ({
                      ...prev,
                      [subject.id]: !subjectOpen,
                    }))
                  }
                  className="flex w-full items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-8 w-8 rounded-lg"
                      style={{ background: accent.soft, border: `1px solid ${accent.border}` }}
                    />
                    <div className="text-left">
                      <div className="font-display text-base font-semibold">
                        {subject.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {subject.chapters.length} chapters ·{" "}
                        {subject.chapters.reduce(
                          (sum, c) => sum + c.topics.length,
                          0,
                        )} topics
                      </div>
                    </div>
                  </div>
                  {subjectOpen ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {subjectOpen && (
                  <div className="mt-4 space-y-3">
                    {subject.chapters.map((chapter) => {
                      const chapterOpen =
                        openChapters[chapter.id] ?? q.length > 0
                      return (
                        <div
                          key={chapter.id}
                          className="rounded-xl border border-[var(--border)] bg-[rgba(255,255,255,0.015)]"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setOpenChapters((prev) => ({
                                ...prev,
                                [chapter.id]: !chapterOpen,
                              }))
                            }
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                          >
                            <div>
                              <div className="font-medium text-foreground">
                                {chapter.name}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Class {chapter.class_level} · {chapter.topics.length} topics
                              </div>
                            </div>
                            {chapterOpen ? (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            )}
                          </button>

                          {chapterOpen && (
                            <div className="space-y-1 border-t border-[var(--border)] px-4 py-3">
                              {chapter.topics.map((topic) => (
                                <Link
                                  key={topic.id}
                                  href={`/dashboard/syllabus/${subject.slug}/${chapter.slug}/${topic.slug}`}
                                  className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm hover:bg-[rgba(255,255,255,0.04)]"
                                >
                                  <div className="min-w-0">
                                    <div className="truncate text-foreground">
                                      {topic.name}
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                      {topic.study_type && (
                                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 font-mono uppercase tracking-wider">
                                          {STUDY_LABEL[topic.study_type] ?? topic.study_type}
                                        </span>
                                      )}
                                      {typeof topic.pyq_frequency === "number" && (
                                        <span className="font-mono">{topic.pyq_frequency} PYQs</span>
                                      )}
                                    </div>
                                  </div>
                                  <span
                                    className={cn(
                                      "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px]",
                                      "text-muted-foreground",
                                    )}
                                    style={{ borderColor: accent.border }}
                                  >
                                    {topic.topic_weightage?.toFixed(1) ?? "0.0"}%
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
