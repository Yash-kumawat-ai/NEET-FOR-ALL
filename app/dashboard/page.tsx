import { createClient } from "@/lib/supabase/server"
import { Welcome } from "@/components/dashboard/welcome"
import { TodaysPlan, type PlanItem } from "@/components/dashboard/todays-plan"
import { StreakCard } from "@/components/dashboard/streak-card"
import { StatTiles } from "@/components/dashboard/stat-tiles"
import { WeeklyReport } from "@/components/dashboard/weekly-report"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { RevisionLabCard } from "@/components/dashboard/revision-lab-card"
import { getResumeFeed, type ResumeItem } from "@/lib/syllabus/queries"

function difficultyLabel(d: number): "Easy" | "Medium" | "Hard" {
  if (d <= 2) return "Easy"
  if (d === 3) return "Medium"
  return "Hard"
}

function normalizeSubject(name: string): "Physics" | "Chemistry" | "Biology" {
  if (name.startsWith("Phys")) return "Physics"
  if (name.startsWith("Chem")) return "Chemistry"
  return "Biology"
}

function toPlanItem(r: ResumeItem): PlanItem {
  return {
    id: r.topicId,
    topic: r.topicName,
    chapter: r.chapterName,
    subject: normalizeSubject(r.subjectName),
    difficulty: difficultyLabel(r.difficulty),
    minutes: r.minutes,
    status:
      r.status === "mastered"
        ? "done"
        : r.status === "not_started"
          ? "todo"
          : "in-progress",
    href: `/dashboard/syllabus/${r.subjectSlug}/${r.chapterSlug}/${r.topicSlug}`,
  }
}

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

  const resumeFeed = user ? await getResumeFeed(user.id, 5) : []
  const planItems = resumeFeed.map(toPlanItem)
  const planSubheading =
    resumeFeed.length === 0
      ? "Pick your first topic"
      : resumeFeed.some((r) => r.status !== "not_started")
        ? `Resume ${resumeFeed.filter((r) => r.status !== "not_started").length} in progress`
        : "Suggested high-yield topics"

  return (
    <div className="flex flex-col gap-6 pb-12">
      <Welcome fullName={fullName} />

      <div className="grid grid-cols-1 gap-5 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        {/* Left column (wider) */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <TodaysPlan items={planItems} subheading={planSubheading} />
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
