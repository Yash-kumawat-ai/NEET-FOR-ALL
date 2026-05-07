import { CalendarDays } from "lucide-react"
import { PhasePreview } from "@/components/dashboard/phase-preview"

export const metadata = {
  title: "Timetable · NEET Lab",
  description:
    "Adaptive daily and weekly study plan generator coming in Phase 3 of NEET Lab.",
}

export default function TimetablePage() {
  return (
    <PhasePreview
      phase="Phase 3 · Adaptive Planner"
      title="Your timetable, regenerated every morning"
      description="The Lab will generate a personalised daily and weekly study plan that balances new topics, revisions, and weak-area drilling — all anchored to your target exam date."
      icon={CalendarDays}
      accent="#00e5ff"
      highlights={[
        {
          label: "Smart blocks",
          detail:
            "60-90 minute focus sessions auto-stacked with breaks and active recall.",
        },
        {
          label: "Weak-area weighting",
          detail:
            "Lower-mastery topics surface more often until your accuracy stabilises.",
        },
        {
          label: "Exam countdown",
          detail:
            "Plans tighten as your test date nears, switching from learning to mock cycles.",
        },
      ]}
    />
  )
}
