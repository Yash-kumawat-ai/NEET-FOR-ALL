import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Countdown } from "./countdown"

const stats = [
  { value: "17,000+", label: "Tagged PYQs" },
  { value: "97", label: "NCERT chapters" },
  { value: "11", label: "AI study tools" },
]

export function Hero() {
  return (
    <section className="relative flex w-full justify-center px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
      <div className="flex w-full max-w-6xl flex-col items-center gap-10 text-center">
        {/* Eyebrow chip */}
        <div className="glass inline-flex items-center gap-2 rounded-full px-3 py-1">
          <Sparkles className="h-3.5 w-3.5 text-[#7c3aed]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            AI-tuned for NEET 2026
          </span>
        </div>

        {/* Headline */}
        <div className="flex max-w-3xl flex-col gap-5">
          <h1 className="font-display text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            Your personal{" "}
            <span className="relative whitespace-nowrap text-[#00e5ff]">
              NEET lab
              <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-[#00e5ff] via-[#00e5ff]/60 to-transparent" />
            </span>
            .
          </h1>
          <p className="text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            An AI-tuned daily timetable, a PYQ intelligence engine that learns
            from 17,000+ tagged questions, adaptive mock tests, and a syllabus
            tracker that actually adjusts to you. One calm, distraction-free
            workspace.
          </p>
        </div>

        {/* CTAs */}
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="h-12 bg-[#00e5ff] px-6 font-medium text-[#03121a] hover:bg-[#00e5ff]/90 glow-cyan"
          >
            <Link href="/auth/sign-up">
              Start free trial
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="h-12 px-5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Link href="#features">Explore features</Link>
          </Button>
        </div>

        {/* Countdown */}
        <Countdown />

        {/* Stats row */}
        <dl className="grid w-full max-w-xl grid-cols-3 divide-x divide-border/60 rounded-xl border border-border/40 py-3 sm:py-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-0.5 px-2 sm:px-4"
            >
              <dt className="font-mono text-lg font-semibold text-foreground sm:text-xl">
                {stat.value}
              </dt>
              <dd className="text-[10px] uppercase tracking-wider text-muted-foreground sm:text-xs">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
