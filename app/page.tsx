"use client"

import { useState, useEffect, useCallback } from "react"
import type { PersonDossier, SearchSettings, AppState } from "@/lib/types"
import {
  getInitialState,
  saveState,
} from "@/lib/store"
import { toast } from "sonner"
import { PersonCard } from "@/components/person-card"
import { PersonDetail } from "@/components/person-detail"
import { SettingsPanel } from "@/components/settings-panel"
import { ChatPanel } from "@/components/chat-panel"
import { FindPeopleDialog } from "@/components/find-people-dialog"
import { EmptyState } from "@/components/empty-state"
import { Compass, Filter, ArrowUpDown, UserPlus, MessageSquare, X, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { NewsFeed } from "@/components/news-feed"


type FilterOption = "all" | "Not Started" | "Contacted" | "Responded" | "Meeting Scheduled" | "Met" | "Completed"
type SortOption = "date" | "name" | "company" | "role"

export default function HomePage() {
  const [state, setState] = useState<AppState>(() => ({
    people: [],
    settings: { resultCount: 5, prompt: "" },
    isSearching: false,
  }))
  const [selectedPerson, setSelectedPerson] = useState<PersonDossier | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [findPeopleOpen, setFindPeopleOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [filter, setFilter] = useState<FilterOption>("all")
  const [sort, setSort] = useState<SortOption>("date")
  const [fullscreen, setFullscreen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [searchingCount, setSearchingCount] = useState(0)
  const [view, setView] = useState<"people" | "news">("people")

  // Fetch people from Supabase on mount
  useEffect(() => {
    async function loadData() {
      try {
        // Load settings from localStorage
        const initialState = getInitialState()
        setState(prev => ({ ...prev, settings: initialState.settings }))

        // Fetch people from API (Supabase)
        const response = await fetch("/api/people")
        if (response.ok) {
          const data = await response.json()
          setState(prev => ({ ...prev, people: data.people || [] }))
        }
      } catch (error) {
        console.error("Failed to load people:", error)
      } finally {
        setMounted(true)
      }
    }
    loadData()
  }, [])

  // Save settings to localStorage (people are in Supabase)
  useEffect(() => {
    if (mounted) {
      saveState({ people: [], settings: state.settings })
    }
  }, [state.settings, mounted])

  const handleUpdatePerson = useCallback(async (id: string, updates: Partial<PersonDossier>) => {
    try {
      const response = await fetch(`/api/people/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      })

      if (response.ok) {
        const data = await response.json()
        setState((prev) => ({
          ...prev,
          people: prev.people.map((p) => (p.id === id ? data.person : p)),
        }))
        // Update selected person if it's the one being updated
        if (selectedPerson?.id === id) {
          setSelectedPerson(data.person)
        }
      }
    } catch (error) {
      console.error("Failed to update person:", error)
      toast.error("Failed to update person")
    }
  }, [selectedPerson?.id])

  const handleDeletePerson = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/people/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }, // Added Content-Type although DELETE usually doesn't need it, for consistency
      })

      if (response.ok) {
        setState((prev) => ({
          ...prev,
          people: prev.people.filter((p) => p.id !== id),
        }))
        toast.success("Person deleted")
      }
    } catch (error) {
      console.error("Failed to delete person:", error)
      toast.error("Failed to delete person")
    }
  }, [])

  const handleUpdateSettings = useCallback((settings: SearchSettings) => {
    setState((prev) => ({ ...prev, settings }))
  }, [])

  const handleFindPeople = useCallback(
    async (additionalCriteria: string, count: number) => {
      setState((prev) => ({ ...prev, isSearching: true }))
      setSearchingCount(count)
      try {
        const response = await fetch("/api/find-people", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: state.settings.prompt,
            additionalCriteria,
            count,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.error || `Request failed with status ${response.status}`)
        }

        const data = await response.json()

        if (!data.people || data.people.length === 0) {
          toast.warning("No people found matching your criteria. Try adjusting your search.")
          return
        }

        // API already saved to Supabase and checked duplicates
        // Just add the returned people to state
        setState((prev) => ({
          ...prev,
          people: [...data.people, ...prev.people],
        }))

        toast.success(`Added ${data.people.length} new ${data.people.length === 1 ? "person" : "people"} to your research`)
      } catch (error) {
        console.error("Failed to find people:", error)
        const message = error instanceof Error ? error.message : "An unexpected error occurred"
        toast.error(`Failed to find people: ${message}`)
      } finally {
        setState((prev) => ({ ...prev, isSearching: false }))
        setSearchingCount(0)
      }
    },
    [state.settings.prompt]
  )

  const filteredPeople = (
    filter === "all"
      ? state.people
      : state.people.filter((p) => p.status === filter)
  ).sort((a, b) => {
    switch (sort) {
      case "name":
        return a.name.localeCompare(b.name)
      case "company":
        return a.company.localeCompare(b.company)
      case "role":
        return a.role.localeCompare(b.role)
      case "date":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
  })

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Compass className="size-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">Pathfinder</h1>
                <p className="text-xs text-muted-foreground">Career Intelligence</p>
              </div>
            </div>

            <div className="flex items-center bg-secondary/50 p-1 rounded-lg border border-border">
              <Button
                variant={view === "people" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setView("people")}
                className={`text-sm ${view === "people" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <UserPlus className="size-4 mr-2" />
                People
              </Button>
              <Button
                variant={view === "news" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setView("news")}
                className={`text-sm ${view === "news" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <div className="size-4 mr-2 flex items-center justify-center">
                  {/* Newspaper icon isn't imported yet, I'll add it or use a similar one if I don't import it. 
                      Actually, I should verify imports. But I'll just use Compass for now or add Newspaper to imports.
                      Wait, previous imports didn't have Newspaper. I need to be careful with imports.
                      I'll stick to icons I have or add imports. 
                      I see 'Compassf', 'UserPlus' etc are imported.
                   */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                    <path d="M18 14h-8" />
                    <path d="M15 18h-5" />
                    <path d="M10 6h8v4h-8V6Z" />
                  </svg>
                </div>
                AI News
              </Button>
            </div>

            <div className="text-sm text-muted-foreground w-[120px] text-right hidden sm:block">
              {view === "people" && (
                <>
                  {state.people.length} {state.people.length === 1 ? "person" : "people"} researched
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === "news" ? (
          <NewsFeed />
        ) : (
          <>
            <div className="flex items-center gap-3 mb-8">
              <Button
                onClick={() => setFindPeopleOpen(true)}
                disabled={state.isSearching}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <UserPlus className="size-4 mr-2" />
                Find More People
              </Button>
              <Button
                variant="outline"
                onClick={() => setChatOpen(!chatOpen)}
                className={`border-border bg-transparent ${chatOpen ? "bg-secondary" : ""}`}
              >
                <MessageSquare className="size-4 mr-2" />
                Ask AI
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSettingsOpen(true)}
                className="border-border hover:bg-secondary bg-transparent"
              >
                <Settings className="size-4" />
              </Button>
            </div>

            {state.people.length > 0 && (
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-medium text-muted-foreground">
                  {filteredPeople.length} of {state.people.length} people
                </h2>
                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="border-border bg-transparent">
                        <ArrowUpDown className="size-3.5 mr-2" />
                        {sort === "date" ? "Date Added" : sort === "name" ? "Name" : sort === "company" ? "Company" : "Role"}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuRadioGroup
                        value={sort}
                        onValueChange={(v) => setSort(v as SortOption)}
                      >
                        <DropdownMenuRadioItem value="date">Date Added</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="company">Company</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="role">Role</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="border-border bg-transparent">
                        <Filter className="size-3.5 mr-2" />
                        {filter === "all" ? "All Status" : filter}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuRadioGroup
                        value={filter}
                        onValueChange={(v) => setFilter(v as FilterOption)}
                      >
                        <DropdownMenuRadioItem value="all">All Status</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="Not Started">Not Started</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="Contacted">Contacted</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="Responded">Responded</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="Meeting Scheduled">Meeting Scheduled</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="Met">Met</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="Completed">Completed</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            )}

            {state.people.length === 0 && searchingCount === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Placeholder cards while searching */}
                {searchingCount > 0 && Array.from({ length: searchingCount }).map((_, index) => (
                  <div
                    key={`searching-${index}`}
                    className="bg-card border border-border rounded-lg p-5 animate-pulse"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Compass className="size-5 text-primary animate-spin" />
                      </div>
                      <div>
                        <div className="h-5 w-32 bg-muted rounded mb-1" />
                        <div className="h-3 w-24 bg-muted rounded" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-full bg-muted rounded" />
                      <div className="h-3 w-3/4 bg-muted rounded" />
                      <div className="h-3 w-1/2 bg-muted rounded" />
                    </div>
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm text-primary font-medium">Researching...</p>
                    </div>
                  </div>
                ))}
                {filteredPeople.map((person) => (
                  <PersonCard
                    key={person.id}
                    person={person}
                    onClick={() => setSelectedPerson(person)}
                    onDelete={handleDeletePerson}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <PersonDetail
        person={selectedPerson}
        open={!!selectedPerson}
        onClose={() => {
          setSelectedPerson(null)
          setFullscreen(false)
        }}
        onUpdate={handleUpdatePerson}
        onDelete={handleDeletePerson}
        fullscreen={fullscreen}
        onToggleFullscreen={() => setFullscreen(!fullscreen)}
      />

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={state.settings}
        onUpdate={handleUpdateSettings}
      />

      <FindPeopleDialog
        open={findPeopleOpen}
        onClose={() => setFindPeopleOpen(false)}
        prompt={state.settings.prompt}
        onFind={handleFindPeople}
      />

      {/* Chat Panel Slide-out */}
      <div
        className={`fixed right-0 top-0 h-full w-96 bg-card border-l border-border shadow-xl transform transition-transform duration-300 z-50 ${chatOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Research Assistant</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setChatOpen(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </Button>
        </div>
        <div className="h-[calc(100%-65px)]">
          <ChatPanel people={state.people} />
        </div>
      </div>

      {/* Chat backdrop */}
      {chatOpen && (
        <div
          className="fixed inset-0 bg-background/50 z-40"
          onClick={() => setChatOpen(false)}
        />
      )}
    </div>
  )
}
