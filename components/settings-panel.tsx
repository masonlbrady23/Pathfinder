"use client"

import React from "react"

import type { SearchSettings } from "@/lib/types"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { RotateCcw } from "lucide-react"
import { getDefaultPrompt } from "@/lib/store"

interface SettingsPanelProps {
  open: boolean
  onClose: () => void
  settings: SearchSettings
  onUpdate: (settings: SearchSettings) => void
}

export function SettingsPanel({
  open,
  onClose,
  settings,
  onUpdate,
}: SettingsPanelProps) {
  const handleResultCountChange = (value: number[]) => {
    onUpdate({ ...settings, resultCount: value[0] })
  }

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ ...settings, prompt: e.target.value })
  }

  const handleResetPrompt = () => {
    if (confirm("Reset prompt to default? Your custom prompt will be lost.")) {
      onUpdate({ ...settings, prompt: getDefaultPrompt() })
    }
  }

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl bg-card border-border"
      >
        <SheetHeader>
          <SheetTitle className="text-foreground">Search Settings</SheetTitle>
          <SheetDescription>
            Configure your research parameters and AI prompt.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] mt-8 pr-4">
          <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-foreground">Results per Search</Label>
              <span className="text-sm font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                {settings.resultCount}
              </span>
            </div>
            <Slider
              value={[settings.resultCount]}
              onValueChange={handleResultCountChange}
              min={1}
              max={20}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Number of people to find in each search (1-20)
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-foreground">Research Prompt</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetPrompt}
                className="text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5 mr-1.5" />
                Reset to Default
              </Button>
            </div>
            <Textarea
              value={settings.prompt}
              onChange={handlePromptChange}
              className="min-h-[400px] font-mono text-xs bg-secondary border-border resize-none"
              placeholder="Enter your research prompt..."
            />
            <p className="text-xs text-muted-foreground">
              This prompt will be sent to the AI when searching for people. Modify
              it to change the criteria, output format, or any other aspect of the
              research.
            </p>
          </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
