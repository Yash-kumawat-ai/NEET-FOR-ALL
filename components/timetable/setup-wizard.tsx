"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Sparkles, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { generateTimetableAction } from "@/app/dashboard/timetable/actions"

interface SetupWizardProps {
  defaultHours?: number
  defaultWeakSubjects?: string[]
  defaultExamDate?: string
}

const SUBJECTS = [
  { slug: "physics", label: "Physics", color: "#00e5ff" },
  { slug: "chemistry", label: "Chemistry", color: "#ffc947" },
  { slug: "biology", label: "Biology", color: "#00ff88" },
]

const STEPS = [
  { num: 1, label: "Study window" },
  { num: 2, label: "Focus areas" },
  { num: 3, label: "Exam date" },
  { num: 4, label: "Review & generate" },
]

export function SetupWizard({
  defaultHours = 6,
  defaultWeakSubjects = [],
  defaultExamDate = "2026-05-01",
}: SetupWizardProps) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [hours, setHours] = useState(defaultHours)
  const [weakSubjects, setWeakSubjects] = useState<string[]>(defaultWeakSubjects)
  const [examDate, setExamDate] = useState(defaultExamDate)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generationPhase, setGenerationPhase] = useState<
    "idle" | "fetching-intelligence" | "analyzing" | "building-blocks" | "persisting" | "complete"
  >("idle")

  const toggleSubject = (slug: string) => {
    setWeakSubjects((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    )
  }

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    
    try {
      setGenerationPhase("fetching-intelligence")
      await new Promise((r) => setTimeout(r, 800)) // Simulate phase timing

      setGenerationPhase("analyzing")
      await new Promise((r) => setTimeout(r, 600))

      setGenerationPhase("building-blocks")
      const result = await generateTimetableAction(hours, weakSubjects, examDate)
      
      if (result.error) {
        setError(result.error)
        setLoading(false)
        return
      }

      setGenerationPhase("persisting")
      await new Promise((r) => setTimeout(r, 400))

      setGenerationPhase("complete")
      await new Promise((r) => setTimeout(r, 500))
      
      router.push("/dashboard/timetable")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed")
      setLoading(false)
    }
  }

  const phaseMessages = {
    idle: "",
    "fetching-intelligence": "Fetching your performance intelligence…",
    "analyzing": "Analyzing urgency, retention, and confidence…",
    "building-blocks": "Building adaptive study blocks…",
    "persisting": "Saving your personalized schedule…",
    "complete": "Timetable ready!",
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        {STEPS.map((s) => (
          <div key={s.num} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-colors",
                step > s.num
                  ? "bg-[#00e5ff] text-[#03121a]"
                  : step === s.num
                  ? "border border-[#00e5ff] bg-[#00e5ff]/10 text-[#00e5ff]"
                  : "border border-border/40 bg-card/40 text-muted-foreground",
              )}
            >
              {s.num}
            </div>
            <span
              className={cn(
                "hidden text-xs font-medium sm:inline",
                step === s.num ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="font-display text-xl font-semibold">Your study window</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              How many hours can you study each day, consistently?
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex items-end gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Daily hours
                </span>
                <span
                  className="font-display text-5xl font-bold"
                  style={{ color: "#00e5ff" }}
                >
                  {hours}h
                </span>
              </div>
              <input
                type="range"
                min={4}
                max={10}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(parseFloat(e.target.value))}
                className="flex-1 accent-[#00e5ff]"
              />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
              <span>4h — light</span>
              <span>7h — balanced</span>
              <span>10h — intensive</span>
            </div>
          </div>
          <button
            onClick={() => setStep(2)}
            className="inline-flex h-10 items-center justify-center rounded-md bg-[#00e5ff] px-6 text-sm font-medium text-[#03121a] transition-colors hover:bg-[#00e5ff]/90"
          >
            Next
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="font-display text-xl font-semibold">Focus areas</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Which subjects need extra attention? (optional)
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {SUBJECTS.map((s) => (
              <button
                key={s.slug}
                onClick={() => toggleSubject(s.slug)}
                className={cn(
                  "flex items-center justify-between rounded-xl border p-4 transition-all",
                  weakSubjects.includes(s.slug)
                    ? "border-[#00e5ff]/40 bg-[#00e5ff]/5"
                    : "border-border/50 bg-card/40 hover:border-border/80",
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg font-mono text-[10px] font-bold uppercase"
                    style={{
                      background: `${s.color}1f`,
                      color: s.color,
                      border: `1px solid ${s.color}33`,
                    }}
                  >
                    {s.slug.slice(0, 3)}
                  </div>
                  <span className="font-medium">{s.label}</span>
                </div>
                <div
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded border transition-colors",
                    weakSubjects.includes(s.slug)
                      ? "border-[#00e5ff] bg-[#00e5ff]"
                      : "border-border/40",
                  )}
                >
                  {weakSubjects.includes(s.slug) && (
                    <svg className="h-3 w-3 text-[#03121a]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="inline-flex h-10 items-center justify-center rounded-md border border-border/40 px-6 text-sm font-medium transition-colors hover:bg-secondary/60"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="inline-flex h-10 items-center justify-center rounded-md bg-[#00e5ff] px-6 text-sm font-medium text-[#03121a] transition-colors hover:bg-[#00e5ff]/90"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="font-display text-xl font-semibold">Exam date</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your schedule adapts as this date approaches
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Target exam
              </span>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="rounded-lg border border-border/50 bg-card/40 px-4 py-3 font-mono text-sm text-foreground outline-none transition-colors focus:border-[#00e5ff]/50"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "NEET 2026", value: "2026-05-01" },
                { label: "+3 months", value: new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0] },
                { label: "+6 months", value: new Date(Date.now() + 180 * 86400000).toISOString().split("T")[0] },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setExamDate(opt.value)}
                  className={cn(
                    "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
                    examDate === opt.value
                      ? "border-[#00e5ff] bg-[#00e5ff]/10 text-[#00e5ff]"
                      : "border-border/40 text-muted-foreground hover:bg-secondary/40",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="inline-flex h-10 items-center justify-center rounded-md border border-border/40 px-6 text-sm font-medium transition-colors hover:bg-secondary/60"
            >
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="inline-flex h-10 items-center justify-center rounded-md bg-[#00e5ff] px-6 text-sm font-medium text-[#03121a] transition-colors hover:bg-[#00e5ff]/90"
            >
              Review
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="font-display text-xl font-semibold">Review &amp; generate</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your adaptive timetable will be ready in seconds
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-border/50 bg-card/40 p-5">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Daily study hours</span>
              <span className="font-mono text-sm font-medium">{hours}h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Focus subjects</span>
              <span className="font-mono text-sm font-medium">
                {weakSubjects.length > 0 ? weakSubjects.join(", ") : "All subjects"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Exam date</span>
              <span className="font-mono text-sm font-medium">{examDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Intensity</span>
              <span className="font-mono text-sm font-medium text-[#00e5ff]">Adaptive</span>
            </div>
          </div>

          {loading && (
            <div className="flex flex-col gap-3 rounded-xl border border-[#00e5ff]/30 bg-[#00e5ff]/5 p-4">
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin text-[#00e5ff]" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span className="text-sm font-medium text-[#00e5ff]">{phaseMessages[generationPhase]}</span>
              </div>
              <div className="flex gap-1">
                {(["fetching-intelligence", "analyzing", "building-blocks", "persisting", "complete"] as const).map((p) => (
                  <div
                    key={p}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-colors",
                      generationPhase === "complete" || (
                        ["fetching-intelligence", "analyzing", "building-blocks", "persisting", "complete"].indexOf(generationPhase) >=
                        ["fetching-intelligence", "analyzing", "building-blocks", "persisting", "complete"].indexOf(p)
                      )
                        ? "bg-[#00e5ff]"
                        : "bg-border/30"
                    )}
                  />
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="flex gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-red-500">Generation failed</span>
                <p className="text-xs text-red-500/80">{error}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => setStep(3)}
              disabled={loading}
              className="inline-flex h-10 items-center justify-center rounded-md border border-border/40 px-6 text-sm font-medium transition-colors hover:bg-secondary/60 disabled:opacity-50"
            >
              Back
            </button>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#00e5ff] px-6 text-sm font-medium text-[#03121a] transition-colors hover:bg-[#00e5ff]/90 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  {generationPhase === "complete" ? "Redirecting…" : "Generating…"}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate timetable
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
