export interface PersonDossier {
  id: string
  name: string
  company: string
  role: string
  linkedInUrl: string
  location: string
  connectionType: string
  confidenceLevel: "High" | "Medium" | "Low"
  confidenceExplanation: string
  whyThisPersonMatters: string
  careerTrajectory: {
    startingPoint: string
    transitionMoment: string
    currentState: string
    pattern: string
  }
  relevanceToPath: {
    similarities: string
    differences: string
    uniqueLearnings: string
  }
  recentNews: string[]
  conversationHooks: string[]
  potentialTensions: string[]
  whatICanOffer: string[]
  targetedQuestions: {
    warmup: string[]
    currentRole: string[]
    company: string[]
    transitionPath: string[]
    careerAdvice: string[]
    closing: string[]
  }
  sources: { source: string; info: string }[]
  unverifiedItems: string[]
  outreachEmail: {
    subjectLine: string
    body: string
  }
  status: "Not Started" | "Contacted" | "Responded" | "Meeting Scheduled" | "Met" | "Completed"
  dateContacted?: string
  response?: string
  notes?: string
  createdAt: string
}

export interface SearchSettings {
  resultCount: number
  prompt: string
}

export interface AppState {
  people: PersonDossier[]
  settings: SearchSettings
  isSearching: boolean
}
