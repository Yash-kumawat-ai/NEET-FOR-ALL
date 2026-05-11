import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Welcome } from "@/components/dashboard/welcome"
import { TodaysPlan, type PlanItem } from "@/components/dashboard/todays-plan"
import { StreakCard } from "@/components/dashboard/streak-card"
import { StatTiles } from "@/components/dashboard/stat-tiles"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { InsightStrip } from "@/components/dashboard/insight-strip"
import { UrgencySnapshot } from "@/components/dashboard/urgency-snapshot"
import { getDashboardData } from "@/lib/intelligence/dashboard-agg"
import type { DailyPlanItem } from "@/lib/intelligence/types"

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

function reasonLabel(r: DailyPlanItem["reason"]): string {
  switch (r) {
    case "critical_revision": return "Critical revision"
    case "soon_revision": return "Due for review"
    case "weak_subject": return "Weak area"
    case "high_yield_new": return "High-yield · New"
  }
}

function toPlanItem(d: DailyPlanItem): PlanItem {
  return {
    id: d.topicId,
    topic: d.topicName,
    chapter: `${d.chapterName} · ${reasonLabel(d.reason)}`,
    subject: normalizeSubject(d.subjectName),
    difficulty: difficultyLabel(d.difficulty),
    minutes: d.estimatedMinutes,
    status: d.reason === "high_yield_new" ? "todo" : "in-progress",
    href: `/dashboard/quiz/new?mode=topic&subject=${d.subjectSlug}&chapter=${d.chapterSlug}&topic=${d.topicSlug}`,
  }
}

function planSubheading(plan: DailyPlanItem[]): string {
  if (plan.length === 0) return "Pick your first topic"
  const total = plan.reduce((s, p) => s + p.estimatedMinutes, 0)
  const critical = plan.filter((p) => p.reason === "critical_revision").length
  if (critical > 0) return `${critical} critical · ${total} min today`
  return `${plan.length} topics · ${total} min today`
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const data = await getDashboardData(user.id)
  const planItems = data.dailyPlan.map(toPlanItem)

  return (
    <div className="flex flex-col gap-6 pb-12">
      <Welcome
        fullName={data.fullName}
        xp={data.xp}
        level={data.level}
        nextLevelXp={data.nextLevelXp}
      />

      <div className="px-4 sm:px-6 lg:px-8">
        <InsightStrip insights={data.insights} />
      </div>

      <div className="grid grid-cols-1 gap-5 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <TodaysPlan items={planItems} subheading={planSubheading(data.dailyPlan)} />
          <UrgencySnapshot queue={data.urgencyQueue} />
        </div>

        <div className="flex flex-col gap-5">
          <StreakCard streak={data.streakData.streak} activeDays={data.streakData.activeDays} />
          <StatTiles data={data.statTiles} />
          <QuickActions />
        </div>
      </div>
    </div>
  )
}