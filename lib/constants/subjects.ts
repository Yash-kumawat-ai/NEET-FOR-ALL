export type SubjectName = "Physics" | "Chemistry" | "Biology"

export const SUBJECT_COLORS: Record<
  SubjectName,
  { hex: string; soft: string }
> = {
  Physics: { hex: "#00e5ff", soft: "rgba(0, 229, 255, 0.12)" },
  Chemistry: { hex: "#ffc947", soft: "rgba(255, 201, 71, 0.12)" },
  Biology: { hex: "#00ff88", soft: "rgba(0, 255, 136, 0.12)" },
}
