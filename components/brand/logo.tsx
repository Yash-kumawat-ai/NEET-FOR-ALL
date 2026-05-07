import { cn } from "@/lib/utils"
import Link from "next/link"

interface LogoProps {
  className?: string
  showWordmark?: boolean
  size?: "sm" | "md" | "lg"
  asLink?: boolean
}

const sizes = {
  sm: { box: "h-7 w-7", text: "text-base" },
  md: { box: "h-9 w-9", text: "text-lg" },
  lg: { box: "h-11 w-11", text: "text-xl" },
}

function Mark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-md",
        "bg-gradient-to-br from-[#00e5ff] to-[#0099b3]",
        "shadow-[0_0_20px_-4px_rgba(0,229,255,0.6)]",
        className,
      )}
      aria-hidden="true"
    >
      {/* Stylized DNA / lab atom mark */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[60%] w-[60%] text-[#03121a]"
        strokeWidth="2.4"
        strokeLinecap="round"
      >
        <path
          d="M5 4c4 3 10 3 14 0M5 20c4-3 10-3 14 0M7 8h10M7 16h10"
          stroke="currentColor"
        />
      </svg>
    </div>
  )
}

export function Logo({
  className,
  showWordmark = true,
  size = "md",
  asLink = true,
}: LogoProps) {
  const s = sizes[size]
  const inner = (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Mark className={s.box} />
      {showWordmark && (
        <span
          className={cn(
            "font-display font-bold tracking-tight text-foreground",
            s.text,
          )}
        >
          NEET<span className="text-[#00e5ff]">-LAB</span>
        </span>
      )}
    </div>
  )

  if (asLink) {
    return (
      <Link href="/" aria-label="NEET-LAB home" className="inline-flex">
        {inner}
      </Link>
    )
  }
  return inner
}
