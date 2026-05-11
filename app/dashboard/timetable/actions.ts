"use server"

import { revalidatePath } from "next/cache"
import { generateTimetable, completeBlock, skipBlock } from "@/lib/timetable/engine"
import type { BlockType } from "@/lib/timetable/types"

export async function generateTimetableAction(
  dailyHours: number,
  weakSubjects: string[],
  examDate: string,
) {
  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: "Unauthorized" }

  const blocks = await generateTimetable(user.id, dailyHours, weakSubjects, examDate)
  revalidatePath("/dashboard/timetable")
  return { blocks, error: null }
}

export async function completeBlockAction(blockId: string, actualMinutes: number) {
  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: "Unauthorized" }

  await completeBlock(user.id, blockId, actualMinutes)
  revalidatePath("/dashboard/timetable")
  return { error: null }
}

export async function skipBlockAction(blockId: string) {
  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: "Unauthorized" }

  await skipBlock(user.id, blockId)
  revalidatePath("/dashboard/timetable")
  return { error: null }
}
