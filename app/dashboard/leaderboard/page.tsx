import { Trophy } from "lucide-react"
import { PhasePreview } from "@/components/dashboard/phase-preview"

export const metadata = {
  title: "Leaderboard · NEET Lab",
  description:
    "Cohort leaderboards, streak rankings, and study circles coming in Phase 8 of NEET Lab.",
}

export default function LeaderboardPage() {
  return (
    <PhasePreview
      phase="Phase 8 · Social Layer"
      title="Compete with your batch, not random aspirants"
      description="Opt into class, school, or city-level cohorts to see how your XP, streaks, and mock scores stack up — without exposing your real-time activity to anyone you haven't added."
      icon={Trophy}
      accent="#ffc947"
      highlights={[
        {
          label: "Cohort rankings",
          detail:
            "Filter by city, school, or invite-only study circles you create.",
        },
        {
          label: "Streak board",
          detail:
            "Recognise consistency, not just raw hours — longest active streaks lead.",
        },
        {
          label: "Privacy first",
          detail:
            "Opt-in only; you choose which metrics are visible per cohort.",
        },
      ]}
    />
  )
}
