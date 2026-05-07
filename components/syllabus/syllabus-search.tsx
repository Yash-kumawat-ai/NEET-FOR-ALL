"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Search, X } from "lucide-react"

type SearchItem = {
  type: "subject" | "chapter" | "topic"
  name: string
  href: string
  subjectName: string
  subjectColor: string
  chapterName?: string
}

const COLOR_HEX: Record<string, string> = {
  cyan: "#00e5ff",
  gold: "#ffc947",
  green: "#00ff88",
}

export function SyllabusSearch({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("")
  const [focused, setFocused] = useState(false)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return items
      .filter((i) => i.name.toLowerCase().includes(q))
      .slice(0, 10)
  }, [items, query])

  return (
    <div className="relative w-full sm:w-80">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search chapters, topics..."
          aria-label="Search the NEET syllabus"
          className="w-full rounded-xl border border-[var(--border)] bg-[rgba(255,255,255,0.02)] py-2.5 pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-[var(--border-strong)] focus:bg-[rgba(255,255,255,0.04)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-[rgba(255,255,255,0.06)] hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {focused && query && (
        <div className="glass absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-xl py-2 shadow-2xl">
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
              No matches for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="flex flex-col">
              {results.map((r) => {
                const accent = COLOR_HEX[r.subjectColor] ?? "#00e5ff"
                return (
                  <li key={`${r.type}-${r.href}`}>
                    <Link
                      href={r.href}
                      className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[rgba(255,255,255,0.04)]"
                    >
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                        style={{
                          color: accent,
                          background: `${accent}1a`,
                          border: `1px solid ${accent}40`,
                        }}
                      >
                        {r.type}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm text-foreground">
                          {r.name}
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {r.subjectName}
                          {r.chapterName ? ` · ${r.chapterName}` : ""}
                        </div>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
