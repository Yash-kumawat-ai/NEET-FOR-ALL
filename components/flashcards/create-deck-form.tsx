"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { createDeckAction, generateCardsForTopicAction, saveGeneratedCardsAction, loadSubjectsAction, loadChaptersAction, loadTopicsAction } from "@/app/dashboard/flashcards/actions"
import { useToast } from "@/components/ui/use-toast"
import { BookOpen, Loader2, Eye } from "lucide-react"

type Subject = { id: string; name: string; color: string }
type Chapter = { id: string; name: string }
type Topic = { id: string; name: string; summary: string | null }

type GeneratedCard = { front: string; back: string; source_type: string; topic_id: string | null }

export function CreateDeckForm() {
  const router = useRouter()
  const { toast } = useToast()

  const [name, setName] = useState("")
  const [subjectId, setSubjectId] = useState<string>("")
  const [chapterId, setChapterId] = useState<string>("")
  const [topicId, setTopicId] = useState<string>("")
  const [cardCount, setCardCount] = useState(10)

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [topics, setTopics] = useState<Topic[]>([])

  const [generatedCards, setGeneratedCards] = useState<GeneratedCard[]>([])
  const [topicName, setTopicName] = useState("")

  const [loadingSubjects, setLoadingSubjects] = useState(false)
  const [loadingChapters, setLoadingChapters] = useState(false)
  const [loadingTopics, setLoadingTopics] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [created, setCreated] = useState(false)

  const loadSubjects = async () => {
    setLoadingSubjects(true)
    try {
      const data = await loadSubjectsAction()
      setSubjects(data)
    } finally {
      setLoadingSubjects(false)
    }
  }

  const loadChapters = async (sid: string) => {
    setLoadingChapters(true)
    setChapterId("")
    setTopicId("")
    setTopics([])
    try {
      const data = await loadChaptersAction(sid)
      setChapters(data)
    } finally {
      setLoadingChapters(false)
    }
  }

  const loadTopics = async (cid: string) => {
    setLoadingTopics(true)
    setTopicId("")
    try {
      const data = await loadTopicsAction(cid)
      setTopics(data)
    } finally {
      setLoadingTopics(false)
    }
  }

  const handleSubjectChange = async (sid: string) => {
    setSubjectId(sid)
    if (sid) {
      if (subjects.length === 0) {
        const data = await loadSubjectsAction()
        setSubjects(data)
      }
      await loadChapters(sid)
    }
  }

  const handleChapterChange = async (cid: string) => {
    setChapterId(cid)
    if (cid) {
      await loadTopics(cid)
    }
  }

  const handleGenerateCards = async () => {
    if (!topicId) {
      toast({ title: "Please select a topic", variant: "destructive" })
      return
    }

    setGenerating(true)
    try {
      const result = await generateCardsForTopicAction(topicId, topicId, cardCount)
      if (result.ok) {
        setGeneratedCards(result.cards)
        setTopicName(result.topicName ?? "")
        toast({ title: `Generated ${result.cards.length} cards` })
      } else {
        toast({ title: result.error ?? "Generation failed", variant: "destructive" })
      }
    } finally {
      setGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast({ title: "Please enter a deck name", variant: "destructive" })
      return
    }

    setSaving(true)
    try {
      const deckResult = await createDeckAction(name.trim(), subjectId || undefined)
      if (!deckResult.ok) {
        toast({ title: deckResult.error ?? "Failed to create deck", variant: "destructive" })
        return
      }

      const deckId = deckResult.deckId

      if (generatedCards.length > 0) {
        const cardResult = await saveGeneratedCardsAction(deckId, generatedCards)
        if (!cardResult.ok) {
          toast({ title: cardResult.error ?? "Failed to save cards", variant: "destructive" })
          return
        }
        toast({ title: `Deck created with ${cardResult.count} cards` })
      } else {
        toast({ title: "Deck created" })
      }

      setCreated(true)
      router.push("/dashboard/flashcards")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Deck Settings</h2>

        <div className="space-y-2">
          <Label htmlFor="deck-name">Deck Name</Label>
          <Input
            id="deck-name"
            placeholder="e.g., Cell Biology Essentials"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <select
              id="subject"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={subjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
              onFocus={() => subjects.length === 0 && loadSubjects()}
            >
              <option value="">Select subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {subjectId && (
            <div className="space-y-2">
              <Label htmlFor="chapter">Chapter</Label>
              <select
                id="chapter"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={chapterId}
                onChange={(e) => handleChapterChange(e.target.value)}
                disabled={loadingChapters}
              >
                <option value="">Select chapter</option>
                {chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {chapterId && (
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <select
                id="topic"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                disabled={loadingTopics}
              >
                <option value="">Select topic</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="count">Number of Cards</Label>
            <Input
              id="count"
              type="number"
              min={5}
              max={50}
              value={cardCount}
              onChange={(e) => setCardCount(Number(e.target.value))}
            />
          </div>
        </div>

        <Button
          onClick={handleGenerateCards}
          disabled={!topicId || generating}
          className="w-full"
        >
          {generating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <BookOpen className="mr-2 h-4 w-4" />
          )}
          {generating ? "Generating..." : "Generate Cards from Topic"}
        </Button>
      </div>

      {generatedCards.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {generatedCards.length} Cards Generated
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setGeneratedCards([])}
            >
              Clear
            </Button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {generatedCards.map((card, i) => (
              <Card key={i} className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {card.source_type === "ncert_cloze"
                      ? "Cloze"
                      : card.source_type === "diamond"
                        ? "Concept"
                        : "Custom"}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-medium">{card.front}</div>
                  <div className="text-sm text-muted-foreground">
                    <Eye className="mr-1 inline h-3 w-3" />
                    {card.back}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => router.back()}
          disabled={saving}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving || (!name.trim() && generatedCards.length === 0)}
          className="flex-1"
        >
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          {saving ? "Saving..." : "Create Deck"}
        </Button>
      </div>
    </div>
  )
}
