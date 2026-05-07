import { RotateCcw } from "lucide-react"
import { PhasePreview } from "@/components/dashboard/phase-preview"

export const metadata = {
  title: "Revision Lab · NEET Lab",
  description:
    "Spaced-repetition revision sessions for weak topics arriving in Phase 6 of NEET Lab.",
}

export default function RevisionLabPage() {
  return (
    <PhasePreview
      phase="Phase 6 · Spaced Repetition"
      title="Revisit the right topic on the exact right day"
      description="The Revision Lab queues every topic you've ever touched and resurfaces it just before you'd forget — based on your mastery score, last-seen date, and historical accuracy."
      icon={RotateCcw}
      accent="#ff4d6d"
      highlights={[
        {
          label: "Mastery decay",
          detail:
            "Topics lose mastery over time; the queue refills before scores drop.",
        },
        {
          label: "Mixed sessions",
          detail:
            "Recall, practice, and re-read modes interleave inside one 25-minute block.",
        },
        {
          label: "Overdue triage",
          detail:
            "Long-overdue topics get short diagnostic quizzes before being re-scheduled.",
        },
      ]}
    />
  )
}
