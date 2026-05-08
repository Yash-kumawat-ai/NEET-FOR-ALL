import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getUrgencyQueue } from "@/lib/intelligence/urgency"
import { RevisionQueue } from "@/components/revision/revision-queue"
import { RevisionStats } from "@/components/revision/revision-stats"

export const metadata = {
  title: "Revision Lab — Cerebro NEET",
  description:
    "Spaced-repetition revision queue powered by your forgetting curve and NEET weightage.",
}

export default async function RevisionPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const queue = await getUrgencyQueue(user.id, 200)

  return (
    <div className="flex flex-col gap-6 px-4 pb-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Intelligence · Revision
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Revision Urgency Engine
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Topics ranked by an active forgetting curve, weighted against NEET frequency,
          difficulty, and your recent confidence. Critical first.
        </p>
      </header>

      <RevisionStats queue={queue} />
      <RevisionQueue queue={queue} />
    </div>
  )
}
