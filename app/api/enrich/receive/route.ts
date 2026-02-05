import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

export const maxDuration = 60

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY

function getSupabase() {
  return createClient(supabaseUrl, supabaseServiceKey)
}

function normalizeLinkedInUrl(url: string): string {
  if (!url) return ""
  let normalized = url.toLowerCase().replace(/\/$/, "")
  const match = normalized.match(/linkedin\.com\/in\/([^/?#]+)/)
  if (match) {
    return `https://www.linkedin.com/in/${match[1]}`
  }
  return normalized
}

// Generate AI analysis for a person based on their LinkedIn data
async function generateAnalysis(scrapedData: any): Promise<any> {
  // Use Anthropic key for everything
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY

  if (!ANTHROPIC_API_KEY) {
    console.log("No Anthropic API key - skipping analysis")
    return null
  }

  const name = scrapedData.name || "Unknown"
  const headline = scrapedData.headline || ""
  const company = scrapedData.experience?.[0]?.company || ""
  const location = scrapedData.location || ""
  const about = scrapedData.about || ""

  const experienceText = (scrapedData.experience || [])
    .slice(0, 5)
    .map((exp: any) => `- ${exp.title} at ${exp.company} (${exp.duration || ""}): ${exp.description || ""}`)
    .join("\n")

  const educationText = (scrapedData.education || [])
    .map((edu: any) => `- ${edu.school}: ${edu.degree} (${edu.years || ""})`)
    .join("\n")

  const prompt = `Analyze this person for a networking outreach by Mason Brady, an MBA1 at Stanford GSB who previously worked as an engineer at Tesla and Rivian.

PERSON'S LINKEDIN DATA:
Name: ${name}
Headline: ${headline}
Location: ${location}
About: ${about}

Experience:
${experienceText || "Not available"}

Education:
${educationText || "Not available"}

Based on this information, provide analysis in JSON format. Use web search to verify their current status and find recent news if needed.
Be specific and actionable.

Return ONLY valid JSON (no markdown) with this structure:
{
  "connectionType": "How Mason might be connected (Stanford GSB, Dartmouth, Tesla, Rivian, 2nd Degree, or Industry)",
  "confidenceLevel": "High or Medium or Low based on data quality",
  "confidenceExplanation": "Brief explanation of data quality",
  "whyThisPersonMatters": "2-3 sentences on what makes them uniquely valuable for Mason to connect with",
  "careerTrajectory": {
    "startingPoint": "Their education and early career",
    "transitionMoment": "Key career transitions or pivots",
    "currentState": "Current role and what they do",
    "pattern": "Recurring themes in their career"
  },
  "relevanceToPath": {
    "similarities": "How their path is similar to Mason's (engineer background, etc.)",
    "differences": "Valuable differences in their experience",
    "uniqueLearnings": "What Mason can learn from them specifically"
  },
  "recentNews": ["Any recent news or updates about them or their company found via search"],
  "conversationHooks": ["Specific conversation starters based on their background", "Shared interests or connections"],
  "potentialTensions": ["What they might push back on or areas to be careful about"],
  "whatICanOffer": ["Value Mason could provide to them"],
  "targetedQuestions": {
    "warmup": ["Ice breaker question specific to them"],
    "currentRole": ["Questions about their current role"],
    "company": ["Questions about their company"],
    "transitionPath": ["Questions about their career transitions"],
    "careerAdvice": ["Questions seeking their advice"],
    "closing": ["Good closing questions"]
  },
  "outreachEmail": {
    "subjectLine": "Short, specific subject line referencing connection point",
    "body": "Hi [First Name],\\n\\nMy name is Mason Brady. I'm an MBA1 at Stanford GSB... (75-100 words)"
  }
}`

  try {
    const Anthropic = require("@anthropic-ai/sdk")
    const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY })

    const response = await anthropic.beta.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 4000,
      betas: ["web-search-2025-03-05"],
      tools: [
        {
          type: "web_search_20250305",
          name: "web_search",
          max_uses: 2
        }
      ],
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    })

    // Extract text from response
    let textContent = ""
    for (const block of response.content) {
      if (block.type === "text") {
        textContent += block.text
      }
    }

    // Parse JSON from response
    let cleanedContent = textContent
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim()

    const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }

    return null
  } catch (error) {
    console.error("Analysis generation failed:", error)
    return null
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { linkedInUrl, scrapedData } = body

    if (!linkedInUrl || !scrapedData) {
      return NextResponse.json(
        { error: "Missing required fields: linkedInUrl and scrapedData" },
        { status: 400, headers: { "Access-Control-Allow-Origin": "*" } }
      )
    }

    const supabase = getSupabase()
    const normalizedUrl = normalizeLinkedInUrl(linkedInUrl)

    // Step 1: Try LinkedIn URL match
    const { data: existingByUrl } = await supabase
      .from("people")
      .select("id, name, linkedin_url, company")
      .ilike("linkedin_url", `%${normalizedUrl.split("/in/")[1] || ""}%`)
      .maybeSingle()

    let existingPerson = existingByUrl

    // Step 2: Fallback to name+company match
    if (!existingPerson && scrapedData.name) {
      const company = scrapedData.experience?.[0]?.company || scrapedData.company
      if (company) {
        const { data: byNameCompany } = await supabase
          .from("people")
          .select("id, name, linkedin_url, company")
          .ilike("name", scrapedData.name.trim())
          .ilike("company", company.trim())
          .maybeSingle()

        if (byNameCompany) {
          existingPerson = byNameCompany
        }
      }
    }

    // Generate AI analysis
    console.log("Generating AI analysis for:", scrapedData.name)
    const analysis = await generateAnalysis(scrapedData)
    console.log("Analysis generated:", analysis ? "yes" : "no")

    // Prepare the data to save
    const personData: any = {
      linkedin_scraped_data: scrapedData,
      linkedin_url: normalizedUrl,
      enrichment_status: "enriched",
      enriched_at: new Date().toISOString(),
    }

    // Add analysis fields if we got them
    if (analysis) {
      personData.connection_type = analysis.connectionType || ""
      personData.confidence_level = analysis.confidenceLevel || "Medium"
      personData.confidence_explanation = analysis.confidenceExplanation || ""
      personData.why_this_person_matters = analysis.whyThisPersonMatters || ""
      personData.career_trajectory = analysis.careerTrajectory || {}
      personData.relevance_to_path = analysis.relevanceToPath || {}
      personData.recent_news = analysis.recentNews || []
      personData.conversation_hooks = analysis.conversationHooks || []
      personData.potential_tensions = analysis.potentialTensions || []
      personData.what_i_can_offer = analysis.whatICanOffer || []
      personData.targeted_questions = analysis.targetedQuestions || {}
      personData.outreach_email = analysis.outreachEmail || {}
    }

    // Step 3: Update if found, create if not
    if (existingPerson) {
      const { error: updateError } = await supabase
        .from("people")
        .update(personData)
        .eq("id", existingPerson.id)

      if (updateError) {
        console.error("Error updating person:", updateError)
        return NextResponse.json(
          { error: "Failed to update existing person" },
          { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
        )
      }

      return NextResponse.json(
        {
          success: true,
          action: "updated",
          personId: existingPerson.id,
          personName: existingPerson.name,
          message: `Updated and analyzed ${existingPerson.name}`,
        },
        { headers: { "Access-Control-Allow-Origin": "*" } }
      )
    }

    // Create new person
    const newPerson = {
      name: scrapedData.name || "Unknown",
      company: scrapedData.experience?.[0]?.company || scrapedData.company || "Unknown",
      role: scrapedData.headline || scrapedData.experience?.[0]?.title || "Unknown",
      location: scrapedData.location || "",
      status: "Not Started",
      created_at: new Date().toISOString(),
      ...personData,
    }

    const { data: inserted, error: insertError } = await supabase
      .from("people")
      .insert(newPerson)
      .select("id, name")
      .single()

    if (insertError) {
      console.error("Error creating person:", insertError)
      return NextResponse.json(
        { error: "Failed to create new person" },
        { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
      )
    }

    return NextResponse.json(
      {
        success: true,
        action: "created",
        personId: inserted.id,
        personName: inserted.name,
        message: `Created and analyzed ${inserted.name}`,
      },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    )
  } catch (error) {
    console.error("Enrich receive error:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json(
      { error: `Failed to process enrichment: ${message}` },
      { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}
