import type { CalibrationReport, NeetDna, SessionQualityReport } from "@/lib/intelligence/types"
import { Dna, Target, AlertTriangle, Timer, Activity, Flag } from "lucide-react"

type Props = {
  dna: Extract<NeetDna, { insufficient_data: false }>
  calibration: CalibrationReport
  session: SessionQualityReport
}

const MISTAKE_LABEL: Record<string, string> = {
  conceptual: "Conceptual gaps",
  formula_recall: "Formula recall",
  careless: "Careless slips",
  time_pressure: "Time pressure",
  retention: "Retention drift",
  random_guess: "Random guesses",
  panic: "Panic changes",
}

export function DnaProfile({ dna, calibration, session }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {/* Profile hero */}
      <div className="glass flex flex-col gap-4 rounded-xl p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#00e5ff]/10 text-[#00e5ff]">
            <Dna className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Profile
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {dna.profileLabel}
            </h2>
            <p className="max-w-lg text-sm text-muted-foreground">
              Strongest in {dna.strongestSubject?.subjectName ?? "—"}
              {dna.weakestSubject ? `, sharpening ${dna.weakestSubject.subjectName}` : ""}.
              Pace: {dna.paceLabel}.
            </p>
          </div>
        </div>
      </div>

      {/* Subject affinities */}
      <Card title="Subject affinity" subtitle="Accuracy and time per subject">
        <ul className="flex flex-col gap-3">
          {dna.affinities.map((s) => (
            <li key={s.subjectName} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: s.subjectColor }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium">{s.subjectName}</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
                  <span>{s.attempts} attempts</span>
                  <span>{s.avgTimeSeconds}s avg</span>
                  <span
                    className="text-foreground"
                    style={{ color: s.subjectColor }}
                  >
                    {s.accuracy}%
                  </span>
                </div>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary/60">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${s.accuracy}%`,
                    background: s.subjectColor,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Mistake fingerprint */}
        <Card
          title="Mistake fingerprint"
          subtitle={
            dna.dominantMistake
              ? `Most often: ${MISTAKE_LABEL[dna.dominantMistake.mistakeType]}`
              : "Tag mistakes after quizzes to see patterns"
          }
          icon={<AlertTriangle className="h-3.5 w-3.5" />}
          accent="#ef4444"
        >
          <ul className="flex flex-col gap-2">
            {dna.mistakes.filter((m) => m.count > 0).length === 0 ? (
              <li className="text-xs text-muted-foreground">
                No tagged mistakes yet — classify wrong answers in your review
                screens to build this picture.
              </li>
            ) : (
              dna.mistakes
                .filter((m) => m.count > 0)
                .map((m) => (
                  <li key={m.mistakeType} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground">
                        {MISTAKE_LABEL[m.mistakeType] ?? m.mistakeType}
                      </span>
                      <span className="font-mono tabular-nums text-muted-foreground">
                        {m.count} ({m.share}%)
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-secondary/60">
                      <div
                        className="h-full rounded-full bg-[#ef4444]/80"
                        style={{ width: `${m.share}%` }}
                      />
                    </div>
                  </li>
                ))
            )}
          </ul>
        </Card>

        {/* Pace + flag-then-solve */}
        <Card
          title="Time signature"
          subtitle="How you move through questions"
          icon={<Timer className="h-3.5 w-3.5" />}
          accent="#00e5ff"
        >
          <div className="flex flex-col gap-4">
            <Stat
              label="Average pace"
              value={`${dna.avgPaceSeconds}s`}
              hint={`${dna.paceLabel} relative to NEET pacing`}
            />
            <Stat
              label="Flag-then-solve"
              value={`${dna.flagThenSolveRate}%`}
              hint="Of flagged questions you got right"
              icon={<Flag className="h-3.5 w-3.5" />}
            />
          </div>
        </Card>

        {/* Calibration + session */}
        <Card
          title="Calibration & rhythm"
          subtitle="Confidence vs accuracy, study windows"
          icon={<Target className="h-3.5 w-3.5" />}
          accent="#22c55e"
        >
          <div className="flex flex-col gap-4">
            {calibration.insufficient_data ? (
              <p className="text-xs text-muted-foreground">
                Capture confidence on {calibration.attemptsNeeded} more questions to
                unlock calibration.
              </p>
            ) : (
              <Stat
                label="Calibration"
                value={
                  calibration.verdict === "well_calibrated"
                    ? "Sharp"
                    : calibration.verdict === "overconfident"
                      ? "Overconfident"
                      : calibration.verdict === "underconfident"
                        ? "Underconfident"
                        : "Mixed"
                }
                hint={`Brier score ${calibration.brierScore}`}
              />
            )}
            {session.insufficient_data ? (
              <p className="text-xs text-muted-foreground">
                {session.sessionsNeeded} more completed sessions to unlock rhythm
                analysis.
              </p>
            ) : (
              <Stat
                label="Streak integrity"
                value={`${session.streakIntegrity}%`}
                hint="of last 14 days active"
                icon={<Activity className="h-3.5 w-3.5" />}
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

function Card({
  title,
  subtitle,
  children,
  icon,
  accent = "#00e5ff",
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  icon?: React.ReactNode
  accent?: string
}) {
  return (
    <section className="glass flex flex-col gap-3 rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-display text-base font-semibold tracking-tight">
            {title}
          </h3>
          {subtitle ? (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {icon ? (
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
            style={{
              background: accent + "12",
              color: accent,
            }}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col">{children}</div>
    </section>
  )
}

function Stat({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string
  hint?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {hint ? (
          <span className="text-[11px] text-muted-foreground">{hint}</span>
        ) : null}
      </div>
      <div className="flex items-center gap-1.5">
        {icon ? <span className="text-muted-foreground">{icon}</span> : null}
        <span className="font-display text-lg font-semibold tabular-nums">
          {value}
        </span>
      </div>
    </div>
  )
}
