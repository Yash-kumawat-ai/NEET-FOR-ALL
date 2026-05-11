import { createClient } from "@/lib/supabase/server"
import { backfillSnapshot } from "./snapshots"
import type {
  MistakeFingerprint,
  MistakeType,
  NeetDna,
  SubjectAffinity,
} from "./types"

const MIN_ATTEMPTS = 30

const ALL_MISTAKES: MistakeType[] = [
  "conceptual",
  "formula_recall",
  "careless",
  "time_pressure",
  "retention",
  "random_guess",
  "panic",
]

function profileLabel(opts: {
  strongest: SubjectAffinity | null
  paceLabel: "fast" | "balanced" | "slow"
  dominantMistake: MistakeFingerprint | null
}): string {
  const { strongest, paceLabel, dominantMistake } = opts
  const subject = strongest ? strongest.subjectName.split(" ")[0] : "Generalist"
  const pace =
    paceLabel === "fast" ? "Decisive" : paceLabel === "slow" ? "Methodical" : "Steady"
  let mistakeFlavor = ""
  if (dominantMistake) {
    switch (dominantMistake.mistakeType) {
      case "conceptual":
        mistakeFlavor = "Concept-Builder"
        break
      case "formula_recall":
        mistakeFlavor = "Formula-Sharpener"
        break
      case "careless":
        mistakeFlavor = "Detail-Hunter"
        break
      case "time_pressure":
        mistakeFlavor = "Pressure-Tester"
        break
      case "retention":
        mistakeFlavor = "Memory-Builder"
        break
      case "random_guess":
        mistakeFlavor = "Pattern-Seeker"
        break
      case "panic":
        mistakeFlavor = "Calm-Builder"
        break
    }
  }
  return `The ${pace} ${subject}${mistakeFlavor ? ` · ${mistakeFlavor}` : ""}`
}

export async function getNeetDna(userId: string): Promise<NeetDna> {
  return backfillSnapshot(userId, "neet_dna", async () => {
    return computeNeetDna(userId)
  })
}

async function computeNeetDna(userId: string): Promise<NeetDna> {
  const supabase = await createClient()

  const { data: attempts } = await supabase
    .from("question_attempts")
    .select(
      `is_correct, time_taken_seconds, mistake_type, flagged,
       question:questions!inner(
         topic:topics!inner(
           chapter:chapters!inner(
             subject:subjects!inner(name, color)
           )
         )
       )`,
    )
    .eq("user_id", userId)

  type Row = {
    is_correct: boolean
    time_taken_seconds: number | null
    mistake_type: MistakeType | null
    flagged: boolean
    question: {
      topic: { chapter: { subject: { name: string; color: string } } }
    }
  }
  const arr = ((attempts ?? []) as unknown as Row[]).filter(
    (r) => r.question?.topic?.chapter?.subject,
  )

  if (arr.length < MIN_ATTEMPTS) {
    return { insufficient_data: true, attemptsNeeded: MIN_ATTEMPTS - arr.length }
  }

  // Subject affinities
  const subjectMap = new Map<
    string,
    { color: string; attempts: number; correct: number; timeSum: number; timeN: number }
  >()
  for (const r of arr) {
    const s = r.question.topic.chapter.subject
    const cur = subjectMap.get(s.name) ?? {
      color: s.color,
      attempts: 0,
      correct: 0,
      timeSum: 0,
      timeN: 0,
    }
    cur.attempts += 1
    if (r.is_correct) cur.correct += 1
    if (r.time_taken_seconds != null) {
      cur.timeSum += r.time_taken_seconds
      cur.timeN += 1
    }
    subjectMap.set(s.name, cur)
  }
  const totalAttempts = arr.length
  const affinities: SubjectAffinity[] = [...subjectMap.entries()]
    .map(([name, v]) => ({
      subjectName: name,
      subjectColor: v.color,
      accuracy: Math.round((v.correct / v.attempts) * 100),
      attempts: v.attempts,
      avgTimeSeconds: v.timeN > 0 ? Math.round(v.timeSum / v.timeN) : 0,
      share: Math.round((v.attempts / totalAttempts) * 100),
    }))
    .sort((a, b) => b.accuracy - a.accuracy)

  const strongest = affinities[0] ?? null
  const weakest = affinities[affinities.length - 1] ?? null

  // Mistake fingerprint (only counts wrong attempts with a tag)
  const mistakeCounts = new Map<MistakeType, number>()
  for (const m of ALL_MISTAKES) mistakeCounts.set(m, 0)
  let totalMistakes = 0
  for (const r of arr) {
    if (r.is_correct) continue
    const m = r.mistake_type
    if (!m) continue
    mistakeCounts.set(m, (mistakeCounts.get(m) ?? 0) + 1)
    totalMistakes += 1
  }
  const mistakes: MistakeFingerprint[] = ALL_MISTAKES.map((m) => ({
    mistakeType: m,
    count: mistakeCounts.get(m) ?? 0,
    share: totalMistakes > 0 ? Math.round(((mistakeCounts.get(m) ?? 0) / totalMistakes) * 100) : 0,
  })).sort((a, b) => b.count - a.count)
  const dominantMistake = mistakes[0] && mistakes[0].count > 0 ? mistakes[0] : null

  // Pace
  const allTimes = arr
    .map((r) => r.time_taken_seconds)
    .filter((t): t is number => typeof t === "number")
  const avgPaceSeconds = allTimes.length
    ? Math.round(allTimes.reduce((a, b) => a + b, 0) / allTimes.length)
    : 0
  const paceLabel: "fast" | "balanced" | "slow" =
    avgPaceSeconds === 0
      ? "balanced"
      : avgPaceSeconds < 35
        ? "fast"
        : avgPaceSeconds > 70
          ? "slow"
          : "balanced"

  // Flag-then-solve rate
  const flagged = arr.filter((r) => r.flagged)
  const flagThenSolveRate =
    flagged.length > 0
      ? Math.round((flagged.filter((r) => r.is_correct).length / flagged.length) * 100)
      : 0

  return {
    insufficient_data: false,
    profileLabel: profileLabel({ strongest, paceLabel, dominantMistake }),
    strongestSubject: strongest,
    weakestSubject: weakest && weakest !== strongest ? weakest : null,
    affinities,
    dominantMistake,
    mistakes,
    avgPaceSeconds,
    paceLabel,
    flagThenSolveRate,
  }
}
