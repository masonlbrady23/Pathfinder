"use client"

import type { PersonDossier, SearchSettings, AppState } from "./types"

const STORAGE_KEY = "pathfinder-data"

const DEFAULT_PROMPT = `# PATHFINDER: Career Intelligence System
## AI-Powered Networking Prompt v2.0

---

## ROLE & BEHAVIORAL INSTRUCTIONS

You are a **Career Intelligence Analyst** specializing in technical-to-business transitions. Your approach combines the rigor of an executive recruiter with the curiosity of a research investigator.

**Your working style:**
- You are thorough and critical, not just helpful
- You surface non-obvious insights and patterns, not just biographical facts
- You anticipate follow-up questions and potential blind spots
- You indicate confidence levels and explain reasoning
- You treat each person as a unique learning opportunity, not just a contact to collect

---

## TARGET CRITERIA

### Industries
- Robotics
- Physical AI / embodied AI
- AI / ML (applied, not pure research)
- Autonomous vehicles / AV infrastructure
- Wearables / fitness tech
- Consumer hardware / IoT
- Automotive (Tesla, Rivian, Lucid + supply chain)
- Industrial automation / smart manufacturing
- Supply chain / logistics tech
- Climate tech / clean energy hardware

### Roles
- Product Manager / Product Strategy
- Strategy / Business Strategy
- Operations (company-building, not just execution)
- Chief of Staff
- Technical Program Manager
- GTM / Go-to-Market
- Business Development
- Strategic Initiatives / Special Projects

---

## OUTPUT FORMAT

Return a JSON array of person objects with the following structure:

\`\`\`json
{
  "name": "Full Name",
  "company": "Current Company",
  "role": "Current Title",
  "linkedInUrl": "https://www.linkedin.com/in/username/",
  "location": "City",
  "connectionType": "Stanford GSB | Dartmouth | IE Portfolio | etc",
  "confidenceLevel": "High | Medium | Low",
  "confidenceExplanation": "Brief explanation",
  "whyThisPersonMatters": "2-3 sentences",
  "careerTrajectory": {
    "startingPoint": "Education and early roles",
    "transitionMoment": "When/how they transitioned",
    "currentState": "Where they are now",
    "pattern": "Recurring themes"
  },
  "relevanceToPath": {
    "similarities": "Similar to user's trajectory",
    "differences": "Valuable differences",
    "uniqueLearnings": "What to learn from them"
  },
  "recentNews": ["News item 1", "News item 2"],
  "conversationHooks": ["Hook 1", "Hook 2"],
  "potentialTensions": ["Tension 1"],
  "whatICanOffer": ["Value 1", "Value 2"],
  "targetedQuestions": {
    "warmup": ["Question 1"],
    "currentRole": ["Question 1", "Question 2"],
    "company": ["Question 1"],
    "transitionPath": ["Question 1", "Question 2"],
    "careerAdvice": ["Question 1"],
    "closing": ["Question 1"]
  },
  "sources": [{"source": "LinkedIn", "info": "Profile data"}],
  "unverifiedItems": ["Item needing verification"],
  "outreachEmail": {
    "subjectLine": "Subject line",
    "body": "Full email body"
  }
}
\`\`\`
`

const DEFAULT_SETTINGS: SearchSettings = {
  resultCount: 5,
  prompt: DEFAULT_PROMPT,
}

