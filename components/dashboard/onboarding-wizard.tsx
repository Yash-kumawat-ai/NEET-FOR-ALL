"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { saveOnboardingAction } from "@/app/dashboard/onboarding/actions"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface OnboardingWizardProps {
  userId: string
}

const TARGET_OPTIONS = [
  { value: "NEET 2026", label: "NEET 2026", description: "The upcoming exam cycle" },
  { value: "NEET 2027", label: "NEET 2027", description: "One year of preparation" },
  { value: "NEET 2028+", label: "NEET 2028+", description: "Long-term preparation" },
]

const SCHEDULE_OPTIONS = [
  { value: 4, label: "4 hours", description: "Moderate study routine" },
  { value: 5, label: "5 hours", description: "Balanced approach" },
  { value: 6, label: "6 hours", description: "Standard prep time" },
  { value: 7, label: "7 hours", description: "Intensive preparation" },
  { value: 8, label: "8+ hours", description: "Maximum dedication" },
]

const FOCUS_SUBJECTS = [
  { value: "Physics", label: "Physics", description: "Conceptual & numerical" },
  { value: "Chemistry", label: "Chemistry", description: "Organic, Inorganic & Physical" },
  { value: "Biology", label: "Biology", description: "Botany & Zoology" },
]

export function OnboardingWizard({ userId }: OnboardingWizardProps) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    target_exam: "",
    daily_study_hours: 0,
    focus_subjects: [] as string[],
  })

  const handleNext = () => {
    if (step < 3) setStep(step + 1)
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const result = await saveOnboardingAction({
        target_exam: formData.target_exam,
        daily_study_hours: formData.daily_study_hours,
        focus_subjects: formData.focus_subjects,
        onboarding_complete: true,
      })
      if (result.ok) {
        router.push("/dashboard")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const canProceed = () => {
    if (step === 1) return formData.target_exam !== ""
    if (step === 2) return formData.daily_study_hours > 0
    if (step === 3) return formData.focus_subjects.length > 0
    return false
  }

  return (
    <div className="relative">
      <div className="flex items-center justify-center gap-3 mb-10">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-3">
            <div
              className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 border-2",
                step === s
                  ? "border-[#00e5ff] bg-[#00e5ff]/10 text-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.2)]"
                  : step > s
                  ? "border-[#00e5ff] bg-[#00e5ff] text-background"
                  : "border-muted-foreground/30 text-muted-foreground/50"
              )}
            >
              {step > s ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                s
              )}
            </div>
            {s < 3 && (
              <div className={cn("w-16 h-0.5 transition-colors duration-300", step > s ? "bg-[#00e5ff]" : "bg-muted-foreground/20")} />
            )}
          </div>
        ))}
      </div>

      <div className="relative overflow-hidden">
        <div
          className="transition-all duration-500 ease-out"
          style={{
            transform: `translateX(-${(step - 1) * 100}%)`,
          }}
        >
          <div className="grid grid-cols-1 gap-8 w-full">
            <Step1
              value={formData.target_exam}
              onChange={(v) => setFormData({ ...formData, target_exam: v })}
            />
            <Step2
              value={formData.daily_study_hours}
              onChange={(v) => setFormData({ ...formData, daily_study_hours: v })}
            />
            <Step3
              value={formData.focus_subjects}
              onChange={(v) => setFormData({ ...formData, focus_subjects: v })}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-10">
        <Button
          variant="ghost"
          onClick={handleBack}
          disabled={step === 1}
          className="text-muted-foreground hover:text-foreground"
        >
          <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Button>

        {step < 3 ? (
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="bg-[#00e5ff] hover:bg-[#00e5ff]/90 text-background font-semibold"
          >
            Next
            <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={!canProceed() || isSubmitting}
            className="bg-[#00e5ff] hover:bg-[#00e5ff]/90 text-background font-semibold min-w-[160px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                Start your journey
                <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  )
}

function Step1({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-foreground">
          Which NEET exam are you targeting?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose your target exam year
        </p>
      </div>

      <RadioGroup value={value} onValueChange={onChange} className="space-y-3">
        {TARGET_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200",
              "bg-card/50 backdrop-blur-sm",
              "hover:border-[#00e5ff]/30 hover:bg-[#00e5ff]/5",
              value === option.value
                ? "border-[#00e5ff] bg-[#00e5ff]/10 shadow-[0_0_30px_rgba(0,229,255,0.1)]"
                : "border-border"
            )}
          >
            <RadioGroupItem value={option.value} className="border-2 border-[#00e5ff] data-[state=checked]:bg-[#00e5ff] data-[state=checked]:border-[#00e5ff]" />
            <div className="flex-1">
              <span className="font-semibold text-foreground">{option.label}</span>
              <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
            </div>
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}

function Step2({
  value,
  onChange,
}: {
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-foreground">
          How many hours can you study daily?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Be honest with yourself — quality matters more than quantity
        </p>
      </div>

      <RadioGroup
        value={value.toString()}
        onValueChange={(v) => onChange(parseInt(v))}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
      >
        {SCHEDULE_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex flex-col items-center justify-center p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 text-center",
              "bg-card/50 backdrop-blur-sm",
              "hover:border-[#00e5ff]/30 hover:bg-[#00e5ff]/5",
              value === option.value
                ? "border-[#00e5ff] bg-[#00e5ff]/10 shadow-[0_0_30px_rgba(0,229,255,0.1)]"
                : "border-border"
            )}
          >
            <RadioGroupItem value={option.value.toString()} className="sr-only" />
            <span className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-foreground">
              {option.label}
            </span>
            <span className="text-xs text-muted-foreground mt-1.5">
              {option.description}
            </span>
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}

function Step3({
  value,
  onChange,
}: {
  value: string[]
  onChange: (v: string[]) => void
}) {
  const toggleSubject = (subject: string) => {
    if (value.includes(subject)) {
      onChange(value.filter((s) => s !== subject))
    } else {
      onChange([...value, subject])
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-foreground">
          Which subject needs the most attention?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Select all that apply — we&apos;ll prioritize this for you
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {FOCUS_SUBJECTS.map((subject) => (
          <label
            key={subject.value}
            className={cn(
              "flex items-center gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all duration-200",
              "bg-card/50 backdrop-blur-sm",
              "hover:border-[#00e5ff]/30 hover:bg-[#00e5ff]/5",
              value.includes(subject.value)
                ? "border-[#00e5ff] bg-[#00e5ff]/10 shadow-[0_0_30px_rgba(0,229,255,0.1)]"
                : "border-border"
            )}
          >
            <Checkbox
              checked={value.includes(subject.value)}
              onCheckedChange={() => toggleSubject(subject.value)}
              className="border-2 border-[#00e5ff] data-[state=checked]:bg-[#00e5ff] data-[state=checked]:border-[#00e5ff]"
            />
            <div className="flex-1">
              <span className="font-semibold text-foreground">{subject.label}</span>
              <p className="text-xs text-muted-foreground mt-0.5">{subject.description}</p>
            </div>
            <div
              className={cn(
                "w-3 h-3 rounded-full transition-all duration-200",
                value.includes(subject.value) ? "bg-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.5)]" : "bg-muted-foreground/30"
              )}
            />
          </label>
        ))}
      </div>
    </div>
  )
}