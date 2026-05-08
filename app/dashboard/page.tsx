import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Welcome } from "@/components/dashboard/welcome"
import { TodaysPlan, type PlanItem } from "@/components/dashboard/todays-plan"
import { StreakCard } from "@/components/dashboard/streak-card"
import { StatTiles } from "@/components/dashboard/stat-tiles"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { InsightStrip } from "@/components/dashboard/insight-strip"
import { UrgencySnapshot } from "@/components/dashboard/urgency-snapshot"

import { getDailyPlan } from "@/lib/intelligence/daily-plan"
import { getDashboardInsights } from "@/lib/intelligence/insights"
import { getUrgencyQueue } from "@/lib/intelligence/urgency"
import {
  getStatTilesData,
  getStreakData,
} from "@/lib/intelligence/dashboard-queries"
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
    case "critical_revision":
      return "Critical revision"
    case "soon_revision":
      return "Due for review"
    case "weak_subject":
      return "Weak area"
    case "high_yield_new":
      return "High-yield · New"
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
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle()

  const [
    dailyPlan,
    insights,
    urgencyQueue,
    tiles,
    streakData,
  ] = await Promise.all([
    getDailyPlan(user.id, 4),
    getDashboardInsights(user.id, 3),
    getUrgencyQueue(user.id, 50),
    getStatTilesData(user.id),
    getStreakData(user.id),
  ])

  const fullName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Student"

  const planItems = dailyPlan.map(toPlanItem)

  return (
    <div className="flex flex-col gap-6 pb-12">
      <Welcome fullName={fullName} />

      <div className="px-4 sm:px-6 lg:px-8">
        <InsightStrip insights={insights} />
      </div>

      <div className="grid grid-cols-1 gap-5 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
        {/* Left column (wider) */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <TodaysPlan items={planItems} subheading={planSubheading(dailyPlan)} />
          <UrgencySnapshot queue={urgencyQueue} />
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-5">
          <StreakCard streak={streakData.streak} activeDays={streakData.activeDays} />
          <StatTiles data={tiles} />
          <QuickActions />
        </div>
      </div>
    </div>
  )
}
