"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2 } from "lucide-react"

function LoginForm() {
  const router = useRouter()
  const search = useSearchParams()
  const next = search.get("next") || "/dashboard"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push(next)
      router.refresh()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not sign you in."
      // Provide more helpful error messages for common auth issues
      if (message.toLowerCase().includes("invalid login credentials")) {
        setError("Invalid email or password. If you just signed up, please check your email to confirm your account first.")
      } else if (message.toLowerCase().includes("email not confirmed")) {
        setError("Please check your email and click the confirmation link before logging in.")
      } else {
        setError(message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleLogin} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 bg-[rgba(255,255,255,0.03)]"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link
            href="/auth/login"
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Forgot?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-11 bg-[rgba(255,255,255,0.03)]"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoading}
        className="h-11 bg-[#00e5ff] font-medium text-[#03121a] hover:bg-[#00e5ff]/90 glow-cyan"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Logging in...
          </>
        ) : (
          "Log in to lab"
        )}
      </Button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Returning specimen"
      title="Welcome back to the lab"
      subtitle="Resume today's plan, keep your streak alive, and pick up exactly where you left off."
      footer={
        <>
          New to NEET-LAB?{" "}
          <Link
            href="/auth/sign-up"
            className="font-medium text-[#00e5ff] hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-[280px]" aria-busy="true" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
