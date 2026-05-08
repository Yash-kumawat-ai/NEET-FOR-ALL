"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Pause,
  Timer as TimerIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  CONFIDENCE_META,
  type ConfidenceLevel,
  type OptionKey,
  type QuestionPayload,
  type SessionAttempt,
  type SessionSummary,
} from "@/lib/quiz/types"
import {
  completeSessionAction,
  pauseSessionAction,
  submitAnswerAction,
} from "@/app/dashboard/quiz/actions"

type LocalAttempt = {
  selected: OptionKey | null
  confidence: ConfidenceLevel | null
  answerChanges: number
  flagged: boolean
  timeSpent: number
  submitted: boolean
  isCorrect: boolean | null
}

const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"]

export function QuizPlayer({
  summary,
  questions,
  initialAttempts,
}: {
  summary: SessionSummary
  questions: QuestionPayload[]
  initialAttempts: SessionAttempt[]
}) {
  const router = useRouter()
  const total = questions.length
  const [index, setIndex] = useState(
    Math.min(summary.currentIndex, Math.max(0, total - 1)),
  )
  const [pending, start] = useTransition()
  const [confirmExit, setConfirmExit] = useState(false)
  const [confirmFinish, setConfirmFinish] = useState(false)

  // Per-question local state (hydrated from DB)
  const [attempts, setAttempts] = useState<LocalAttempt[]>(() => {
    const initMap = new Map(initialAttempts.map((a) => [a.position, a]))
    return Array.from({ length: total }, (_, i) => {
      const a = initMap.get(i)
      if (!a) {
        return {
          selected: null,
          confidence: null,
          answerChanges: 0,
          flagged: false,
          timeSpent: 0,
          submitted: false,
          isCorrect: null,
        }
      }
      return {
        selected: a.selectedOption,
        confidence: a.confidenceLevel,
        answerChanges: a.answerChanges,
        flagged: a.flagged,
        timeSpent: a.timeSpentSeconds,
        submitted: a.selectedOption !== null,
        isCorrect: a.isCorrect,
      }
    })
  })

  // Elapsed seconds (overall session)
  const [elapsed, setElapsed] = useState(summary.elapsedSeconds)
  const sessionStartRef = useRef(Date.now() - summary.elapsedSeconds * 1000)

  // Per-question seconds — accumulates while user is on the question
  const questionStartRef = useRef(Date.now())

  // Tick clock
  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - sessionStartRef.current) / 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  // Timer auto-finish
  useEffect(() => {
    if (!summary.durationSeconds) return
    if (elapsed < summary.durationSeconds) return
    void finish(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, summary.durationSeconds])

  // Reset per-question stopwatch on navigation
  useEffect(() => {
    questionStartRef.current = Date.now()
  }, [index])

  const current = questions[index]
  const a = attempts[index]
  const remainingSeconds = summary.durationSeconds
    ? Math.max(0, summary.durationSeconds - elapsed)
    : null

  function updateAttempt(i: number, patch: Partial<LocalAttempt>) {
    setAttempts((prev) => {
      const next = prev.slice()
      next[i] = { ...next[i], ...patch }
      return next
    })
  }

  function flagToggle() {
    updateAttempt(index, { flagged: !a.flagged })
  }

  const onPickOption = (opt: OptionKey) => {
    const prev = a.selected
    const changes = prev && prev !== opt ? a.answerChanges + 1 : a.answerChanges
    updateAttempt(index, { selected: opt, answerChanges: changes })
  }

  const onPickConfidence = (level: ConfidenceLevel) => {
    updateAttempt(index, { confidence: level })
  }

  const submitCurrent = useCallback(
    async (advance: boolean) => {
      if (!current) return
      const tNow = Math.floor((Date.now() - questionStartRef.current) / 1000)
      const totalTime = a.timeSpent + tNow
      questionStartRef.current = Date.now()

      // Mark submitted locally so review state updates immediately
      const isCorrect =
        a.selected !== null && a.selected === current.correctOption

      updateAttempt(index, {
        timeSpent: totalTime,
        submitted: a.selected !== null,
        isCorrect: a.selected !== null ? isCorrect : null,
      })

      // Persist
      start(async () => {
        const res = await submitAnswerAction({
          sessionId: summary.id,
          questionId: current.id,
          position: index,
          selectedOption: a.selected,
          timeSpentSeconds: totalTime,
          confidence: a.confidence,
          answerChanges: a.answerChanges,
          flagged: a.flagged,
        })
        if (!res.ok) {
          toast.error(res.error)
          return
        }
        if (advance) {
          if (index < total - 1) setIndex(index + 1)
          else setConfirmFinish(true)
        }
      })
    },
    [a, current, index, summary.id, total],
  )

  const goNext = useCallback(() => {
    if (a.selected !== null && !a.submitted) {
      void submitCurrent(true)
      return
    }
    if (index < total - 1) setIndex(index + 1)
    else setConfirmFinish(true)
  }, [a, index, total, submitCurrent])

  const goPrev = useCallback(() => {
    if (index > 0) setIndex(index - 1)
  }, [index])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.target instanceof HTMLTextAreaElement) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (["1", "2", "3", "4"].includes(e.key)) {
        const opt = OPTION_KEYS[Number.parseInt(e.key, 10) - 1]
        onPickOption(opt)
      }
      if (e.key === "ArrowRight") goNext()
      if (e.key === "ArrowLeft") goPrev()
      if (e.key.toLowerCase() === "f") flagToggle()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, a])

  async function pause() {
    const tNow = Math.floor((Date.now() - questionStartRef.current) / 1000)
    updateAttempt(index, { timeSpent: a.timeSpent + tNow })
    questionStartRef.current = Date.now()
    if (a.selected !== null && !a.submitted) {
      await submitAnswerAction({
        sessionId: summary.id,
        questionId: current.id,
        position: index,
        selectedOption: a.selected,
        timeSpentSeconds: a.timeSpent + tNow,
        confidence: a.confidence,
        answerChanges: a.answerChanges,
        flagged: a.flagged,
      })
    }
    await pauseSessionAction(summary.id, elapsed)
    toast.success("Session paused. Resume from the quiz hub anytime.")
    router.push("/dashboard/quiz")
  }

  async function finish(autoTimeout = false) {
    // Submit current question if it has a selection but isn't submitted yet
    if (current && a.selected !== null && !a.submitted) {
      const tNow = Math.floor((Date.now() - questionStartRef.current) / 1000)
      await submitAnswerAction({
        sessionId: summary.id,
        questionId: current.id,
        position: index,
        selectedOption: a.selected,
        timeSpentSeconds: a.timeSpent + tNow,
        confidence: a.confidence,
        answerChanges: a.answerChanges,
        flagged: a.flagged,
      })
    }
    await completeSessionAction(summary.id, elapsed)
    if (autoTimeout) toast.success("Time's up — submitting…")
    router.push(`/dashboard/quiz/${summary.id}/review`)
  }

  const answeredCount = attempts.filter((x) => x.submitted).length
  const flaggedCount = attempts.filter((x) => x.flagged).length

  if (!current) {
    return (
      <div className="px-4 py-10 text-center text-sm text-muted-foreground">
        This session has no questions.
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pb-20 pt-3 sm:px-6">
      {/* Top bar */}
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {summary.mode.replace("_", " ")} · Q {index + 1} of {total}
          </div>
          <h1 className="truncate font-display text-lg font-semibold sm:text-xl">
            {summary.title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Clock seconds={remainingSeconds ?? elapsed} reverse={!!remainingSeconds} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmExit(true)}
            className="gap-1.5"
          >
            <Pause className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Pause</span>
          </Button>
        </div>
      </header>

      {/* Progress bar */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          <span>
            {answeredCount}/{total} answered
          </span>
          <span>{flaggedCount} flagged</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary/60">
          <div
            className="h-full"
            style={{
              width: `${total === 0 ? 0 : (answeredCount / total) * 100}%`,
              background:
                "linear-gradient(90deg, rgba(0,229,255,0.6), rgba(0,229,255,1))",
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_240px]">
        {/* Question card */}
        <Card className="glass border-border/40 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span>
              {current.subjectName ? `${current.subjectName} · ` : ""}
              {current.topicName ?? ""}
            </span>
            <div className="flex items-center gap-2">
              <DifficultyDots level={current.difficulty} />
              {current.isPyq && (
                <span
                  className="rounded-full px-2 py-0.5 font-mono text-[10px] tracking-widest"
                  style={{
                    background: "rgba(255, 201, 71, 0.15)",
                    color: "#ffc947",
                    border: "1px solid rgba(255, 201, 71, 0.35)",
                  }}
                >
                  PYQ {current.pyqYear ?? ""}
                </span>
              )}
              <button
                type="button"
                onClick={flagToggle}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] transition-colors",
                  a.flagged
                    ? "border-amber-400/60 bg-amber-400/10 text-amber-300"
                    : "border-border/60 text-muted-foreground hover:bg-secondary/40",
                )}
                aria-pressed={a.flagged}
                aria-label={a.flagged ? "Unflag question" : "Flag question for review"}
              >
                <Flag className="h-3 w-3" />
                {a.flagged ? "Flagged" : "Flag"}
              </button>
            </div>
          </div>

          <p className="mt-4 text-pretty text-base leading-relaxed sm:text-lg">
            {current.body}
          </p>

          <ul className="mt-5 flex flex-col gap-2.5">
            {OPTION_KEYS.map((opt) => {
              const isSelected = a.selected === opt
              return (
                <li key={opt}>
                  <button
                    type="button"
                    onClick={() => onPickOption(opt)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all sm:p-4",
                      isSelected
                        ? "border-[#00e5ff]/70 bg-[#00e5ff]/10"
                        : "border-border/60 hover:border-border hover:bg-secondary/40",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold",
                        isSelected
                          ? "bg-[#00e5ff] text-[#03121a]"
                          : "border border-border/60 text-muted-foreground",
                      )}
                    >
                      {opt}
                    </span>
                    <span className="text-sm text-pretty leading-relaxed">
                      {current.options[opt]}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* Confidence */}
          <div className="mt-5 flex flex-col gap-2">
            <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Confidence (optional)
            </div>
            <div className="flex flex-wrap gap-2">
              {(["low", "medium", "high"] as ConfidenceLevel[]).map((c) => {
                const meta = CONFIDENCE_META[c]
                const active = a.confidence === c
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onPickConfidence(c)}
                    className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs transition-colors"
                    style={{
                      borderColor: active ? meta.color : "var(--border)",
                      background: active ? `${meta.color}1a` : "transparent",
                      color: active ? meta.color : "inherit",
                    }}
                    aria-pressed={active}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: meta.color }}
                      aria-hidden
                    />
                    {meta.label}
                    <span className="hidden text-muted-foreground sm:inline">
                      · {meta.description}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Nav */}
          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={goPrev}
              disabled={index === 0 || pending}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>

            <div className="hidden font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:block">
              <kbd className="rounded border border-border/60 px-1.5">1</kbd>–
              <kbd className="rounded border border-border/60 px-1.5">4</kbd> to
              answer · <kbd className="rounded border border-border/60 px-1.5">→</kbd>{" "}
              next ·{" "}
              <kbd className="rounded border border-border/60 px-1.5">F</kbd> flag
            </div>

            {index < total - 1 ? (
              <Button
                size="sm"
                onClick={goNext}
                disabled={pending}
                className="bg-[#00e5ff] text-[#03121a] hover:bg-[#00e5ff]/90"
              >
                {pending ? <Spinner className="mr-1 h-4 w-4" /> : null}
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  void submitCurrent(false)
                  setConfirmFinish(true)
                }}
                disabled={pending}
                className="bg-[#3ddc97] text-[#03121a] hover:bg-[#3ddc97]/90"
              >
                {pending ? <Spinner className="mr-1 h-4 w-4" /> : null}
                Finish
              </Button>
            )}
          </div>
        </Card>

        {/* Sidebar — question palette */}
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <Card className="glass border-border/40 p-3">
            <div className="px-1 pb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Question palette
            </div>
            <div className="grid grid-cols-6 gap-1.5 lg:grid-cols-5">
              {attempts.map((x, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to question ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    "relative flex h-8 items-center justify-center rounded-md border font-mono text-[11px] tabular-nums transition-colors",
                    i === index
                      ? "border-[#00e5ff] bg-[#00e5ff]/15 text-[#00e5ff]"
                      : x.submitted
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : x.selected
                          ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                          : "border-border/60 text-muted-foreground hover:bg-secondary/40",
                  )}
                >
                  {i + 1}
                  {x.flagged && (
                    <span
                      aria-hidden
                      className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-1.5 px-1 pb-1 text-[11px] text-muted-foreground">
              <Legend dot="#00e5ff" label="Current" />
              <Legend dot="#3ddc97" label="Answered" />
              <Legend dot="#ffc947" label="Selected, not submitted" />
              <Legend dot="#ff6b6b" label="Flagged" />
            </div>
          </Card>
        </aside>
      </div>

      {/* Pause confirm */}
      <AlertDialog open={confirmExit} onOpenChange={setConfirmExit}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pause this session?</AlertDialogTitle>
            <AlertDialogDescription>
              Your progress, timer, and selected answers are saved. You can resume
              from the quiz hub.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep going</AlertDialogCancel>
            <AlertDialogAction onClick={pause}>Pause &amp; exit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Finish confirm */}
      <AlertDialog open={confirmFinish} onOpenChange={setConfirmFinish}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit this session?</AlertDialogTitle>
            <AlertDialogDescription>
              You answered {answeredCount} of {total} questions. Unanswered
              questions count as skipped. You'll go straight to the review screen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Back to quiz</AlertDialogCancel>
            <AlertDialogAction onClick={() => finish(false)}>
              Submit &amp; review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function Clock({ seconds, reverse }: { seconds: number; reverse: boolean }) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  const danger = reverse && seconds <= 60
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-sm tabular-nums",
        danger
          ? "border-red-500/60 bg-red-500/10 text-red-300"
          : "border-border/60 text-foreground",
      )}
      role="timer"
      aria-live={danger ? "assertive" : "polite"}
    >
      <TimerIcon className="h-3.5 w-3.5" />
      {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </div>
  )
}

function DifficultyDots({ level }: { level: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`Difficulty level ${level} of 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full"
          style={{
            background: i < level ? "#00e5ff" : "rgba(255,255,255,0.18)",
          }}
        />
      ))}
    </span>
  )
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: dot }}
        aria-hidden
      />
      {label}
    </div>
  )
}
