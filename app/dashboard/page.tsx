import { createClient } from "@/lib/supabase/server"
import { Welcome } from "@/components/dashboard/welcome"
import { TodaysPlan } from "@/components/dashboard/todays-plan"
import { StreakCard } from "@/components/dashboard/streak-card"
import { StatTiles } from "@/components/dashboard/stat-tiles"
import { WeeklyReport } from "@/components/dashboard/weekly-report"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { RevisionLabCard } from "@/components/dashboard/revision-lab-card"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Layout already redirects unauthenticated users — but TS likes a guard.
  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name, streak_count")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null }

  const fullName =
    profile?.full_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Student"
  const streak = profile?.streak_count ?? 12

  return (
    <div className="flex flex-col gap-6 pb-12">
      <Welcome fullName={fullName} />

      <div className="grid grid-cols-1 gap-5 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        {/* Left column (wider) */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <TodaysPlan />
          <WeeklyReport />
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-5">
          <StreakCard streak={streak} />
          <StatTiles />
          <QuickActions />
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8">
        <RevisionLabCard />
      </div>
    </div>
  )
}