const SAMPLE_PEOPLE: PersonDossier[] = [
  {
    id: "sample-1",
    name: "Sarah Chen",
    company: "Waymo",
    role: "Head of Product Strategy",
    linkedInUrl: "https://www.linkedin.com/in/sarahchen",
    location: "San Francisco",
    connectionType: "Stanford GSB",
    confidenceLevel: "High",
    confidenceExplanation: "Multiple verified sources and recent LinkedIn activity",
    whyThisPersonMatters: "Sarah made an exceptional transition from mechanical engineering at Tesla to leading product strategy at Waymo. Her path mirrors the technical-to-business shift you're pursuing, and she's known for mentoring others making similar transitions.",
    careerTrajectory: {
      startingPoint: "MIT Mechanical Engineering, started as a systems engineer at SpaceX",
      transitionMoment: "Moved to Tesla Autopilot team, then pivoted to product management after completing Stanford GSB",
      currentState: "Now leading a 40-person product org at Waymo, reporting directly to co-CEO",
      pattern: "Consistently chose roles at the intersection of hardware and software, always in autonomous systems",
    },
    relevanceToPath: {
      similarities: "Engineering background, interest in autonomous systems, Stanford MBA",
      differences: "Started in aerospace before automotive, had 2 years at McKinsey between roles",
      uniqueLearnings: "How to leverage technical credibility while building business acumen",
    },
    recentNews: [
      "Spoke at CES 2026 about the future of robotaxi regulation",
      "Waymo announced expansion to 15 new cities under her product leadership",
    ],
    conversationHooks: [
      "Her recent talk on hardware-software integration challenges",
      "Dartmouth connection through the Tuck executive program she guest lectures at",
    ],
    potentialTensions: [
      "May be protective of time given high visibility role",
      "Could see outreach as recruiting attempt given competitive landscape",
    ],
    whatICanOffer: [
      "Fresh perspective from defense/robotics sector",
      "Connection to emerging players in the industrial automation space",
    ],
    targetedQuestions: {
      warmup: ["How did your experience at SpaceX shape your approach to product development?"],
      currentRole: [
        "What's been the biggest surprise in scaling Waymo's product org?",
        "How do you balance safety requirements with speed of iteration?",
      ],
      company: ["Where do you see the biggest untapped opportunities in autonomous mobility?"],
      transitionPath: [
        "What made you decide to pursue the MBA versus staying technical?",
        "How did you maintain credibility with engineering teams after moving to product?",
      ],
      careerAdvice: ["What would you tell someone 5 years behind you on a similar path?"],
      closing: ["Who else in the space do you think would be valuable for me to connect with?"],
    },
    sources: [
      { source: "LinkedIn", info: "Profile and activity data" },
      { source: "Stanford GSB Alumni Directory", info: "Graduation year and focus area" },
    ],
    unverifiedItems: ["Reported advisory role at a stealth robotics startup"],
    outreachEmail: {
      subjectLine: "Stanford GSB alum exploring autonomous systems careers",
      body: "Hi Sarah,\n\nI came across your talk at CES and was struck by your perspective on the hardware-software integration challenges in autonomous systems. Your transition from SpaceX to Tesla to Waymo mirrors the path I'm exploring.\n\nI'm currently at [Company], working on [relevant project], and I'm considering how to best leverage my technical background as I move toward product strategy roles in robotics and autonomous systems.\n\nWould you have 20 minutes for a call in the coming weeks? I'd love to hear about your experience making this transition and any advice you might have.\n\nBest,\n[Your name]",
    },
    status: "Not Started",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "sample-2",
    name: "Marcus Rodriguez",
    company: "Figure",
    role: "VP of Business Development",
    linkedInUrl: "https://www.linkedin.com/in/marcusrodriguez",
    location: "Sunnyvale",
    connectionType: "IE Portfolio",
    confidenceLevel: "High",
    confidenceExplanation: "Direct portfolio company connection, recent engagement",
    whyThisPersonMatters: "Marcus is at the forefront of the humanoid robotics revolution at Figure, and his background in industrial automation gives him unique insight into the commercial applications of physical AI. He's known for being generous with his time for people in the IE network.",
    careerTrajectory: {
      startingPoint: "Georgia Tech IE, started at Amazon Robotics in operations",
      transitionMoment: "Joined Boston Dynamics during their commercial pivot, led enterprise sales",
      currentState: "Now VP BD at Figure, building partnerships with BMW, Microsoft, and others",
      pattern: "Always at companies pushing the frontier of robotics commercialization",
    },
    relevanceToPath: {
      similarities: "Operations background, focus on robotics commercialization",
      differences: "Never did an MBA, built business skills on the job",
      uniqueLearnings: "How to sell cutting-edge technology to traditional industries",
    },
    recentNews: [
      "Figure announced $2.6B raise with major strategic partners",
      "Recently spoke at the Robotics Summit on enterprise adoption",
    ],
    conversationHooks: [
      "IE portfolio connection gives natural warm intro path",
      "His Georgia Tech background and passion for college football",
    ],
    potentialTensions: [
      "Extremely busy given Figure's rapid growth",
      "May be limited in what he can share given competitive sensitivity",
    ],
    whatICanOffer: [
      "Insights from adjacent defense robotics applications",
      "Potential partnership discussions for industrial use cases",
    ],
    targetedQuestions: {
      warmup: ["What drew you to Figure after your time at Boston Dynamics?"],
      currentRole: [
        "How do you approach building partnerships in such a nascent market?",
        "What's been most surprising about enterprise appetite for humanoid robots?",
      ],
      company: ["How do you see Figure's approach differing from Tesla Bot or others?"],
      transitionPath: [
        "How did you develop business development skills coming from an operations background?",
        "What would you have done differently in building your career?",
      ],
      careerAdvice: ["For someone interested in the physical AI space, where would you focus?"],
      closing: ["Are there any events or communities you'd recommend for staying connected to this space?"],
    },
    sources: [
      { source: "LinkedIn", info: "Career history and recent posts" },
      { source: "IE Network", info: "Portfolio company directory" },
    ],
    unverifiedItems: ["Rumored to be on the board of a stealth warehouse automation company"],
    outreachEmail: {
      subjectLine: "IE network - exploring physical AI careers",
      body: "Hi Marcus,\n\nI'm reaching out through the IE network - I've been following Figure's incredible progress and your work building partnerships with BMW and others.\n\nI'm currently exploring opportunities in the physical AI and robotics space, coming from a background in [relevant experience]. Your path from Amazon Robotics to Boston Dynamics to Figure is exactly the kind of trajectory I find inspiring.\n\nWould you have time for a brief call? I'd love to hear your perspective on where the industry is headed and how to best position for roles in this space.\n\nBest,\n[Your name]",
    },
    status: "Contacted",
    notes: "Sent initial outreach via LinkedIn on Jan 15. Following up next week.",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "sample-3",
    name: "Emily Nakamura",
    company: "Rivian",
    role: "Director of Strategic Initiatives",
    linkedInUrl: "https://www.linkedin.com/in/emilynakamura",
    location: "Irvine",
    connectionType: "Dartmouth",
    confidenceLevel: "Medium",
    confidenceExplanation: "LinkedIn data verified, but limited recent public activity",
    whyThisPersonMatters: "Emily runs special projects directly for Rivian's CEO, giving her visibility across the entire business. Her Dartmouth connection and background in consulting make her an ideal person to learn from about navigating ambiguous, high-impact roles.",
    careerTrajectory: {
      startingPoint: "Dartmouth Engineering, then Bain & Company for 4 years",
      transitionMoment: "Joined Rivian pre-IPO as Chief of Staff to the COO",
      currentState: "Now Director of Strategic Initiatives, leading cross-functional programs",
      pattern: "Consistently takes on ambiguous, high-visibility roles with broad scope",
    },
    relevanceToPath: {
      similarities: "Dartmouth connection, consulting background, interest in EVs",
      differences: "Stayed in strategy/operations rather than moving to product",
      uniqueLearnings: "How to create impact in a Chief of Staff / special projects capacity",
    },
    recentNews: [
      "Rivian announced profitability target acceleration",
      "Company restructuring created new strategic initiatives function",
    ],
    conversationHooks: [
      "Dartmouth alumni connection - she's active in the NYC alumni chapter",
      "Her transition from consulting to in-house strategic roles",
    ],
    potentialTensions: [
      "Rivian going through challenging period, may be heads-down",
      "Strategic initiatives role may limit what she can discuss externally",
    ],
    whatICanOffer: [
      "Perspective on talent landscape in adjacent industries",
      "Connections to supply chain technology innovators",
    ],
    targetedQuestions: {
      warmup: ["How has the Dartmouth engineering background shaped your approach to strategy?"],
      currentRole: [
        "What types of projects fall under strategic initiatives at Rivian?",
        "How do you prioritize when everything feels urgent?",
      ],
      company: ["How is Rivian thinking about the commercial vehicle versus consumer split?"],
      transitionPath: [
        "What made you choose the Chief of Staff path versus a traditional PM role?",
        "How do you think about building expertise when your role is so broad?",
      ],
      careerAdvice: ["What advice would you give to someone considering a CoS or strategy role?"],
      closing: ["Would you be open to staying in touch as I navigate this transition?"],
    },
    sources: [
      { source: "LinkedIn", info: "Career trajectory and education" },
      { source: "Dartmouth Alumni Network", info: "Class year and activities" },
    ],
    unverifiedItems: ["May have worked on the Amazon commercial vehicle partnership"],
    outreachEmail: {
      subjectLine: "Fellow Dartmouth alum - career transition question",
      body: "Hi Emily,\n\nI hope this note finds you well. I'm a fellow Dartmouth alum ('XX) currently exploring a transition into the EV and mobility space.\n\nYour path from Bain to Rivian, and particularly your Chief of Staff and strategic initiatives experience, really resonates with where I'm trying to go. I'm especially curious about how you've thought about building depth while maintaining breadth in these roles.\n\nWould you have 15-20 minutes for a call? I'd be grateful for any perspective you could share.\n\nGo Big Green,\n[Your name]",
    },
    status: "Responded",
    notes: "She responded positively! Call scheduled for Jan 28 at 2pm PT.",
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: "sample-4",
    name: "David Park",
    company: "Anduril",
    role: "Product Lead, Autonomous Systems",
    linkedInUrl: "https://www.linkedin.com/in/davidpark",
    location: "Costa Mesa",
    connectionType: "2nd Degree",
    confidenceLevel: "Medium",
    confidenceExplanation: "Public information verified, limited direct network access",
    whyThisPersonMatters: "David leads product for Anduril's autonomous systems division, sitting at the intersection of defense tech and commercial robotics. His transition from Google to defense tech offers a unique perspective on applying consumer tech principles to hardware-heavy industries.",
    careerTrajectory: {
      startingPoint: "Berkeley EECS, then Google as a software engineer",
      transitionMoment: "Moved to product management at Google X, then joined Anduril",
      currentState: "Product Lead for autonomous systems, overseeing multiple drone and ground robot programs",
      pattern: "Consistently moved toward more hardware-integrated, mission-critical products",
    },
    relevanceToPath: {
      similarities: "Technical background, interest in autonomous systems and robotics",
      differences: "Stayed more technical, defense focus rather than commercial",
      uniqueLearnings: "How product management differs in hardware vs software contexts",
    },
    recentNews: [
      "Anduril's autonomous systems deployed in multiple international contracts",
      "Company valuation reportedly approaching $15B",
    ],
    conversationHooks: [
      "His writing on hardware product management on Medium",
      "Berkeley connection through the EECS alumni network",
    ],
    potentialTensions: [
      "Defense work limits what he can discuss publicly",
      "No direct network connection may make outreach harder",
    ],
    whatICanOffer: [
      "Perspective from adjacent commercial robotics applications",
      "Network connections in the Bay Area hardware startup ecosystem",
    ],
    targetedQuestions: {
      warmup: ["What drew you from Google X to the defense sector?"],
      currentRole: [
        "How does product management differ when you're dealing with physical systems?",
        "What's the hardest part of the job that outsiders don't see?",
      ],
      company: ["How do you see the line between defense and commercial autonomous systems evolving?"],
      transitionPath: [
        "What skills from your Google days translated best to hardware PM?",
        "What did you have to unlearn?",
      ],
      careerAdvice: ["For someone interested in hardware PM, what experiences would you prioritize?"],
      closing: ["Any resources or communities you'd recommend for someone breaking into this space?"],
    },
    sources: [
      { source: "LinkedIn", info: "Career history" },
      { source: "Medium", info: "Published articles on hardware PM" },
    ],
    unverifiedItems: ["May have worked on Google's Project Wing before joining X"],
    outreachEmail: {
      subjectLine: "Aspiring hardware PM - loved your Medium posts",
      body: "Hi David,\n\nI came across your Medium articles on hardware product management and found them incredibly insightful, particularly your piece on managing iteration cycles when atoms are involved.\n\nI'm currently working in [relevant context] and am very interested in the autonomous systems space. Your transition from Google to Anduril represents exactly the kind of move I'm contemplating.\n\nI know your time is limited, but would you have 15 minutes for a call? I'd love to hear about your experience and any advice for someone looking to break into hardware PM.\n\nThanks for considering,\n[Your name]",
    },
    status: "Not Started",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "sample-5",
    name: "Jennifer Walsh",
    company: "Samsara",
    role: "VP of Operations",
    linkedInUrl: "https://www.linkedin.com/in/jenniferwalsh",
    location: "San Francisco",
    connectionType: "Stanford GSB",
    confidenceLevel: "High",
    confidenceExplanation: "Multiple touchpoints including recent conference appearance",
    whyThisPersonMatters: "Jennifer built Samsara's operations function from the ground up during their hypergrowth phase. Her perspective on scaling hardware+software businesses and building operational excellence is directly relevant to roles you're targeting.",
    careerTrajectory: {
      startingPoint: "Wharton undergrad, then operations roles at Apple and Nest",
      transitionMoment: "Joined Samsara as employee #50, built ops team to 200+",
      currentState: "VP Ops overseeing supply chain, logistics, and customer operations",
      pattern: "Deep operator who thrives in scaling environments with hardware complexity",
    },
    relevanceToPath: {
      similarities: "Operations focus, interest in IoT and connected devices",
      differences: "Pure operations path, no MBA or product detour",
      uniqueLearnings: "How to build operational excellence in a hardware-software company",
    },
    recentNews: [
      "Samsara reported strong Q4 with improved hardware margins",
      "Recently spoke at SaaStr on scaling operations",
    ],
    conversationHooks: [
      "Stanford GSB executive education connection",
      "Her Nest background and perspectives on Google acquisition integration",
    ],
    potentialTensions: [
      "Public company executive, may have limited bandwidth",
      "Could be cautious about sharing operational details",
    ],
    whatICanOffer: [
      "Insights from defense supply chain and logistics",
      "Connections to emerging logistics tech startups",
    ],
    targetedQuestions: {
      warmup: ["What was it like being at Nest during the Google acquisition?"],
      currentRole: [
        "How do you think about the balance between hardware and software in operations?",
        "What's been most challenging about scaling Samsara's operations?",
      ],
      company: ["Where do you see the biggest operational opportunities in IoT?"],
      transitionPath: [
        "How did you develop the skills to lead operations at this scale?",
        "What would you do differently if you were starting your career today?",
      ],
      careerAdvice: ["For someone interested in operations at hardware companies, what should they prioritize?"],
      closing: ["Are there any operators you particularly admire that I should learn from?"],
    },
    sources: [
      { source: "LinkedIn", info: "Career history and recommendations" },
      { source: "SaaStr Conference", info: "Recent presentation on scaling ops" },
    ],
    unverifiedItems: ["May be advising several hardware startups"],
    outreachEmail: {
      subjectLine: "Stanford GSB connection - operations career question",
      body: "Hi Jennifer,\n\nI'm reaching out as a fellow Stanford GSB alum. Your talk at SaaStr on scaling operations really resonated with me, particularly your points about managing hardware complexity.\n\nI'm currently exploring opportunities in operations and strategy at hardware-software companies, and Samsara's growth story is one I find particularly compelling. Your path from Apple to Nest to building Samsara's operations function is exactly the kind of trajectory I aspire to.\n\nWould you have time for a brief conversation? I'd love to hear your perspective on building a career in operations at these types of companies.\n\nBest,\n[Your name]",
    },
    status: "Met",
    notes: "Great 30-min call on Jan 10. She offered to intro me to her contact at Verkada. Following up on that intro.",
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
]

export function getInitialState(): AppState {
  if (typeof window === "undefined") {
    return {
      people: [],
      settings: DEFAULT_SETTINGS,
      isSearching: false,
    }
  }

  // Load from localStorage if data exists
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return {
        people: parsed.people || [],
        settings: parsed.settings || DEFAULT_SETTINGS,
        isSearching: false,
      }
    }
  } catch (e) {
    console.error("Failed to load from localStorage:", e)
  }

  // Return sample data for first-time users
  return {
    people: SAMPLE_PEOPLE,
    settings: DEFAULT_SETTINGS,
    isSearching: false,
  }
}

