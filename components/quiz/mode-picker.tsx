import Link from "next/link"
import { Card } from "@/components/ui/card"
import {
  Atom,
  BookOpenCheck,
  Brain,
  Layers,
  Target,
  Timer,
} from "lucide-react"
import type { QuizMode } from "@/lib/quiz/types"

type ModeDef = {
  mode: QuizMode
  title: string
  blurb: string
  icon: React.ReactNode
  accent: string
  primary?: boolean
  defaults: { count: number; durationSeconds: number | null }
}

const MODES: ModeDef[] = [
  {
    mode: "adaptive",
    title: "Adaptive",
    blurb:
      "Difficulty rebalances after every answer. Calibrates to your level in 5 questions.",
    icon: <Brain className="h-5 w-5" />,
    accent: "#00e5ff",
    primary: true,
    defaults: { count: 15, durationSeconds: null },
  },
  {
    mode: "topic",
    title: "Topic practice",
    blurb:
      "Drill a single topic. Pick from the syllabus, set count, build mastery.",
    icon: <Target className="h-5 w-5" />,
    accent: "#3ddc97",
    primary: true,
    defaults: { count: 10, durationSeconds: null },
  },
  {
    mode: "full_mock",
    title: "Full NEET mock",
    blurb:
      "180 questions, 200 minutes — exact NEET pattern. Save as you go, resume anytime.",
    icon: <Layers className="h-5 w-5" />,
    accent: "#ffc947",
    primary: true,
    defaults: { count: 180, durationSeconds: 200 * 60 },
  },
  {
    mode: "timed",
    title: "Timed sprint",
    blurb:
      "Mixed bag, on the clock. Trains exam pacing without committing to a full mock.",
    icon: <Timer className="h-5 w-5" />,
    accent: "#ff6b6b",
    defaults: { count: 25, durationSeconds: 30 * 60 },
  },
  {
    mode: "chapter",
    title: "Chapter test",
    blurb:
      "Whole-chapter coverage. Useful right after you finish learning a chapter.",
    icon: <BookOpenCheck className="h-5 w-5" />,
    accent: "#a78bfa",
    defaults: { count: 20, durationSeconds: null },
  },
  {
    mode: "subject",
    title: "Subject test",
    blurb:
      "All chapters of a subject. Best for end-of-month revision checkpoints.",
    icon: <Atom className="h-5 w-5" />,
    accent: "#8ed6ff",
    defaults: { count: 45, durationSeconds: 60 * 60 },
  },
]

export function ModePicker() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {MODES.map((m) => (
        <Link
          key={m.mode}
          href={`/dashboard/quiz/new?mode=${m.mode}`}
          className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          style={{ borderRadius: "var(--radius)" }}
        >
          <Card
            className="glass relative h-full overflow-hidden border-border/40 p-5 transition-all hover:border-border hover:bg-secondary/40"
            style={{ borderRadius: "var(--radius)" }}
          >
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-px"
              style={{
                background: `linear-gradient(90deg, transparent, ${m.accent}99, transparent)`,
              }}
            />
            <div
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
              style={{
                background: `${m.accent}1a`,
                color: m.accent,
                border: `1px solid ${m.accent}33`,
              }}
            >
              {m.icon}
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold tracking-tight">
                {m.title}
              </h3>
              {m.primary && (
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Recommended
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{m.blurb}</p>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                <span>{m.defaults.count} Qs</span>
                {m.defaults.durationSeconds ? (
                  <>
                    <span className="opacity-50">·</span>
                    <span>{Math.round(m.defaults.durationSeconds / 60)} min</span>
                  </>
                ) : (
                  <>
                    <span className="opacity-50">·</span>
                    <span>untimed</span>
                  </>
                )}
              </div>
              <span
                className="text-xs font-medium transition-transform group-hover:translate-x-0.5"
                style={{ color: m.accent }}
              >
                Start →
              </span>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
