import Link from "next/link"
import { Dna, ArrowRight } from "lucide-react"

export function InsufficientData({ attemptsNeeded }: { attemptsNeeded: number }) {
  return (
    <div className="glass flex flex-col items-center gap-4 rounded-xl px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#00e5ff]/10 text-[#00e5ff]">
        <Dna className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          Your DNA is still forming
        </h2>
        <p className="max-w-md text-sm text-muted-foreground">
          We need {attemptsNeeded} more attempts before we can paint a reliable
          fingerprint. Run a few practice sessions and check back.
        </p>
      </div>
      <Link
        href="/dashboard/quiz"
        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00e5ff] px-4 text-xs font-medium text-[#03121a] transition-opacity hover:opacity-90"
      >
        Start a practice session
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  )
}
