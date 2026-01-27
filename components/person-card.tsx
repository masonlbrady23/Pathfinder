"use client"

import type { PersonDossier } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, MapPin, Link2, ArrowUpRight, Trash2 } from "lucide-react"

interface PersonCardProps {
  person: PersonDossier
  onClick: () => void
  onDelete?: (id: string) => void
}

export function PersonCard({ person, onClick, onDelete }: PersonCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onDelete && confirm(`Delete ${person.name}?`)) {
      onDelete(person.id)
    }
  }
  const confidenceColors = {
    High: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    Medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    Low: "bg-red-500/20 text-red-400 border-red-500/30",
  }

  const statusColors = {
    "Not Started": "bg-muted text-muted-foreground",
    Contacted: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    Responded: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    "Meeting Scheduled": "bg-amber-500/20 text-amber-400 border-amber-500/30",
    Met: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    Completed: "bg-primary/20 text-primary border-primary/30",
  }

  return (
    <Card
      onClick={onClick}
      className="group cursor-pointer bg-card border-border hover:border-primary/50 transition-all duration-200 hover:bg-secondary/50 p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-foreground truncate text-lg">
              {person.name}
            </h3>
            <ArrowUpRight className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <p className="text-sm text-muted-foreground truncate">{person.role}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge
            variant="outline"
            className={`text-xs ${confidenceColors[person.confidenceLevel]}`}
          >
            {person.confidenceLevel}
          </Badge>
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="size-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Building2 className="size-3.5 shrink-0" />
          <span className="truncate">{person.company}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{person.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link2 className="size-3.5 shrink-0" />
          <span className="truncate">{person.connectionType}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {person.whyThisPersonMatters}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Badge
          variant="outline"
          className={`text-xs ${statusColors[person.status]}`}
        >
          {person.status}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {new Date(person.createdAt).toLocaleDateString()}
        </span>
      </div>
    </Card>
  )
}
