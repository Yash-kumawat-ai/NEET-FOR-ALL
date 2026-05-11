import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { OnboardingWizard } from "@/components/dashboard/onboarding-wizard"

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard/onboarding")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_complete")
    .eq("id", user.id)
    .maybeSingle()

  if (profile?.onboarding_complete) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-svh flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-foreground">
            Welcome to NEET-LAB
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Let&apos;s personalize your study experience
          </p>
        </div>
        <OnboardingWizard userId={user.id} />
      </div>
    </div>
  )
}