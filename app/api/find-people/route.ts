import { generateText, Output } from "ai"
import { z } from "zod"

export const maxDuration = 60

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
  const { prompt, additionalCriteria, count } = await req.json()

  const fullPrompt = `${prompt}

${additionalCriteria ? `Additional search criteria: ${additionalCriteria}` : ""}

Generate exactly ${count} unique people that match the criteria. Make them realistic but fictional for demonstration purposes. Each person should have a complete dossier with all required fields filled in thoughtfully.`

  const result = await generateText({
    model: "openai/gpt-4o-mini",
    prompt: fullPrompt,
    output: Output.object({
      schema: z.object({
        people: z.array(PersonSchema),
      }),
    }),
  })

  return Response.json({ people: result.output?.people || [] })
}
