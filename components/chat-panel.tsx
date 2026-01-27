"use client"

import React from "react"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, Loader2, AlertCircle, RotateCcw } from "lucide-react"
import type { PersonDossier } from "@/lib/types"

interface ChatPanelProps {
  people: PersonDossier[]
}

export function ChatPanel({ people }: ChatPanelProps) {
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const context = JSON.stringify(
    people.map((p) => ({
      name: p.name,
      company: p.company,
      role: p.role,
      location: p.location,
      connectionType: p.connectionType,
      status: p.status,
      whyThisPersonMatters: p.whyThisPersonMatters,
      careerTrajectory: p.careerTrajectory,
      relevanceToPath: p.relevanceToPath,
      notes: p.notes,
    })),
    null,
    2
  )

  const { messages, sendMessage, status, error, reload } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { context },
    }),
  })

  const isLoading = status === "streaming" || status === "submitted"
  const hasError = status === "error" || !!error

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput("")
  }

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 px-4" ref={scrollRef}>
        <div className="py-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <Bot className="size-10 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-sm text-muted-foreground">
                Ask me anything about your research
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                I can help you analyze contacts, compare career paths, or suggest outreach strategies
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
              >
                {message.role === "assistant" && (
                  <div className="size-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="size-4 text-primary" />
                  </div>
                )}
                <div
                  className={`rounded-lg px-3 py-2 max-w-[85%] ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-foreground"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {message.parts.map((part, index) => {
                      if (part.type === "text") {
                        return <span key={index}>{part.text}</span>
                      }
                      return null
                    })}
                  </p>
                </div>
                {message.role === "user" && (
                  <div className="size-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="size-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))
          )}
          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex gap-3">
              <div className="size-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Bot className="size-4 text-primary" />
              </div>
              <div className="rounded-lg px-3 py-2 bg-secondary">
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
          {hasError && (
            <div className="flex gap-3">
              <div className="size-7 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="size-4 text-destructive" />
              </div>
              <div className="rounded-lg px-3 py-2 bg-destructive/10 text-destructive">
                <p className="text-sm mb-2">
                  {error?.message || "Something went wrong. Please try again."}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => reload()}
                  className="text-xs"
                >
                  <RotateCcw className="size-3 mr-1" />
                  Retry
                </Button>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <form onSubmit={handleSubmit} className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your contacts..."
            className="flex-1 bg-secondary border-border"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="icon"
            disabled={isLoading || !input.trim()}
            className="bg-primary hover:bg-primary/90"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  )
}
