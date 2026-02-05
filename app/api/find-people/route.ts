import { createClient } from "@supabase/supabase-js"
import Anthropic from "@anthropic-ai/sdk"

export const maxDuration = 120

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

function getSupabase() {
  return createClient(supabaseUrl, supabaseServiceKey)
}

function getAnthropic() {
  return new Anthropic({ apiKey: ANTHROPIC_API_KEY })
}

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

    if (!ANTHROPIC_API_KEY) {
      return Response.json(
        { error: "Anthropic API key not configured" },
        { status: 500 }
      )
    }

    const anthropic = getAnthropic()

    // Ask Claude to search AND analyze in ONE call to avoid rate limits
    const searchPrompt = `Search LinkedIn and the web to find ${count} real professionals matching these criteria:

${prompt}

${additionalCriteria ? `Additional focus: ${additionalCriteria}` : ""}

Use web search to find real people on LinkedIn. For each person, provide COMPLETE analysis for networking outreach by Mason Brady (MBA1 at Stanford GSB, former engineer at Tesla and Rivian).

Return ONLY a JSON array (no other text, no markdown). Each person object must have ALL these fields:
[{
  "name": "Full Name",
  "company": "Current Company",
  "role": "Current Title",
  "linkedInUrl": "https://linkedin.com/in/...",
  "location": "City, State",
  "connectionType": "How Mason might connect (Stanford GSB, Dartmouth, Tesla, Rivian, Industry, etc.)",
  "confidenceLevel": "High or Medium or Low",
  "confidenceExplanation": "How confident the info is accurate",
  "whyThisPersonMatters": "2-3 sentences on why Mason should connect",
  "careerTrajectory": {
    "startingPoint": "Education and early career",
    "transitionMoment": "Key career transitions",
    "currentState": "Current role details",
    "pattern": "Career themes"
  },
  "relevanceToPath": {
    "similarities": "How similar to Mason's path",
    "differences": "Valuable differences",
    "uniqueLearnings": "What Mason can learn"
  },
  "recentNews": ["Recent news about them or company"],
  "conversationHooks": ["Conversation starters"],
  "potentialTensions": ["Areas to be careful about"],
  "whatICanOffer": ["Value Mason could provide"],
  "targetedQuestions": {
    "warmup": ["Ice breakers"],
    "currentRole": ["Role questions"],
    "company": ["Company questions"],
    "transitionPath": ["Career path questions"],
    "careerAdvice": ["Advice questions"],
    "closing": ["Closing questions"]
  },
  "sources": [{"source": "LinkedIn", "info": "Profile data"}],
  "unverifiedItems": ["Items needing verification"],
  "outreachEmail": {
    "subjectLine": "Email subject",
    "body": "Hi [Name],\\n\\nMy name is Mason Brady. I'm an MBA1 at Stanford GSB...\\n\\nBest,\\nMason"
  }
}]`

    console.log("=== ASKING CLAUDE WITH WEB SEARCH (SINGLE CALL) ===")

    const response = await anthropic.beta.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 16000,
      betas: ["web-search-2025-03-05"],
      tools: [
        {
          type: "web_search_20250305",
          name: "web_search",
          max_uses: 10
        }
      ],
      messages: [
        {
          role: "user",
          content: searchPrompt
        }
      ]
    } as any)

    console.log("Response content types:", response.content.map((c: any) => c.type))

    // Extract text from response (may have multiple content blocks with web search)
    let textContent = ""
    for (const block of response.content) {
      if (block.type === "text") {
        textContent += block.text
      }
    }

    console.log("Claude response length:", textContent.length)
    console.log("Claude response preview:", textContent.substring(0, 500))
    console.log("Stop reason:", response.stop_reason)

    // Parse the people from the response
    let basicPeople: any[] = []
    try {
      const cleaned = textContent.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()

      // Try to find JSON array
      const arrayMatch = cleaned.match(/\[[\s\S]*\]/)
      if (arrayMatch) {
        basicPeople = JSON.parse(arrayMatch[0])
      }
    } catch (e) {
      console.error("Failed to parse Claude results:", e)
      console.log("Raw content:", textContent)
    }

    console.log("Found", basicPeople.length, "people from Claude")

    if (basicPeople.length === 0) {
      return Response.json({ people: [], message: "No people found matching criteria" })
    }

    // Save people directly - analysis is already included from single API call
    const supabase = getSupabase()
    const savedPeople = []

    for (const person of basicPeople.slice(0, count)) {
      if (!person.name) continue

      // Check for duplicates
      const { data: existing } = await supabase
        .from("people")
        .select("id")
        .ilike("name", person.name)
        .ilike("company", person.company || "")
        .maybeSingle()

      if (existing) {
        console.log("Skipping duplicate:", person.name)
        continue
      }

      console.log("Saving:", person.name)

      // Build database record - data comes directly from web search response
      const dbPerson: any = {
        name: person.name,
        company: person.company || "",
        role: person.role || "",
        linkedin_url: person.linkedInUrl || "",
        location: person.location || "",
        connection_type: person.connectionType || "",
        confidence_level: person.confidenceLevel || "Medium",
        confidence_explanation: person.confidenceExplanation || "Suggested by AI - needs verification",
        why_this_person_matters: person.whyThisPersonMatters || "",
        career_trajectory: person.careerTrajectory || {},
        relevance_to_path: person.relevanceToPath || {},
        recent_news: person.recentNews || [],
        conversation_hooks: person.conversationHooks || [],
        potential_tensions: person.potentialTensions || [],
        what_i_can_offer: person.whatICanOffer || [],
        targeted_questions: person.targetedQuestions || {},
        sources: person.sources || [{ source: "Claude Web Search", info: "LinkedIn profile" }],
        unverified_items: person.unverifiedItems || ["All information needs LinkedIn verification"],
        outreach_email: person.outreachEmail || {},
        status: "Not Started",
        created_at: new Date().toISOString(),
      }

      const { data: inserted, error } = await supabase
        .from("people")
        .insert(dbPerson)
        .select()
        .single()

      if (error) {
        console.error("Failed to save:", person.name, error)
        continue
      }

      // Transform for frontend
      savedPeople.push({
        id: inserted.id,
        name: inserted.name,
        company: inserted.company,
        role: inserted.role,
        linkedInUrl: inserted.linkedin_url,
        location: inserted.location,
        connectionType: inserted.connection_type,
        confidenceLevel: inserted.confidence_level,
        confidenceExplanation: inserted.confidence_explanation,
        whyThisPersonMatters: inserted.why_this_person_matters,
        careerTrajectory: inserted.career_trajectory,
        relevanceToPath: inserted.relevance_to_path,
        recentNews: inserted.recent_news,
        conversationHooks: inserted.conversation_hooks,
        potentialTensions: inserted.potential_tensions,
        whatICanOffer: inserted.what_i_can_offer,
        targetedQuestions: inserted.targeted_questions,
        sources: inserted.sources,
        unverifiedItems: inserted.unverified_items,
        outreachEmail: inserted.outreach_email,
        status: inserted.status,
        createdAt: inserted.created_at,
      })
    }

    console.log("Saved", savedPeople.length, "people")
    return Response.json({ people: savedPeople })

  } catch (error) {
    console.error("Find people error:", error)
    return Response.json(
      { error: `Failed to find people: ${error instanceof Error ? error.message : "Unknown"}` },
      { status: 500 }
    )
  }
}
