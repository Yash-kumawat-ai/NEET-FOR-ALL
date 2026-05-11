import { createClient } from "@/lib/supabase/server"
import { backfillSnapshot } from "./snapshots"
import type { CalibrationReport, ConfidenceCell, Confidence } from "./types"

const CONF_LEVELS: Confidence[] = ["low", "medium", "high"]

const CONF_TARGET = { low: 0.25, medium: 0.6, high: 0.9 } as const
const MIN_ATTEMPTS = 20

export async function getCalibrationReport(userId: string): Promise<CalibrationReport> {
  return backfillSnapshot(userId, "calibration", async () => {
    return computeCalibration(userId)
  })
}

async function computeCalibration(userId: string): Promise<CalibrationReport> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("question_attempts")
    .select("is_correct, confidence_level")
    .eq("user_id", userId)
    .not("confidence_level", "is", null)

  if (error || !data) return { insufficient_data: true, attemptsNeeded: MIN_ATTEMPTS }
  if (data.length < MIN_ATTEMPTS) {
    return { insufficient_data: true, attemptsNeeded: MIN_ATTEMPTS - data.length }
  }

  const cells: Record<Confidence, { attempts: number; correct: number }> = {
    low: { attempts: 0, correct: 0 },
    medium: { attempts: 0, correct: 0 },
    high: { attempts: 0, correct: 0 },
  }

  type Row = { is_correct: boolean; confidence_level: Confidence }
  for (const r of data as Row[]) {
    cells[r.confidence_level].attempts += 1
    if (r.is_correct) cells[r.confidence_level].correct += 1
  }

  const cellArr: ConfidenceCell[] = CONF_LEVELS.map((level) => ({
    level,
    attempts: cells[level].attempts,
    correct: cells[level].correct,
    accuracy:
      cells[level].attempts > 0
        ? Math.round((cells[level].correct / cells[level].attempts) * 100)
        : null,
  }))

  const highTotal = cells.high.attempts
  const highWrong = highTotal - cells.high.correct
  const overconfidenceRate =
    highTotal > 0 ? Math.round((highWrong / highTotal) * 100) : 0

  const lowTotal = cells.low.attempts
  const underconfidenceRate =
    lowTotal > 0 ? Math.round((cells.low.correct / lowTotal) * 100) : 0

  // Brier-like score on just the 3 buckets
  let brier = 0
  let n = 0
  for (const level of CONF_LEVELS) {
    const c = cells[level]
    if (c.attempts === 0) continue
    const observed = c.correct / c.attempts
    const target = CONF_TARGET[level]
    brier += (observed - target) ** 2 * c.attempts
    n += c.attempts
  }
  const brierScore = n > 0 ? Math.round((brier / n) * 1000) / 1000 : 0

  let verdict: "well_calibrated" | "overconfident" | "underconfident" | "mixed" =
    "well_calibrated"
  if (overconfidenceRate >= 35 && underconfidenceRate >= 60) verdict = "mixed"
  else if (overconfidenceRate >= 35) verdict = "overconfident"
  else if (underconfidenceRate >= 70) verdict = "underconfident"

  let summary = ""
  switch (verdict) {
    case "overconfident":
      summary = `${overconfidenceRate}% of your high-confidence answers were wrong. Slow down on questions you feel sure about.`
      break
    case "underconfident":
      summary = `${underconfidenceRate}% of your low-confidence answers were correct — trust your instincts more.`
      break
    case "mixed":
      summary =
        "Your confidence is uncalibrated in both directions — too sure when wrong, too unsure when right."
      break
    default:
      summary = "Your confidence tracks closely with your accuracy. Excellent self-awareness."
  }

  return {
    insufficient_data: false,
    cells: cellArr,
    overconfidenceRate,
    underconfidenceRate,
    brierScore,
    verdict,
    summary,
  }
}
