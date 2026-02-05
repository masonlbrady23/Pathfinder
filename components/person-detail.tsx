"use client"

import React from "react"

import type { PersonDossier } from "@/lib/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Building2,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  X,
  Trash2,
  Maximize2,
  Minimize2,
} from "lucide-react"
import { useState } from "react"

interface PersonDetailProps {
  person: PersonDossier | null
  open: boolean
  onClose: () => void
  onUpdate: (id: string, updates: Partial<PersonDossier>) => void
  onDelete: (id: string) => void
  fullscreen?: boolean
  onToggleFullscreen?: () => void
}

export function PersonDetail({
  person,
  open,
  onClose,
  onUpdate,
  onDelete,
  fullscreen = false,
  onToggleFullscreen,
}: PersonDetailProps) {
  const [copied, setCopied] = useState(false)
  const [notes, setNotes] = useState(person?.notes || "")

  if (!person) return null

  const copyEmail = () => {
    if (person.outreachEmail?.body) {
      navigator.clipboard.writeText(person.outreachEmail.body)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleStatusChange = (status: PersonDossier["status"]) => {
    onUpdate(person.id, {
      status,
      dateContacted: status === "Contacted" ? new Date().toISOString() : person.dateContacted,
    })
  }

  const handleNotesBlur = () => {
    if (notes !== person.notes) {
      onUpdate(person.id, { notes })
    }
  }

  const confidenceColors = {
    High: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    Medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    Low: "bg-red-500/20 text-red-400 border-red-500/30",
  }

  const headerContent = (
    <div className="px-6 py-4 border-b border-border">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {person.name}
          </h2>
          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Building2 className="size-3.5" />
              {person.role} at {person.company}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {person.location}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={confidenceColors[person.confidenceLevel]}
          >
            {person.confidenceLevel} Confidence
          </Badge>
          {onToggleFullscreen && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              onClick={onToggleFullscreen}
            >
              {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            <X className="size-4" />
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-3 mt-4">
        <a
          href={person.linkedInUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          <ExternalLink className="size-3.5" />
          LinkedIn Profile
        </a>
        <span className="text-muted-foreground">|</span>
        <span className="text-sm text-muted-foreground">
          Connection: {person.connectionType}
        </span>
      </div>
    </div>
  )

  const mainContent = (
    <ScrollArea className={fullscreen ? "h-[calc(100vh-140px)]" : "h-[calc(90vh-180px)]"}>
      <div className="p-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="mb-6 bg-secondary">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="trajectory">Career</TabsTrigger>
            <TabsTrigger value="news">AI News</TabsTrigger>
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="email">Outreach</TabsTrigger>
            <TabsTrigger value="status">Status</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Section title="Why This Person Matters">
              <p className="text-foreground leading-relaxed">
                {person.whyThisPersonMatters}
              </p>
            </Section>

            {person.relevanceToPath && (
              <Section title="Relevance to Your Path">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-1">
                      Similarities
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {person.relevanceToPath.similarities || "Not available"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-1">
                      Valuable Differences
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {person.relevanceToPath.differences || "Not available"}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-1">
                      What You Can Learn
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {person.relevanceToPath.uniqueLearnings || "Not available"}
                    </p>
                  </div>
                </div>
              </Section>
            )}

            {person.potentialTensions?.length > 0 && (
              <Section title="Potential Points of Tension">
                <ul className="space-y-1">
                  {person.potentialTensions.map((tension, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                      <span className="text-amber-400 mt-1.5 text-xs">!</span>
                      {tension}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {person.whatICanOffer?.length > 0 && (
              <Section title="What You Can Offer Them">
                <ul className="space-y-1">
                  {person.whatICanOffer.map((offer, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                      <span className="text-emerald-400 mt-1.5 text-xs">+</span>
                      {offer}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </TabsContent>

          <TabsContent value="trajectory" className="space-y-6">
            {person.careerTrajectory && (
              <Section title="Career Trajectory">
                <div className="space-y-6">
                  <TrajectoryStep
                    label="Starting Point"
                    content={person.careerTrajectory.startingPoint || "Not available"}
                    step={1}
                  />
                  <TrajectoryStep
                    label="Transition Moment"
                    content={person.careerTrajectory.transitionMoment || "Not available"}
                    step={2}
                  />
                  <TrajectoryStep
                    label="Current State"
                    content={person.careerTrajectory.currentState || "Not available"}
                    step={3}
                  />
                  <TrajectoryStep
                    label="Pattern"
                    content={person.careerTrajectory.pattern || "Not available"}
                    step={4}
                  />
                </div>
              </Section>
            )}

            {(person.sources?.length > 0 || person.unverifiedItems?.length > 0) && (
              <Section title="Sources & Verification">
                {person.sources?.length > 0 && (
                  <div className="space-y-2">
                    {person.sources.map((source, i) => (
                      <div
                        key={i}
                        className="text-sm flex items-start gap-2"
                      >
                        <span className="font-medium text-foreground min-w-[80px]">
                          {source.source}:
                        </span>
                        <span className="text-muted-foreground">
                          {source.info}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {person.unverifiedItems?.length > 0 && (
                  <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                    <h4 className="text-sm font-medium text-amber-400 mb-2">
                      Unverified Items
                    </h4>
                    <ul className="space-y-1">
                      {person.unverifiedItems.map((item, i) => (
                        <li key={i} className="text-sm text-amber-300/80">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Section>
            )}
          </TabsContent>

          <TabsContent value="news" className="space-y-6">
            <Section title="Recent News & Conversation Hooks">
              <div className="space-y-2">
                {person.recentNews?.length > 0 ? (
                  person.recentNews.map((news, i) => (
                    <div
                      key={i}
                      className="text-sm text-muted-foreground pl-3 border-l-2 border-primary/30"
                    >
                      {news}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    No recent news found
                  </p>
                )}
              </div>
              {person.conversationHooks?.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-foreground mb-2">
                    Conversation Hooks
                  </h4>
                  <ul className="space-y-1">
                    {person.conversationHooks.map((hook, i) => (
                      <li
                        key={i}
                        className="text-sm text-muted-foreground flex items-start gap-2"
                      >
                        <span className="text-primary mt-1.5 text-xs">-</span>
                        {hook}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Section>
          </TabsContent>

          <TabsContent value="questions" className="space-y-6">
            <QuestionSection
              title="Warm-up (Rapport Building)"
              questions={person.targetedQuestions.warmup}
            />
            <QuestionSection
              title="About Their Current Role"
              questions={person.targetedQuestions.currentRole}
            />
            <QuestionSection
              title="About Their Company"
              questions={person.targetedQuestions.company}
            />
            <QuestionSection
              title="About Their Transition Path"
              questions={person.targetedQuestions.transitionPath}
            />
            <QuestionSection
              title="Career Advice"
              questions={person.targetedQuestions.careerAdvice}
            />
            <QuestionSection
              title="Closing"
              questions={person.targetedQuestions.closing}
            />
          </TabsContent>

          <TabsContent value="email" className="space-y-6">
            <Section title="Outreach Email">
              {person.outreachEmail ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">
                      Subject Line
                    </h4>
                    <div className="p-3 bg-secondary rounded-lg border border-border">
                      <p className="text-sm text-foreground font-medium">
                        {person.outreachEmail.subjectLine || "No subject line"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium text-foreground">
                        Email Body
                      </h4>
                      {person.outreachEmail.body && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={copyEmail}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {copied ? (
                            <>
                              <Check className="size-3.5 mr-1.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="size-3.5 mr-1.5" />
                              Copy
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                    <div className="p-4 bg-secondary rounded-lg border border-border">
                      <pre className="text-sm text-foreground whitespace-pre-wrap font-sans leading-relaxed">
                        {person.outreachEmail.body || "No email body generated"}
                      </pre>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No outreach email generated yet
                </p>
              )}
            </Section>
          </TabsContent>

          <TabsContent value="status" className="space-y-6">
            <Section title="Outreach Status">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Current Status
                  </label>
                  <Select
                    value={person.status}
                    onValueChange={handleStatusChange}
                  >
                    <SelectTrigger className="w-full max-w-xs bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Started">Not Started</SelectItem>
                      <SelectItem value="Contacted">Contacted</SelectItem>
                      <SelectItem value="Responded">Responded</SelectItem>
                      <SelectItem value="Meeting Scheduled">
                        Meeting Scheduled
                      </SelectItem>
                      <SelectItem value="Met">Met</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {person.dateContacted && (
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1 block">
                      Date Contacted
                    </label>
                    <p className="text-sm text-muted-foreground">
                      {new Date(person.dateContacted).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </Section>

            <Section title="Notes">
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={handleNotesBlur}
                placeholder="Add notes about this contact..."
                className="min-h-[150px] bg-secondary border-border resize-none"
              />
            </Section>

            <div className="pt-4 border-t border-border">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (confirm("Are you sure you want to delete this person?")) {
                    onDelete(person.id)
                    onClose()
                  }
                }}
              >
                <Trash2 className="size-3.5 mr-1.5" />
                Delete Person
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  )

  // Fullscreen mode - render as full page overlay
  if (fullscreen && open) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        {headerContent}
        {mainContent}
      </div>
    )
  }

  // Normal mode - render as dialog
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent showCloseButton={false} className="p-0 bg-card border-border max-w-4xl h-[90vh]">
        <DialogTitle className="sr-only">{person.name} - Profile Details</DialogTitle>
        {headerContent}
        {mainContent}
      </DialogContent>
    </Dialog>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
        {title}
      </h3>
      {children}
    </div>
  )
}

function TrajectoryStep({
  label,
  content,
  step,
}: {
  label: string
  content: string
  step: number
}) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="size-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-sm font-medium text-primary">
          {step}
        </div>
        {step < 4 && <div className="w-px h-full bg-border mt-2" />}
      </div>
      <div className="flex-1 pb-2">
        <h4 className="text-sm font-medium text-foreground mb-1">{label}</h4>
        <p className="text-sm text-muted-foreground">{content}</p>
      </div>
    </div>
  )
}

function QuestionSection({
  title,
  questions,
}: {
  title: string
  questions?: string[]
}) {
  if (!questions || questions.length === 0) {
    return null
  }
  return (
    <Section title={title}>
      <ul className="space-y-2">
        {questions.map((q, i) => (
          <li
            key={i}
            className="text-sm text-muted-foreground pl-4 border-l-2 border-primary/30 hover:border-primary transition-colors"
          >
            {q}
          </li>
        ))}
      </ul>
    </Section>
  )
}
