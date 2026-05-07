// Mock data for the dashboard shell. Will be replaced with real Supabase
// queries once the syllabus/quizzes tables ship.

export type Subject = "Physics" | "Chemistry" | "Biology"

export const SUBJECT_COLORS: Record<Subject, { hex: string; soft: string }> = {
  Physics: { hex: "#00e5ff", soft: "rgba(0, 229, 255, 0.12)" },
  Chemistry: { hex: "#ffc947", soft: "rgba(255, 201, 71, 0.12)" },
  Biology: { hex: "#00ff88", soft: "rgba(0, 255, 136, 0.12)" },
}

export type PlanStatus = "todo" | "in-progress" | "done"

export interface TodayTopic {
  id: string
  subject: Subject
  chapter: string
  topic: string
  minutes: number
  difficulty: "Easy" | "Medium" | "Hard"
  status: PlanStatus
}

export const todaysPlan: TodayTopic[] = [
  {
    id: "1",
    subject: "Physics",
    chapter: "Electrostatics",
    topic: "Gauss's Law applications",
    minutes: 45,
    difficulty: "Medium",
    status: "in-progress",
  },
  {
    id: "2",
    subject: "Chemistry",
    chapter: "Chemical Kinetics",
    topic: "Order & molecularity",
    minutes: 35,
    difficulty: "Medium",
    status: "todo",
  },
  {
    id: "3",
    subject: "Biology",
    chapter: "Human Reproduction",
    topic: "Spermatogenesis pathway",
    minutes: 30,
    difficulty: "Easy",
    status: "todo",
  },
  {
    id: "4",
    subject: "Physics",
    chapter: "Current Electricity",
    topic: "Quick PYQ practice",
    minutes: 25,
    difficulty: "Hard",
    status: "todo",
  },
]

export interface RevisionDue {
  id: string
  subject: Subject
  topic: string
  daysOverdue: number
  mastery: number // 1–5
}

export const revisionDue: RevisionDue[] = [
  {
    id: "r1",
    subject: "Chemistry",
    topic: "Electrochemistry — Nernst equation",
    daysOverdue: 2,
    mastery: 2,
  },
  {
    id: "r2",
    subject: "Physics",
    topic: "Alternating Current — RMS values",
    daysOverdue: 0,
    mastery: 3,
  },
  {
    id: "r3",
    subject: "Biology",
    topic: "Genetics — Mendelian crosses",
    daysOverdue: 0,
    mastery: 4,
  },
]

export const dashboardStats = {
  topicsDone: 47,
  topicsTotal: 124,
  mockAvg: 562,
  accuracy: 71,
}

export const weeklyReport = {
  generatedOn: "Monday, May 4 2026",
  summary:
    "You're trending up. Mock test average climbed from 538 to 562 this week (+24). Genetics and Human Reproduction are now your strongest chapters. Electrochemistry is still a drag — accuracy sits at 41%.",
  recommendations: [
    {
      kind: "Boost",
      text: "Schedule two extra 45-min sessions on Electrochemistry this week.",
    },
    {
      kind: "Lock-in",
      text: "Run a 30-question mock on Genetics to convert it into a high-confidence chapter.",
    },
    {
      kind: "Watch",
      text: "Time-per-question on Physics is 64s. Drop it to 50s by drilling 10 high-yield PYQs daily.",
    },
  ],
  predictedScore: { from: 540, to: 580 },
}

export const xpProgress = {
  level: 7,
  levelName: "Research Analyst",
  currentXp: 2340,
  nextLevelXp: 3000,
}
