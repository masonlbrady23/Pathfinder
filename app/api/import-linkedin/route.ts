import { anthropic } from "@ai-sdk/anthropic"
import { generateText } from "ai"
import { z } from "zod"

export const maxDuration = 120

const PersonSchema = z.object({
  name: z.string(),
  company: z.string(),
  role: z.string(),
  linkedInUrl: z.string(),
  location: z.string(),
  connectionType: z.string(),
  confidenceLevel: z.enum(["High", "Medium", "Low"]),
  confidenceExplanation: z.string(),
  whyThisPersonMatters: z.string(),
  careerTrajectory: z.object({
    startingPoint: z.string(),
    transitionMoment: z.string(),
    currentState: z.string(),
    pattern: z.string(),
  }),
  relevanceToPath: z.object({
    similarities: z.string(),
    differences: z.string(),
    uniqueLearnings: z.string(),
  }),
  recentNews: z.array(z.string()),
  conversationHooks: z.array(z.string()),
  potentialTensions: z.array(z.string()),
  whatICanOffer: z.array(z.string()),
  targetedQuestions: z.object({
    warmup: z.array(z.string()),
    currentRole: z.array(z.string()),
    company: z.array(z.string()),
    transitionPath: z.array(z.string()),
    careerAdvice: z.array(z.string()),
    closing: z.array(z.string()),
  }),
  sources: z.array(z.object({ source: z.string(), info: z.string() })),
  unverifiedItems: z.array(z.string()),
  outreachEmail: z.object({
    subjectLine: z.string(),
    body: z.string(),
  }),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { linkedInUrl, notes } = body

    if (!linkedInUrl || typeof linkedInUrl !== "string") {
      return Response.json(
        { error: "Invalid request: linkedInUrl is required" },
        { status: 400 }
      )
    }

    // Validate LinkedIn URL format
    const linkedInPattern = /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/i
    if (!linkedInPattern.test(linkedInUrl.trim())) {
      return Response.json(
        { error: "Invalid LinkedIn URL format" },
        { status: 400 }
      )
    }

    const prompt = `You are a Career Intelligence Analyst. Research the person at this LinkedIn profile URL and create a complete dossier.

LinkedIn Profile URL: ${linkedInUrl}
${notes ? `Additional context from user: ${notes}` : ""}

IMPORTANT: Use web search to research this REAL person. Search their LinkedIn profile, company websites, news articles, and any other public information to build a comprehensive profile.

Create a complete dossier with all the following fields. Base all information on what you find through web search. Be thorough and accurate.

Return the result as a JSON object with these exact fields:
{
  "name": "Full Name",
  "company": "Current Company",
  "role": "Current Title",
  "linkedInUrl": "${linkedInUrl}",
  "location": "City",
  "connectionType": "How they might be connected (e.g., industry, school, mutual connections)",
  "confidenceLevel": "High | Medium | Low",
  "confidenceExplanation": "Brief explanation of data quality",
  "whyThisPersonMatters": "2-3 sentences on why they'd be valuable to connect with",
  "careerTrajectory": {
    "startingPoint": "Education and early roles",
    "transitionMoment": "Key career pivots",
    "currentState": "Current position and responsibilities",
    "pattern": "Recurring themes in their career"
  },
  "relevanceToPath": {
    "similarities": "What's similar about their path",
    "differences": "Valuable differences to learn from",
    "uniqueLearnings": "What to learn from them"
  },
  "recentNews": ["Recent news item 1", "Recent news item 2"],
  "conversationHooks": ["Hook 1", "Hook 2"],
  "potentialTensions": ["Potential awkward topic 1"],
  "whatICanOffer": ["Value 1", "Value 2"],
  "targetedQuestions": {
    "warmup": ["Warmup question 1"],
    "currentRole": ["Question about their role 1", "Question 2"],
    "company": ["Question about their company 1"],
    "transitionPath": ["Question about their career path 1", "Question 2"],
    "careerAdvice": ["Career advice question 1"],
    "closing": ["Closing question 1"]
  },
  "sources": [{"source": "LinkedIn", "info": "What info came from here"}],
  "unverifiedItems": ["Item needing verification"],
  "outreachEmail": {
    "subjectLine": "Compelling subject line",
    "body": "Full email body"
  }
}

Return ONLY the JSON object, no additional text.`

    const result = await generateText({
      model: anthropic("claude-sonnet-4-20250514", {
        cacheControl: true,
      }),
      prompt,
      tools: {
        web_search: anthropic.tools.webSearch_20250305({
          maxUses: 10,
        }),
      },
      maxSteps: 15,
    })

    // Parse the response to extract the person object
    const textContent = result.text

    let person = null
    try {
      // Look for JSON in the response
      const jsonMatch = textContent.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        // If it has a "person" wrapper, extract it
        person = parsed.person || parsed
      }
    } catch (parseError) {
      console.error("Failed to parse response:", parseError)
      return Response.json(
        { error: "Failed to parse research results" },
        { status: 500 }
      )
    }

    if (!person) {
      return Response.json(
        { error: "No profile data found" },
        { status: 500 }
      )
    }

    // Validate against the schema
    try {
      const validatedPerson = PersonSchema.parse(person)
      return Response.json({ person: validatedPerson })
    } catch (validationError) {
      console.error("Validation error:", validationError)
      // Return partial data if validation fails
      return Response.json({
        person,
        warning: "Some fields may be incomplete"
      })
    }
  } catch (error) {
    console.error("Import LinkedIn error:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return Response.json(
      { error: `Failed to import profile: ${message}` },
      { status: 500 }
    )
  }
}
