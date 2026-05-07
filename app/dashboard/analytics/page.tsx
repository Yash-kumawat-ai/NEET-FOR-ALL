import { LineChart } from "lucide-react"
import { PhasePreview } from "@/components/dashboard/phase-preview"

export const metadata = {
  title: "Analytics · NEET Lab",
  description:
    "Deep performance analytics across subjects, chapters, and PYQ history coming in Phase 7.",
}

export default function AnalyticsPage() {
  return (
    <PhasePreview
      phase="Phase 7 · Insight Engine"
      title="See exactly where your NEET score is leaking marks"
      description="Subject-, chapter-, and topic-level analytics correlate your accuracy, time-per-question, and revision habits — surfacing the smallest tweaks that move your score most."
      icon={LineChart}
      accent="#7c3aed"
      highlights={[
        {
          label: "Predicted score",
          detail:
            "A live NEET score band based on your last 30 days of practice and mocks.",
        },
        {
          label: "Time-per-question",
          detail:
            "Spot the sub-topics where you're accurate but too slow — or fast but careless.",
        },
        {
          label: "Topic heatmap",
          detail:
            "Whole-syllabus heatmap pinpointing weak chapters across all 3 subjects.",
        },
      ]}
    />
  )
}
