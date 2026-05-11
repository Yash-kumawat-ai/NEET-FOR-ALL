import { createClient } from "@/lib/supabase/server"
import type { UrgencyTopic } from "./types"

export type SnapshotKind =
  | "urgency_queue"
  | "daily_plan"
  | "neet_dna"
  | "calibration"
  | "dashboard_stats"
  | "session_quality"
  | "insights"

const TTL_MINUTES: Record<SnapshotKind, number> = {
  urgency_queue: 15,
  daily_plan: 30,
  neet_dna: 240,
  calibration: 60,
  dashboard_stats: 10,
  session_quality: 60,
  insights: 20,
}

export async function getCachedSnapshot<T>(
  userId: string,
  kind: SnapshotKind,
): Promise<{ data: T | null; stale: boolean }> {
  const supabase = await createClient()
  const cutoff = new Date(Date.now() - TTL_MINUTES[kind] * 60 * 1000)

  const { data } = await supabase
    .from("intelligence_snapshots")
    .select("payload, generated_at")
    .eq("user_id", userId)
    .eq("kind", kind)
    .eq("scope_key", "current")
    .maybeSingle()

  if (!data) return { data: null, stale: false }

  const updated = new Date(data.generated_at)
  return {
    data: data.payload as T,
    stale: updated < cutoff,
  }
}

export async function setSnapshot<T>(
  userId: string,
  kind: SnapshotKind,
  payload: T,
): Promise<void> {
  const supabase = await createClient()
  await supabase.from("intelligence_snapshots").upsert(
    {
      user_id: userId,
      kind,
      scope_key: "current",
      payload,
      generated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,kind,scope_key" },
  )
}

export async function invalidateSnapshot(
  userId: string,
  kind: SnapshotKind,
): Promise<void> {
  const supabase = await createClient()
  await supabase
    .from("intelligence_snapshots")
    .delete()
    .eq("user_id", userId)
    .eq("kind", kind)
}

export async function invalidateAllSnapshots(userId: string): Promise<void> {
  const supabase = await createClient()
  await supabase
    .from("intelligence_snapshots")
    .delete()
    .eq("user_id", userId)
}

export async function backfillSnapshot<T>(
  userId: string,
  kind: SnapshotKind,
  computeFn: () => Promise<T>,
): Promise<T> {
  const { data, stale } = await getCachedSnapshot<T>(userId, kind)
  if (data !== null && !stale) return data
  const result = await computeFn()
  await setSnapshot(userId, kind, result)
  return result
}

export async function backfillAll(
  userId: string,
  fns: Partial<Record<SnapshotKind, () => Promise<unknown>>>,
): Promise<void> {
  await Promise.all(
    Object.entries(fns).map(([kind, fn]) =>
      fn ? backfillSnapshot(userId, kind as SnapshotKind, fn) : Promise.resolve(),
    ),
  )
}

export async function getOrComputeUrgency(
  userId: string,
  computeFn: () => Promise<UrgencyTopic[]>,
): Promise<{ data: UrgencyTopic[]; fromCache: boolean }> {
  const { data, stale } = await getCachedSnapshot<UrgencyTopic[]>(
    userId,
    "urgency_queue",
  )
  if (data && !stale) return { data, fromCache: true }
  const computed = await computeFn()
  await setSnapshot(userId, "urgency_queue", computed)
  return { data: computed, fromCache: false }
}