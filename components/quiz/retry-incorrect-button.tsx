"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Repeat } from "lucide-react"
import { toast } from "sonner"
import { retryIncorrectAction } from "@/app/dashboard/quiz/actions"

export function RetryIncorrectButton({ sessionId }: { sessionId: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()

  function onRetry() {
    start(async () => {
      const res = await retryIncorrectAction(sessionId)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      router.push(`/dashboard/quiz/${res.sessionId}`)
    })
  }

  return (
    <Button
      type="button"
      size="sm"
      onClick={onRetry}
      disabled={pending}
      className="bg-[#3ddc97] text-[#03121a] hover:bg-[#3ddc97]/90"
    >
      {pending ? (
        <Spinner className="mr-1.5 h-4 w-4" />
      ) : (
        <Repeat className="mr-1.5 h-4 w-4" />
      )}
      Retry incorrect
    </Button>
  )
}
