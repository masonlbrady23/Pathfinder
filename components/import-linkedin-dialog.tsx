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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2, Linkedin, Sparkles } from "lucide-react"

interface ImportLinkedInDialogProps {
  open: boolean
  onClose: () => void
  onImport: (linkedInUrl: string, notes?: string) => Promise<void>
}

export function ImportLinkedInDialog({
  open,
  onClose,
  onImport,
}: ImportLinkedInDialogProps) {
  const [linkedInUrl, setLinkedInUrl] = useState("")
  const [notes, setNotes] = useState("")
  const [isImporting, setIsImporting] = useState(false)
  const [error, setError] = useState("")

  const validateUrl = (url: string): boolean => {
    const linkedInPattern = /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/i
    return linkedInPattern.test(url.trim())
  }

  const handleImport = async () => {
    setError("")

    if (!linkedInUrl.trim()) {
      setError("Please enter a LinkedIn URL")
      return
    }

    if (!validateUrl(linkedInUrl)) {
      setError("Please enter a valid LinkedIn profile URL (e.g., https://linkedin.com/in/username)")
      return
    }

    setIsImporting(true)
    try {
      await onImport(linkedInUrl.trim(), notes.trim() || undefined)
      setLinkedInUrl("")
      setNotes("")
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import profile")
    } finally {
      setIsImporting(false)
    }
  }

  const handleClose = () => {
    if (!isImporting) {
      setLinkedInUrl("")
      setNotes("")
      setError("")
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Linkedin className="size-5 text-[#0A66C2]" />
            Import LinkedIn Profile
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Enter a LinkedIn profile URL to research and add to your network
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="linkedin-url" className="text-sm font-medium text-foreground">
              LinkedIn Profile URL
            </Label>
            <Input
              id="linkedin-url"
              value={linkedInUrl}
              onChange={(e) => {
                setLinkedInUrl(e.target.value)
                setError("")
              }}
              placeholder="https://linkedin.com/in/username"
              className="bg-secondary border-border"
              disabled={isImporting}
            />
            <p className="text-xs text-muted-foreground">
              Example: https://linkedin.com/in/satyanadella
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-medium text-foreground">
              Notes (Optional)
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any context about why you're interested in this person..."
              className="bg-secondary border-border resize-none h-20"
              disabled={isImporting}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isImporting}
            className="border-border bg-transparent"
          >
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={isImporting || !linkedInUrl.trim()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isImporting ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Researching...
              </>
            ) : (
              <>
                <Sparkles className="size-4 mr-2" />
                Import & Research
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
