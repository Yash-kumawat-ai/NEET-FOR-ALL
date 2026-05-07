import { Logo } from "@/components/brand/logo"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface AuthShellProps {
  eyebrow?: string
  title: string
  subtitle: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function AuthShell({
  eyebrow = "Lab access",
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="relative flex min-h-svh w-full flex-col items-center justify-center px-4 py-10 sm:p-10">
      <Link
        href="/"
        className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:left-6 sm:top-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="w-full max-w-md">
        <div className="mb-7 flex flex-col items-center gap-3 text-center">
          <Logo asLink={false} size="lg" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#00e5ff]/80">
            {eyebrow}
          </span>
          <h1 className="font-display text-3xl font-bold leading-tight text-balance">
            {title}
          </h1>
          <p className="max-w-xs text-pretty text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>

        <div className="glass rounded-xl p-5 sm:p-7">{children}</div>

        {footer ? (
          <div className="mt-6 text-center text-sm text-muted-foreground">
            {footer}
          </div>
        ) : null}
      </div>
    </main>
  )
}
