import Link from "next/link"
import { AuthShell } from "@/components/auth/auth-shell"
import { MailCheck } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <AuthShell
      eyebrow="Specimen submitted"
      title="Check your inbox"
      subtitle="We've sent a confirmation link to your email. Click it to activate your lab access — it usually arrives within a minute."
    >
      <div className="flex flex-col items-center gap-5 py-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#00e5ff]/30 bg-[#00e5ff]/10">
          <MailCheck className="h-7 w-7 text-[#00e5ff]" />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Once confirmed, you&apos;ll land on a 5-step onboarding wizard so
            we can tailor your study plan.
          </p>
          <p className="text-xs text-muted-foreground">
            Didn&apos;t get it? Check spam, or wait a minute and refresh.
          </p>
        </div>
        <Link
          href="/auth/login"
          className="inline-flex h-10 items-center justify-center rounded-md border border-[#00e5ff]/40 px-5 text-sm font-medium text-[#00e5ff] transition-colors hover:bg-[#00e5ff]/10"
        >
          Back to login
        </Link>
      </div>
    </AuthShell>
  )
}
