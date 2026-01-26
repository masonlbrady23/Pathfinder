"use client"

import { useState, useEffect, useCallback } from "react"
import type { PersonDossier, SearchSettings, AppState } from "@/lib/types"
import {
  getInitialState,
  saveState,
  addPerson,
  updatePerson,
  deletePerson,
} from "@/lib/store"
import { PersonCard } from "@/components/person-card"
import { PersonDetail } from "@/components/person-detail"
import { SettingsPanel } from "@/components/settings-panel"
import { ChatPanel } from "@/components/chat-panel"
import { FindPeopleDialog } from "@/components/find-people-dialog"
import { EmptyState } from "@/components/empty-state"
import { Compass, Filter, ArrowUpDown, UserPlus, MessageSquare, X, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"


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

  useEffect(() => {
    const initialState = getInitialState()
    setState(initialState)
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      saveState({ people: state.people, settings: state.settings })
    }
  }, [state.people, state.settings, mounted])

  const handleUpdatePerson = useCallback((id: string, updates: Partial<PersonDossier>) => {
    setState((prev) => ({
      ...prev,
      people: updatePerson(prev.people, id, updates),
    }))
    // Update selected person if it's the one being updated
    if (selectedPerson?.id === id) {
      setSelectedPerson((prev) => (prev ? { ...prev, ...updates } : null))
    }
  }, [selectedPerson?.id])

  const handleDeletePerson = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      people: deletePerson(prev.people, id),
    }))
  }, [])

  const handleUpdateSettings = useCallback((settings: SearchSettings) => {
    setState((prev) => ({ ...prev, settings }))
  }, [])

  const handleFindPeople = useCallback(
    async (additionalCriteria: string, count: number) => {
      setState((prev) => ({ ...prev, isSearching: true }))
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
        const data = await response.json()
        if (data.people && data.people.length > 0) {
          setState((prev) => ({
            ...prev,
            people: data.people.reduce(
              (acc: PersonDossier[], person: Omit<PersonDossier, "id" | "createdAt" | "status">) =>
                addPerson(acc, person),
              prev.people
            ),
          }))
        }
      } catch (error) {
        console.error("Failed to find people:", error)
      } finally {
        setState((prev) => ({ ...prev, isSearching: false }))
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
            <div className="text-sm text-muted-foreground">
              {state.people.length} {state.people.length === 1 ? "person" : "people"} researched
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

        {state.people.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPeople.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                onClick={() => setSelectedPerson(person)}
              />
            ))}
          </div>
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
        className={`fixed right-0 top-0 h-full w-96 bg-card border-l border-border shadow-xl transform transition-transform duration-300 z-50 ${
          chatOpen ? "translate-x-0" : "translate-x-full"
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
