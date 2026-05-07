import Link from "next/link"
import { Logo } from "@/components/brand/logo"

const footerCols = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Reviews", href: "#reviews" },
    ],
  },
  {
    title: "Lab",
    links: [
      { label: "Syllabus tracker", href: "/auth/sign-up" },
      { label: "PYQ engine", href: "/auth/sign-up" },
      { label: "Mock tests", href: "/auth/sign-up" },
      { label: "AI doubt solver", href: "/auth/sign-up" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/" },
      { label: "Contact", href: "/" },
      { label: "Privacy", href: "/" },
      { label: "Terms", href: "/" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="relative mt-12 flex w-full justify-center border-t border-border/40 px-4 py-12 sm:px-6">
      <div className="flex w-full max-w-6xl flex-col gap-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
            <Logo size="sm" />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              The calm, AI-tuned workspace for NEET aspirants. Built in India
              for India.
            </p>
          </div>

          {footerCols.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {col.title}
              </h3>
              <ul className="flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-foreground/80 transition-colors hover:text-[#00e5ff]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-border/30 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>© 2026 NEET-LAB. All rights reserved.</span>
          <span className="font-mono">
            Built for NEET 2026 · Made with care
          </span>
        </div>
      </div>
    </footer>
  )
}
