"use client"

import { useEffect, useState } from "react"

// NEET 2026 expected date: first Sunday of May 2026
const NEET_2026 = new Date("2026-05-03T09:00:00+05:30").getTime()

function diff(target: number) {
  const ms = Math.max(0, target - Date.now())
  const days = Math.floor(ms / 86400000)
  const hours = Math.floor((ms % 86400000) / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return { days, hours, minutes, seconds }
}

function pad(n: number, size = 2) {
  return n.toString().padStart(size, "0")
}

interface CountdownProps {
  target?: number
  label?: string
}

export function Countdown({ target = NEET_2026, label = "NEET 2026" }: CountdownProps) {
  const [time, setTime] = useState(() => diff(target))
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setTime(diff(target))
    const id = setInterval(() => setTime(diff(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  const cells: { label: string; value: string }[] = [
    { label: "Days", value: pad(time.days, 3) },
    { label: "Hours", value: pad(time.hours) },
    { label: "Min", value: pad(time.minutes) },
    { label: "Sec", value: pad(time.seconds) },
  ]

  return (
    <div className="glass inline-flex flex-col items-center gap-3 rounded-xl px-4 py-3 sm:px-5">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00ff88] opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00ff88]" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          Countdown to {label}
        </span>
      </div>
      <div
        className="flex items-end gap-1.5 sm:gap-2"
        aria-live="polite"
        aria-atomic="true"
      >
        {cells.map((cell, idx) => (
          <div key={cell.label} className="flex items-end gap-1.5 sm:gap-2">
            <div className="flex flex-col items-center gap-0.5">
              <span
                className="font-mono text-2xl font-bold leading-none text-[#00e5ff] tabular-nums sm:text-3xl"
                suppressHydrationWarning
              >
                {mounted ? cell.value : "—"}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {cell.label}
              </span>
            </div>
            {idx < cells.length - 1 && (
              <span className="pb-4 text-xl font-bold text-[#00e5ff]/30 sm:text-2xl">
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
