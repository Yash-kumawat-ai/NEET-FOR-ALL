import { Quote } from "lucide-react"

const testimonials = [
  {
    quote:
      "The PYQ engine is unreal. I stopped wasting time on chapters that barely show up in NEET and focused on the high-yield stuff. Mocks went from 480 to 612 in 4 months.",
    name: "Aanya S.",
    role: "Aspirant, Delhi",
    metric: { from: "480", to: "612", label: "mock score" },
  },
  {
    quote:
      "Honestly the daily plan is the only reason I didn't burn out. It just tells me what to do next. No more 30-tab open spreadsheets.",
    name: "Rohan M.",
    role: "Aspirant, Pune",
    metric: { from: "—", to: "94 days", label: "study streak" },
  },
  {
    quote:
      "The AI doubt solver explained electrochemistry in a way my coaching never did. I take a photo of the question and it walks me through it.",
    name: "Priya R.",
    role: "Aspirant, Hyderabad",
    metric: { from: "41%", to: "78%", label: "Chemistry accuracy" },
  },
]

export function Testimonials() {
  return (
    <section
      id="reviews"
      className="relative flex w-full justify-center px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="flex w-full max-w-6xl flex-col gap-10">
        <div className="flex max-w-2xl flex-col gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            Specimens at work
          </span>
          <h2 className="font-display text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Real students. Real score jumps.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="glass lift flex flex-col gap-5 rounded-xl p-6"
            >
              <Quote
                className="h-6 w-6 text-[#00e5ff]/60"
                aria-hidden="true"
              />
              <blockquote className="text-sm leading-relaxed text-foreground/90">
                {t.quote}
              </blockquote>

              <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/60 px-3 py-2">
                <div className="flex flex-col">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t.metric.label}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-sm text-muted-foreground line-through">
                      {t.metric.from}
                    </span>
                    <span className="font-mono text-base font-semibold text-[#00ff88]">
                      → {t.metric.to}
                    </span>
                  </div>
                </div>
              </div>

              <figcaption className="mt-auto flex items-center gap-3 border-t border-border/40 pt-4">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#00e5ff]/30 to-[#7c3aed]/30 font-mono text-xs font-semibold text-foreground"
                  aria-hidden="true"
                >
                  {t.name.charAt(0)}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-sm font-medium text-foreground">
                    {t.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t.role}
                  </span>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
