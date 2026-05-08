"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  GitFork,
  CalendarDays,
  Brain,
  Layers,
  RotateCcw,
  LineChart,
  Dna,
  Trophy,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"

export const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Syllabus", href: "/dashboard/syllabus", icon: GitFork },
  { label: "Timetable", href: "/dashboard/timetable", icon: CalendarDays },
  { label: "Quizzes", href: "/dashboard/quiz", icon: Brain },
  { label: "Flashcards", href: "/dashboard/flashcards", icon: Layers },
  { label: "Revision", href: "/dashboard/revision", icon: RotateCcw },
  { label: "Analytics", href: "/dashboard/analytics", icon: LineChart },
  { label: "NEET DNA", href: "/dashboard/dna", icon: Dna },
  { label: "Leaderboard", href: "/dashboard/leaderboard", icon: Trophy },
  { label: "Profile", href: "/dashboard/profile", icon: User },
]

interface SidebarNavProps {
  onNavigate?: () => void
  className?: string
}

export function SidebarNav({ onNavigate, className }: SidebarNavProps) {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Lab navigation"
      className={cn("flex flex-col gap-0.5", className)}
    >
      {navItems.map((item) => {
        const Icon = item.icon
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname?.startsWith(item.href + "/")
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-[rgba(0,229,255,0.08)] text-foreground"
                : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
            )}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full bg-[#00e5ff]"
              />
            )}
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                active ? "text-[#00e5ff]" : "text-muted-foreground/80",
              )}
            />
            <span className="truncate">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
