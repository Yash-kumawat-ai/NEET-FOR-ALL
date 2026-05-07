import Link from "next/link"
import { ChevronRight } from "lucide-react"

export function SyllabusBreadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[]
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
    >
      {items.map((item, i) => {
        const last = i === items.length - 1
        return (
          <span key={i} className="flex items-center gap-1">
            {item.href && !last ? (
              <Link
                href={item.href}
                className="hover:text-foreground transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className={last ? "text-foreground font-medium" : ""}>
                {item.label}
              </span>
            )}
            {!last && <ChevronRight className="h-3 w-3 opacity-50" />}
          </span>
        )
      })}
    </nav>
  )
}
