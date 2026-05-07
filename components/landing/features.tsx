import {
  CalendarRange,
  FlaskConical,
  Brain,
  GitFork,
  RotateCcw,
  Sparkles,
} from "lucide-react"

const features = [
  {
    icon: CalendarRange,
    title: "Smart AI Timetable",
    description:
      "Tells you exactly what to study today. Reschedules itself when you skip a day, fall behind, or finish early.",
    accent: "#00e5ff",
  },
  {
    icon: FlaskConical,
    title: "PYQ Intelligence Engine",
    description:
      "17,000+ previous-year questions tagged by chapter, topic, and frequency. Practice only what's high-yield.",
    accent: "#ffc947",
  },
  {
    icon: Brain,
    title: "Adaptive Quizzes",
    description:
      "After 50 questions we know your weak sub-topics. Quizzes auto-weight 70/30 toward the gaps that matter.",
    accent: "#00e5ff",
  },
  {
    icon: GitFork,
    title: "Syllabus Tracker",
    description:
      "Full NEET 2026 syllabus as a searchable tree. Filter by class, difficulty, weightage, or status.",
    accent: "#00ff88",
  },
  {
    icon: RotateCcw,
    title: "Spaced Revision Lab",
    description:
      "SM-2 algorithm schedules every completed topic for review at day 3, 7, 14, and 30 — automatically.",
    accent: "#ffc947",
  },
  {
    icon: Sparkles,
    title: "AI Doubt Solver",
    description:
      "Stuck on a concept? Type or photograph it. Get an NCERT-aligned step-by-step in seconds.",
    accent: "#7c3aed",
  },
]

export function Features() {
  return (
    <section
      id="features"
      className="relative flex w-full justify-center px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="flex w-full max-w-6xl flex-col gap-10">
        <div className="flex max-w-2xl flex-col gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            Core instruments
          </span>
          <h2 className="font-display text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to crack NEET, calmly.
          </h2>
          <p className="text-pretty text-muted-foreground">
            Six tools, one workspace. Designed to replace your timetable
            spreadsheet, your PYQ booklet, your revision flashcards, and the
            anxiety of not knowing what to do next.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <article
                key={feature.title}
                className="glass lift group flex flex-col gap-4 rounded-xl p-6"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-lg border"
                  style={{
                    borderColor: `${feature.accent}40`,
                    background: `${feature.accent}12`,
                  }}
                  aria-hidden="true"
                >
                  <Icon
                    className="h-5 w-5"
                    style={{ color: feature.accent }}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
