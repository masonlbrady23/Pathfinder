"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Loader2, UserPlus, Sparkles } from "lucide-react"

interface FindPeopleDialogProps {
  open: boolean
  onClose: () => void
  prompt: string
  onFind: (additionalCriteria: string, count: number) => Promise<void>
}

export function FindPeopleDialog({
  open,
  onClose,
  prompt,
  onFind,
}: FindPeopleDialogProps) {
  const [additionalCriteria, setAdditionalCriteria] = useState("")
  const [count, setCount] = useState(5)
  const [isSearching, setIsSearching] = useState(false)

  const handleFind = async () => {
    setIsSearching(true)
    try {
      await onFind(additionalCriteria, count)
      setAdditionalCriteria("")
      onClose()
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <UserPlus className="size-5 text-primary" />
            Find More People
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Use AI to discover new contacts matching your criteria
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">
              Current Search Prompt
            </Label>
            <ScrollArea className="h-40 rounded-lg border border-border bg-secondary/50">
              <pre className="p-3 text-xs text-muted-foreground whitespace-pre-wrap font-mono">
                {prompt}
              </pre>
            </ScrollArea>
            <p className="text-xs text-muted-foreground">
              You can edit this prompt in Settings
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="criteria" className="text-sm font-medium text-foreground">
              Additional Criteria (Optional)
            </Label>
            <Textarea
              id="criteria"
              value={additionalCriteria}
              onChange={(e) => setAdditionalCriteria(e.target.value)}
              placeholder="e.g., Focus on people at Series B+ startups, or people who transitioned from consulting..."
              className="bg-secondary border-border resize-none h-24"
            />
            <p className="text-xs text-muted-foreground">
              Add specific requirements for this search
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-foreground">
                Number of People to Find
              </Label>
              <span className="text-sm font-medium text-primary">{count}</span>
            </div>
            <Slider
              value={[count]}
              onValueChange={([value]) => setCount(value)}
              min={1}
              max={10}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1 person</span>
              <span>10 people</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSearching}
            className="border-border bg-transparent"
          >
            Cancel
          </Button>
          <Button
            onClick={handleFind}
            disabled={isSearching}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isSearching ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Sparkles className="size-4 mr-2" />
                Find {count} {count === 1 ? "Person" : "People"}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
