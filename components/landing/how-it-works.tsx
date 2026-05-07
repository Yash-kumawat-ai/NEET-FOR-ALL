const steps = [
  {
    n: "01",
    title: "Set your exam date & weak subjects",
    description:
      "5-step onboarding. Tell us when you're sitting NEET, how many hours you can study, and where you're struggling.",
  },
  {
    n: "02",
    title: "Get an AI-tuned daily plan",
    description:
      "We break the syllabus into a day-by-day schedule that respects your hours, prioritizes weak areas, and bakes in revision days.",
  },
  {
    n: "03",
    title: "Practice with the PYQ engine",
    description:
      "Topic practice, high-yield flash, NTA-style mock tests. Every question tagged by year, chapter, and difficulty.",
  },
  {
    n: "04",
    title: "Watch your score prediction climb",
    description:
      "Weekly AI lab report. Real percentile estimates. Adaptive quizzes that ramp difficulty as you improve.",
  },
]

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative flex w-full justify-center px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="flex w-full max-w-6xl flex-col gap-10">
        <div className="flex max-w-2xl flex-col gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            Workflow
          </span>
          <h2 className="font-display text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            From overwhelmed to on-track in four steps.
          </h2>
        </div>

        <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border/40 bg-border/40 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li
              key={step.n}
              className="flex flex-col gap-3 bg-card/80 p-6 backdrop-blur"
            >
              <span className="font-mono text-xs font-semibold text-[#00e5ff]">
                {step.n}
              </span>
              <h3 className="font-display text-base font-semibold leading-tight text-foreground">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
