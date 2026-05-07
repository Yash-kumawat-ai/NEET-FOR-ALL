import Link from "next/link"
import { ArrowLeft, Sparkles, type LucideIcon } from "lucide-react"

interface PhasePreviewProps {
  phase: string
  title: string
  description: string
  icon: LucideIcon
  accent?: string
  highlights: { label: string; detail: string }[]
}

export function PhasePreview({
  phase,
  title,
  description,
  icon: Icon,
  accent = "#00e5ff",
  highlights,
}: PhasePreviewProps) {
  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard"
        className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to lab
      </Link>

      <section className="glass relative flex flex-col gap-5 overflow-hidden rounded-xl p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background: `radial-gradient(60% 50% at 80% 0%, ${accent}1f, transparent 70%)`,
          }}
        />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span
              className="inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
              style={{
                color: accent,
                borderColor: `${accent}55`,
                background: `${accent}14`,
              }}
            >
              <Sparkles className="h-3 w-3" />
              {phase}
            </span>
            <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl text-balance">
              {title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              {description}
            </p>
          </div>

          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
            style={{
              background: `${accent}14`,
              borderColor: `${accent}40`,
            }}
            aria-hidden="true"
          >
            <Icon className="h-5 w-5" style={{ color: accent }} />
          </div>
        </div>

        <ul className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((h) => (
            <li
              key={h.label}
              className="flex flex-col gap-1.5 rounded-lg border border-border/40 bg-card/40 p-4"
            >
              <span
                className="font-mono text-[10px] uppercase tracking-wider"
                style={{ color: accent }}
              >
                {h.label}
              </span>
              <span className="text-sm leading-snug text-foreground/90">
                {h.detail}
              </span>
            </li>
          ))}
        </ul>

        <div className="relative flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/dashboard/syllabus"
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-4 text-xs font-medium text-[#03121a] transition-colors"
            style={{ background: accent }}
          >
            Explore the Syllabus
          </Link>
          <span className="font-mono text-[11px] text-muted-foreground">
            Phase 1 (Knowledge graph) is live · this surface unlocks soon
          </span>
        </div>
      </section>
    </div>
  )
}
