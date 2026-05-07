import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const tiers = [
  {
    name: "Free",
    price: "₹0",
    period: "14-day trial",
    description: "Get a feel for the lab. No credit card.",
    features: [
      "Full syllabus tracker",
      "10 AI queries / day",
      "Basic PYQ practice (last 3 years)",
      "Daily streak + XP",
    ],
    cta: "Start free",
    href: "/auth/sign-up",
    highlighted: false,
  },
  {
    name: "Premium",
    price: "₹5,999",
    period: "per year",
    description: "Everything you need for NEET 2026.",
    features: [
      "Unlimited AI queries",
      "Full PYQ bank (17,000+ questions)",
      "Adaptive mock tests + percentile",
      "Weekly AI lab report",
      "Spaced revision (SM-2)",
      "AI flashcard generator",
      "AI score predictor",
    ],
    cta: "Get Premium",
    href: "/auth/sign-up?plan=premium",
    highlighted: true,
    badge: "Most popular",
  },
  {
    name: "Standard",
    price: "₹2,999",
    period: "per year",
    description: "Solid prep for self-studiers.",
    features: [
      "Unlimited AI queries",
      "Full PYQ bank",
      "Mock tests with analysis",
      "Leaderboard + badges",
      "Notes + revision",
    ],
    cta: "Get Standard",
    href: "/auth/sign-up?plan=standard",
    highlighted: false,
  },
]

// Visual order: Free | Premium (center, highlighted) | Standard
export function Pricing() {
  return (
    <section
      id="pricing"
      className="relative flex w-full justify-center px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="flex w-full max-w-6xl flex-col gap-10">
        <div className="flex max-w-2xl flex-col gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            Pricing
          </span>
          <h2 className="font-display text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Less than a coaching weekend. For an entire year.
          </h2>
          <p className="text-pretty text-muted-foreground">
            Cancel anytime. All plans include the AI doubt solver, syllabus
            tracker, and dark theme variants.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {tiers.map((tier) => (
            <article
              key={tier.name}
              className={cn(
                "glass lift relative flex flex-col gap-6 rounded-xl p-6 sm:p-7",
                tier.highlighted &&
                  "border-[#00e5ff]/40 bg-[rgba(0,229,255,0.04)] glow-cyan lg:scale-[1.02]",
              )}
            >
              {tier.badge && (
                <span className="absolute -top-3 left-6 inline-flex items-center rounded-full border border-[#00e5ff]/40 bg-[#00e5ff]/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]">
                  {tier.badge}
                </span>
              )}

              <header className="flex flex-col gap-2">
                <h3 className="font-display text-xl font-semibold text-foreground">
                  {tier.name}
                </h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-3xl font-bold text-foreground">
                    {tier.price}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {tier.period}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {tier.description}
                </p>
              </header>

              <ul className="flex flex-col gap-2.5 text-sm">
                {tier.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-foreground/90"
                  >
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        tier.highlighted ? "text-[#00e5ff]" : "text-[#00ff88]",
                      )}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Button
                asChild
                className={cn(
                  "mt-auto h-11 font-medium",
                  tier.highlighted
                    ? "bg-[#00e5ff] text-[#03121a] hover:bg-[#00e5ff]/90"
                    : "bg-secondary text-foreground hover:bg-secondary/80",
                )}
              >
                <Link href={tier.href}>{tier.cta}</Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
