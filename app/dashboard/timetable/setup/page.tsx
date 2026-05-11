import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"
import { SetupWizard } from "@/components/timetable/setup-wizard"

export const metadata = {
  title: "Setup Timetable · NEET Lab",
  description: "Configure your adaptive study timetable.",
}

export default function TimetableSetupPage() {
  return (
    <div className="flex min-h-svh flex-col p-6">
      <Link
        href="/dashboard/timetable"
        className="mb-6 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to timetable
      </Link>

      <div className="glass relative mx-auto w-full max-w-xl flex-1 flex-col overflow-hidden rounded-xl p-8 sm:p-12">
        <div className="mb-8 flex flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#00e5ff]/55 bg-[#00e5ff]/14 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-[#00e5ff]">
            <Sparkles className="h-4 w-4" />
            Adaptive Timetable
          </span>
          <h1 className="font-display text-3xl font-semibold">
            Build your personal study plan
          </h1>
          <p className="text-muted-foreground">
            Your timetable adapts daily — prioritising what you need most,
            tightening as NEET 2026 approaches. Let&apos;s set it up in 2 minutes.
          </p>
        </div>
        <SetupWizard />
      </div>
    </div>
  )
}