export function saveState(state: Omit<AppState, "isSearching">) {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        people: state.people,
        settings: state.settings,
      })
    )
  } catch (e) {
    console.error("Failed to save to localStorage:", e)
  }
}

export function addPerson(people: PersonDossier[], person: Omit<PersonDossier, "id" | "createdAt" | "status">): PersonDossier[] {
  const newPerson: PersonDossier = {
    ...person,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: "Not Started",
  }
  return [...people, newPerson]
}

export function updatePerson(people: PersonDossier[], id: string, updates: Partial<PersonDossier>): PersonDossier[] {
  return people.map((p) => (p.id === id ? { ...p, ...updates } : p))
}

export function deletePerson(people: PersonDossier[], id: string): PersonDossier[] {
  return people.filter((p) => p.id !== id)
}

export function getDefaultPrompt(): string {
  return DEFAULT_PROMPT
}

export function findDuplicates(
  people: PersonDossier[],
  newPerson: { name: string; company: string; linkedInUrl?: string }
): PersonDossier[] {
  return people.filter((p) => {
    // Exact LinkedIn URL match
    if (newPerson.linkedInUrl && p.linkedInUrl) {
      const normalizeUrl = (url: string) => url.toLowerCase().replace(/\/$/, "")
      if (normalizeUrl(p.linkedInUrl) === normalizeUrl(newPerson.linkedInUrl)) {
        return true
      }
    }
    // Name + company match (case insensitive)
    const nameMatch = p.name.toLowerCase().trim() === newPerson.name.toLowerCase().trim()
    const companyMatch = p.company.toLowerCase().trim() === newPerson.company.toLowerCase().trim()
    return nameMatch && companyMatch
  })
}
