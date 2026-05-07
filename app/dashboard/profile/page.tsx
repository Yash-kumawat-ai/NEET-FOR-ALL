import { User } from "lucide-react"
import { PhasePreview } from "@/components/dashboard/phase-preview"

export const metadata = {
  title: "Profile · NEET Lab",
  description:
    "Your aspirant profile, target exam, streak history, and preferences — coming in Phase 9.",
}

export default function ProfilePage() {
  return (
    <PhasePreview
      phase="Phase 9 · Aspirant Profile"
      title="One profile that follows you from Class 11 to NEET"
      description="Lock your target year, track your full streak history, customise study hours and difficulty preferences, and export progress reports for parents and mentors."
      icon={User}
      accent="#00e5ff"
      highlights={[
        {
          label: "Target exam",
          detail:
            "Pick NEET 2026 or 2027 — the planner reshapes around your timeline.",
        },
        {
          label: "Study window",
          detail:
            "Set daily availability so the planner respects your school and coaching hours.",
        },
        {
          label: "Progress export",
          detail:
            "Generate a weekly PDF report covering accuracy, mastery, and time on task.",
        },
      ]}
    />
  )
}
