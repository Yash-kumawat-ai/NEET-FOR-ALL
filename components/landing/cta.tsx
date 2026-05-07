import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Countdown } from "./countdown"

export function CTA() {
  return (
    <section className="relative flex w-full justify-center px-4 py-16 sm:px-6 sm:py-24">
      <div className="glass-strong relative flex w-full max-w-5xl flex-col items-center gap-7 overflow-hidden rounded-2xl px-5 py-12 text-center sm:px-10 sm:py-16">
        {/* Decorative cyan halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-32 h-64 bg-[radial-gradient(circle_at_50%_0%,rgba(0,229,255,0.18),transparent_60%)]"
        />

        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
          Ready when you are
        </span>
        <h2 className="font-display text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          Start your NEET 2026 lab today.
        </h2>
        <p className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
          14 days free. No card required. The students who started 90 days
          earlier scored an average of 47 marks higher.
        </p>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="h-12 bg-[#00e5ff] px-7 font-medium text-[#03121a] hover:bg-[#00e5ff]/90 glow-cyan"
          >
            <Link href="/auth/sign-up">
              Start free trial
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="lg"
            className="h-12 px-5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Link href="#pricing">See pricing</Link>
          </Button>
        </div>

        <Countdown />
      </div>
    </section>
  )
}
