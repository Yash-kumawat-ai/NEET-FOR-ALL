import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Logo } from "@/components/brand/logo"
import { SidebarNav } from "@/components/dashboard/sidebar-nav"
import { Topbar } from "@/components/dashboard/topbar"
import { xpProgress } from "@/lib/mock/dashboard"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/dashboard")
  }

  // Pull profile (created automatically by handle_new_user trigger).
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, streak_count, xp, level")
    .eq("id", user.id)
    .maybeSingle()

  const fullName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Student"

  const topbarUser = {
    fullName,
    email: user.email ?? "",
    avatarUrl: profile?.avatar_url ?? null,
    // Fallback to mock progression while gamification tables are stubbed
    streak: profile?.streak_count ?? 12,
    xp: profile?.xp ?? xpProgress.currentXp,
    level: profile?.level ?? xpProgress.level,
  }

  return (
    <div className="flex min-h-svh">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r border-border/50 bg-sidebar lg:flex">
        <div className="flex h-16 items-center px-5 border-b border-border/40">
          <Logo size="sm" />
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <span className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Lab
          </span>
          <SidebarNav className="mt-2" />
        </div>
        <div className="border-t border-border/40 p-4 text-[11px] text-muted-foreground">
          <p className="font-mono uppercase tracking-wider">NEET 2026</p>
          <p className="mt-1 leading-relaxed">
            One day. One topic. The streak compounds.
          </p>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={topbarUser} />
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  )
}
