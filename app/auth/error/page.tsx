import Link from "next/link"
import { AuthShell } from "@/components/auth/auth-shell"
import { AlertTriangle } from "lucide-react"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  return (
    <AuthShell
      eyebrow="Experiment failed"
      title="Something went wrong"
      subtitle="We couldn't complete that action. The link may have expired, or your session was already used."
    >
      <div className="flex flex-col items-center gap-5 py-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10">
          <AlertTriangle className="h-7 w-7 text-destructive" />
        </div>
        {params?.error ? (
          <p className="font-mono text-xs text-muted-foreground">
            Code: {params.error}
          </p>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/auth/login"
            className="inline-flex h-10 items-center justify-center rounded-md bg-[#00e5ff] px-5 text-sm font-medium text-[#03121a] hover:bg-[#00e5ff]/90"
          >
            Back to login
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            Home
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
