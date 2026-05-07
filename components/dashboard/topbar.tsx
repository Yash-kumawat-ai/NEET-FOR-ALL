"use client"

import { useState } from "react"
import { Menu, Search, Flame, Zap } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SidebarNav } from "./sidebar-nav"
import { LogoutMenuItem } from "./logout-button"
import { Logo } from "@/components/brand/logo"
import Link from "next/link"

interface TopbarProps {
  user: {
    fullName: string
    email: string
    avatarUrl: string | null
    streak: number
    xp: number
    level: number
  }
}

export function Topbar({ user }: TopbarProps) {
  const [open, setOpen] = useState(false)
  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/50 bg-background/70 px-3 backdrop-blur-xl sm:h-16 sm:px-5">
      {/* Mobile menu trigger */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label="Open navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="w-72 border-r border-border/50 bg-sidebar p-0"
        >
          <SheetHeader className="border-b border-border/40 p-4">
            <SheetTitle className="sr-only">Lab navigation</SheetTitle>
            <Logo size="sm" />
          </SheetHeader>
          <div className="p-3">
            <SidebarNav onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Search (placeholder, hidden on small mobile) */}
      <div className="ml-1 hidden flex-1 items-center gap-2 rounded-md border border-border/50 bg-card/40 px-3 py-1.5 text-sm text-muted-foreground transition-colors focus-within:border-[#00e5ff]/40 sm:flex sm:max-w-md">
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search topics, PYQs, formulas…</span>
      </div>
      <div className="flex-1 sm:hidden" />

      {/* Streak chip */}
      <Link
        href="/dashboard/profile"
        className="hidden items-center gap-1.5 rounded-full border border-[#ff4d6d]/30 bg-[#ff4d6d]/10 px-2.5 py-1 sm:inline-flex"
        aria-label={`${user.streak} day study streak`}
      >
        <Flame className="h-3.5 w-3.5 text-[#ff4d6d]" />
        <span className="font-mono text-xs font-medium text-foreground">
          {user.streak}
        </span>
      </Link>

      {/* XP chip */}
      <Link
        href="/dashboard/profile"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#ffc947]/30 bg-[#ffc947]/10 px-2.5 py-1"
        aria-label={`Level ${user.level}, ${user.xp} XP`}
      >
        <Zap className="h-3.5 w-3.5 text-[#ffc947]" />
        <span className="font-mono text-xs font-medium text-foreground">
          Lv {user.level}
        </span>
      </Link>

      {/* Avatar dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Open account menu"
            className="ml-1 inline-flex items-center gap-2 rounded-full border border-border/50 p-0.5 transition-colors hover:border-[#00e5ff]/40"
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.avatarUrl ?? undefined} alt="" />
              <AvatarFallback className="bg-[rgba(0,229,255,0.15)] font-mono text-xs font-semibold text-[#00e5ff]">
                {initials || "NL"}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56 border-border/60 bg-card/95 backdrop-blur-xl"
        >
          <DropdownMenuLabel>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                {user.fullName}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard/profile">Profile</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/dashboard/analytics">Analytics</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <LogoutMenuItem />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
