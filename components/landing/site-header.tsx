import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Reviews", href: "#reviews" },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 flex w-full items-center justify-center border-b border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo size="sm" />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden text-muted-foreground hover:text-foreground sm:inline-flex"
          >
            <Link href="/auth/login">Log in</Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="bg-[#00e5ff] font-medium text-[#03121a] hover:bg-[#00e5ff]/90"
          >
            <Link href="/auth/sign-up">Start free</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
