"use client"

import React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Settings, Loader2 } from "lucide-react"
import { useState } from "react"

interface SearchBarProps {
  onSearch: (query: string) => void
  onOpenSettings: () => void
  isSearching: boolean
  resultCount: number
}

export function SearchBar({
  onSearch,
  onOpenSettings,
  isSearching,
  resultCount,
}: SearchBarProps) {
  const [query, setQuery] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim() && !isSearching) {
      onSearch(query.trim())
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-3">
      <div className="relative flex-1 max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for people (e.g., 'Stanford GSB alumni at Anthropic')"
          className="pl-10 bg-secondary border-border focus-visible:ring-primary"
          disabled={isSearching}
        />
      </div>
      <Button
        type="submit"
        disabled={isSearching || !query.trim()}
        className="bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {isSearching ? (
          <>
            <Loader2 className="size-4 mr-2 animate-spin" />
            Searching...
          </>
        ) : (
          <>
            <Search className="size-4 mr-2" />
            Find {resultCount}
          </>
        )}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onOpenSettings}
        className="border-border hover:bg-secondary bg-transparent"
      >
        <Settings className="size-4" />
      </Button>
    </form>
  )
}
