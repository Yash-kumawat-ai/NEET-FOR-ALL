import { Brain } from "lucide-react"
import { PhasePreview } from "@/components/dashboard/phase-preview"

export const metadata = {
  title: "Quizzes · NEET Lab",
  description:
    "PYQ-backed quizzes, mock tests, and adaptive practice arriving in Phase 4 of NEET Lab.",
}

export default function QuizPage() {
  return (
    <PhasePreview
      phase="Phase 4 · Practice Engine"
      title="Quizzes built on every NEET PYQ since 2013"
      description="Quick quizzes, topic drills, and full-length mocks — all wired into the same knowledge graph so every wrong answer becomes a revision card and a planner adjustment."
      icon={Brain}
      accent="#ffc947"
      highlights={[
        {
          label: "Quick quiz",
          detail:
            "10-question warmups generated from your weakest sub-topics in under a minute.",
        },
        {
          label: "Mock test",
          detail:
            "180-question, 3h 20m simulated NEET papers with section-wise analytics.",
        },
        {
          label: "PYQ filters",
          detail:
            "Slice questions by year, chapter, difficulty, or NCERT line reference.",
        },
      ]}
    />
  )
}
