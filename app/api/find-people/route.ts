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
    const { prompt, additionalCriteria, count } = body

    if (!prompt || typeof count !== "number" || count < 1 || count > 20) {
      return Response.json(
        { error: "Invalid request: prompt required, count must be 1-20" },
        { status: 400 }
      )
    }

    const fullPrompt = `${prompt}

${additionalCriteria ? `Additional search criteria: ${additionalCriteria}` : ""}

IMPORTANT: Use web search to find ${count} REAL professionals that match the criteria. Search LinkedIn, company websites, news articles, and professional publications to find actual people. Do not make up fictional people.

For each person found, create a complete dossier with all required fields. Base all information on what you find through web search. Mark any information you couldn't verify in the unverifiedItems field.

Return the results as a JSON object with a "people" array containing exactly ${count} person objects.`

    const result = await generateText({
      model: anthropic("claude-sonnet-4-20250514", {
        cacheControl: true,
      }),
      prompt: fullPrompt,
      tools: {
        web_search: anthropic.tools.webSearch_20250305({
          maxUses: 10,
        }),
      },
      maxSteps: 15,
    })

    // Parse the response to extract the people array
    const textContent = result.text

    // Try to extract JSON from the response
    let people = []
    try {
      // Look for JSON in the response
      const jsonMatch = textContent.match(/\{[\s\S]*"people"[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        people = parsed.people || []
      }
    } catch (parseError) {
      console.error("Failed to parse response:", parseError)
      // Try to extract any JSON array
      const arrayMatch = textContent.match(/\[[\s\S]*\]/)
      if (arrayMatch) {
        try {
          people = JSON.parse(arrayMatch[0])
        } catch {
          // Could not parse
        }
      }
    }

    // Validate each person against the schema
    const validatedPeople = people
      .map((person: unknown) => {
        try {
          return PersonSchema.parse(person)
        } catch {
          return null
        }
      })
      .filter(Boolean)

    return Response.json({ people: validatedPeople })
  } catch (error) {
    console.error("Find people error:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return Response.json(
      { error: `Failed to find people: ${message}` },
      { status: 500 }
    )
  }
}
