"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Check, Flag, Minus, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  CONFIDENCE_META,
  MISTAKE_DESCRIPTIONS,
  MISTAKE_LABELS,
  type MistakeType,
  type OptionKey,
  type QuestionPayload,
  type SessionAttempt,
} from "@/lib/quiz/types"
import { classifyMistakeAction } from "@/app/dashboard/quiz/actions"
import { toast } from "sonner"

type Filter = "all" | "wrong" | "skipped" | "flagged"

const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"]

const MISTAKES: MistakeType[] = [
  "conceptual",
  "formula_recall",
  "careless",
  "time_pressure",
  "retention",
  "random_guess",
  "panic",
]

export function ReviewList({
  sessionId,
  items,
}: {
  sessionId: string
  items: { question: QuestionPayload; attempt: SessionAttempt | null }[]
}) {
  const [filter, setFilter] = useState<Filter>("wrong")
  const [openId, setOpenId] = useState<string | null>(null)

  const filtered = items.filter(({ attempt }) => {
    if (filter === "all") return true
    if (filter === "wrong") return attempt?.isCorrect === false
    if (filter === "skipped") return !attempt || attempt.selectedOption === null
    if (filter === "flagged") return attempt?.flagged === true
    return true
  })

  const counts = {
    all: items.length,
    wrong: items.filter((i) => i.attempt?.isCorrect === false).length,
    skipped: items.filter(
      (i) => !i.attempt || i.attempt.selectedOption === null,
    ).length,
    flagged: items.filter((i) => i.attempt?.flagged).length,
  }

  return (
    <section className="flex flex-col gap-3">
      <header className="flex flex-wrap items-center gap-2">
        {([
          ["wrong", "Wrong"],
          ["skipped", "Skipped"],
          ["flagged", "Flagged"],
          ["all", "All"],
        ] as [Filter, string][]).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors",
              filter === key
                ? "border-[#00e5ff] bg-[#00e5ff]/10 text-[#00e5ff]"
                : "border-border/60 text-muted-foreground hover:bg-secondary/40",
            )}
          >
            {label}
            <span className="font-mono text-[10px] tabular-nums opacity-80">
              {counts[key]}
            </span>
          </button>
        ))}
      </header>

      {filtered.length === 0 ? (
        <Card className="glass border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
          Nothing matches this filter — well done.
        </Card>
      ) : (
        <ol className="flex flex-col gap-3">
          {filtered.map(({ question, attempt }) => {
            const isCorrect = attempt?.isCorrect === true
            const isWrong = attempt?.isCorrect === false
            const isSkipped = !attempt || attempt.selectedOption === null
            const open = openId === question.id

            return (
              <li key={question.id}>
                <Card className="glass border-border/40 p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : question.id)}
                    className="flex w-full items-start gap-3 text-left"
                    aria-expanded={open}
                  >
                    <Verdict
                      isCorrect={isCorrect}
                      isWrong={isWrong}
                      isSkipped={isSkipped}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {question.subjectName}
                        {question.topicName ? ` · ${question.topicName}` : ""}
                        {attempt?.flagged && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-1.5 py-0.5 text-amber-300"
                            aria-label="Flagged"
                          >
                            <Flag className="h-3 w-3" />
                            Flagged
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-pretty text-sm leading-relaxed sm:text-[15px]">
                        {question.body}
                      </p>
                    </div>
                  </button>

                  {open && (
                    <div className="mt-4 flex flex-col gap-4">
                      <ul className="flex flex-col gap-2">
                        {OPTION_KEYS.map((opt) => {
                          const isCorrectOpt = opt === question.correctOption
                          const isPicked = attempt?.selectedOption === opt
                          return (
                            <li key={opt}>
                              <div
                                className={cn(
                                  "flex items-start gap-3 rounded-md border p-3",
                                  isCorrectOpt
                                    ? "border-emerald-500/50 bg-emerald-500/10"
                                    : isPicked
                                      ? "border-red-500/50 bg-red-500/10"
                                      : "border-border/40",
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px]",
                                    isCorrectOpt
                                      ? "bg-emerald-500/30 text-emerald-200"
                                      : isPicked
                                        ? "bg-red-500/30 text-red-200"
                                        : "border border-border/60 text-muted-foreground",
                                  )}
                                >
                                  {opt}
                                </span>
                                <span className="text-sm leading-relaxed">
                                  {question.options[opt]}
                                </span>
                              </div>
                            </li>
                          )
                        })}
                      </ul>

                      {/* Meta line */}
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                        <span>Time: {attempt?.timeSpentSeconds ?? 0}s</span>
                        {attempt?.confidenceLevel && (
                          <>
                            <span aria-hidden>·</span>
                            <span
                              className="inline-flex items-center gap-1"
                              style={{
                                color:
                                  CONFIDENCE_META[attempt.confidenceLevel].color,
                              }}
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{
                                  background:
                                    CONFIDENCE_META[attempt.confidenceLevel]
                                      .color,
                                }}
                                aria-hidden
                              />
                              {CONFIDENCE_META[attempt.confidenceLevel].label}{" "}
                              confidence
                            </span>
                          </>
                        )}
                        {attempt && attempt.answerChanges > 0 && (
                          <>
                            <span aria-hidden>·</span>
                            <span>{attempt.answerChanges} answer changes</span>
                          </>
                        )}
                      </div>

                      {/* Explanation */}
                      {question.explanation && (
                        <div className="rounded-md border border-border/40 bg-background/40 p-3 text-sm leading-relaxed">
                          <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            Explanation
                          </div>
                          {question.explanation}
                        </div>
                      )}

                      {/* Mistake classification */}
                      {isWrong && (
                        <MistakeClassifier
                          sessionId={sessionId}
                          questionId={question.id}
                          current={attempt?.mistakeType ?? null}
                        />
                      )}
                    </div>
                  )}
                </Card>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

function Verdict({
  isCorrect,
  isWrong,
  isSkipped,
}: {
  isCorrect: boolean
  isWrong: boolean
  isSkipped: boolean
}) {
  if (isCorrect) {
    return (
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
        style={{
          background: "rgba(61, 220, 151, 0.15)",
          color: "#3ddc97",
          border: "1px solid rgba(61, 220, 151, 0.4)",
        }}
        aria-label="Correct"
      >
        <Check className="h-4 w-4" />
      </span>
    )
  }
  if (isWrong) {
    return (
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
        style={{
          background: "rgba(255, 107, 107, 0.15)",
          color: "#ff6b6b",
          border: "1px solid rgba(255, 107, 107, 0.4)",
        }}
        aria-label="Incorrect"
      >
        <X className="h-4 w-4" />
      </span>
    )
  }
  return (
    <span
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border/60 text-muted-foreground"
      aria-label="Skipped"
    >
      <Minus className="h-4 w-4" />
    </span>
  )
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  isSkipped
}

function MistakeClassifier({
  sessionId,
  questionId,
  current,
}: {
  sessionId: string
  questionId: string
  current: MistakeType | null
}) {
  const [active, setActive] = useState<MistakeType | null>(current)
  const [pending, setPending] = useState<MistakeType | null>(null)

  async function pick(type: MistakeType) {
    setPending(type)
    const res = await classifyMistakeAction(sessionId, questionId, type)
    setPending(null)
    if (!res.ok) {
      toast.error(res.error)
      return
    }
    setActive(type)
    toast.success(`Tagged as ${MISTAKE_LABELS[type].toLowerCase()}`)
  }

  return (
    <div className="rounded-md border border-border/40 bg-background/40 p-3">
      <div className="mb-2 flex items-center justify-between">
        <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Why did you get this wrong?
        </div>
        {active && (
          <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">
            Tagged
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {MISTAKES.map((m) => {
          const isActive = active === m
          const isPending = pending === m
          return (
            <button
              key={m}
              type="button"
              onClick={() => pick(m)}
              disabled={isPending}
              title={MISTAKE_DESCRIPTIONS[m]}
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs transition-colors",
                isActive
                  ? "border-[#00e5ff] bg-[#00e5ff]/10 text-[#00e5ff]"
                  : "border-border/60 hover:bg-secondary/40",
                isPending && "opacity-60",
              )}
              aria-pressed={isActive}
            >
              {MISTAKE_LABELS[m]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
