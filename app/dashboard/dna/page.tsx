import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getNeetDna } from "@/lib/intelligence/neet-dna"
import { getCalibrationReport } from "@/lib/intelligence/confidence"
import { getSessionQualityReport } from "@/lib/intelligence/session-quality"
import { DnaProfile } from "@/components/dna/dna-profile"
import { InsufficientData } from "@/components/dna/insufficient-data"

export const metadata = {
  title: "NEET DNA — Cerebro NEET",
  description:
    "Your unique student fingerprint: subject affinity, mistake pattern, pace, and calibration.",
}

export default async function DnaPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const [dna, calibration, session] = await Promise.all([
    getNeetDna(user.id),
    getCalibrationReport(user.id),
    getSessionQualityReport(user.id),
  ])

  return (
    <div className="flex flex-col gap-6 px-4 pb-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Intelligence · Identity
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Your NEET DNA
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          A living fingerprint of how you learn — strongest subjects, dominant mistakes,
          pace, and calibration. Updates every time you take a quiz.
        </p>
      </header>

      {dna.insufficient_data ? (
        <InsufficientData attemptsNeeded={dna.attemptsNeeded} />
      ) : (
        <DnaProfile dna={dna} calibration={calibration} session={session} />
      )}
    </div>
  )
}
