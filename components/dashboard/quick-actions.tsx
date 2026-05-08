import Link from "next/link"
import { Zap, Brain, Dna, RotateCcw, ArrowRight } from "lucide-react"

const actions = [
  {
    title: "Adaptive quiz",
    sub: "Smart difficulty",
    href: "/dashboard/quiz/new?mode=adaptive",
    icon: Zap,
    color: "#00e5ff",
  },
  {
    title: "Full mock",
    sub: "180 Qs · 200 min",
    href: "/dashboard/quiz/new?mode=full_mock",
    icon: Brain,
    color: "#ffc947",
  },
  {
    title: "Revision",
    sub: "Urgency queue",
    href: "/dashboard/revision",
    icon: RotateCcw,
    color: "#ef4444",
  },
  {
    title: "NEET DNA",
    sub: "Your fingerprint",
    href: "/dashboard/dna",
    icon: Dna,
    color: "#7c3aed",
  },
]

export function QuickActions() {
  return (
    <section className="glass flex flex-col gap-3 rounded-xl p-5">
      <header className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-foreground">
          Quick actions
        </h2>
      </header>
      <ul className="grid grid-cols-2 gap-2.5">
        {actions.map((a) => {
          const Icon = a.icon
          return (
            <li key={a.href}>
              <Link
                href={a.href}
                className="lift group flex h-full flex-col gap-2 rounded-lg border border-border/50 bg-card/40 p-3 transition-colors hover:border-[var(--border-strong)]"
              >
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-md"
                  style={{
                    background: `${a.color}1a`,
                    border: `1px solid ${a.color}40`,
                  }}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" style={{ color: a.color }} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {a.title}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {a.sub}
                  </span>
                </div>
                <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
