import type { TopicProgressRow } from "@/lib/syllabus/queries"

export function subjectAccent(color: string) {
  switch (color) {
    case "gold":
      return {
        text: "#ffc947",
        bg: "rgba(255,201,71,0.10)",
        border: "rgba(255,201,71,0.30)",
        soft: "rgba(255,201,71,0.06)",
      }
    case "green":
      return {
        text: "#00ff88",
        bg: "rgba(0,255,136,0.10)",
        border: "rgba(0,255,136,0.28)",
        soft: "rgba(0,255,136,0.06)",
      }
    case "cyan":
    default:
      return {
        text: "#00e5ff",
        bg: "rgba(0,229,255,0.10)",
        border: "rgba(0,229,255,0.30)",
        soft: "rgba(0,229,255,0.06)",
      }
  }
}

export function statusBadge(status: TopicProgressRow["status"] | undefined) {
  switch (status) {
    case "mastered":
      return { label: "Mastered", color: "var(--success)" }
    case "revising":
      return { label: "Revising", color: "var(--accent)" }
    case "learning":
      return { label: "Learning", color: "var(--primary)" }
    default:
      return { label: "Not started", color: "var(--muted-foreground)" }
  }
}
