"use client"

import { Users, Search } from "lucide-react"

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4">
      <div className="size-16 rounded-full bg-secondary flex items-center justify-center mb-6">
        <Users className="size-8 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-semibold text-foreground mb-2">
        No people yet
      </h2>
      <p className="text-muted-foreground text-center max-w-md mb-6">
        Start your research by searching for people who match your criteria. The
        AI will find and compile detailed dossiers for each person.
      </p>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Search className="size-4" />
        <span>Try searching for "Stanford GSB alumni in robotics"</span>
      </div>
    </div>
  )
}
