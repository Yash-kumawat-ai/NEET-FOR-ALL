"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function saveOnboardingAction(input: {
  target_exam: string
  daily_study_hours: number
  focus_subjects: string[]
  onboarding_complete: boolean
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, error: "Not authenticated" }
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      target_exam: input.target_exam,
      daily_study_hours: input.daily_study_hours,
      focus_subjects: input.focus_subjects,
      onboarding_complete: input.onboarding_complete,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath("/dashboard")
  return { ok: true }
}