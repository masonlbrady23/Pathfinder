import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

function getSupabase() {
  return createClient(supabaseUrl, supabaseServiceKey)
}

// GET - List all people
export async function GET() {
  try {
    const supabase = getSupabase()

    const { data, error } = await supabase
      .from("people")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching people:", error)
      return NextResponse.json({ error: "Failed to fetch people" }, { status: 500 })
    }

    // Transform from snake_case to camelCase for frontend
    const people = (data || []).map(transformPerson)

    return NextResponse.json({ people })
  } catch (error) {
    console.error("People API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create a new person
export async function POST(req: Request) {
  try {
    const supabase = getSupabase()
    const body = await req.json()
    const { person } = body

    if (!person || !person.name) {
      return NextResponse.json({ error: "Person data required" }, { status: 400 })
    }

    // Transform from camelCase to snake_case for database
    const dbPerson = {
      name: person.name,
      company: person.company || "",
      role: person.role || "",
      linkedin_url: person.linkedInUrl || "",
      location: person.location || "",
      connection_type: person.connectionType || "",
      confidence_level: person.confidenceLevel || "Medium",
      confidence_explanation: person.confidenceExplanation || "",
      why_this_person_matters: person.whyThisPersonMatters || "",
      career_trajectory: person.careerTrajectory || {},
      relevance_to_path: person.relevanceToPath || {},
      recent_news: person.recentNews || [],
      conversation_hooks: person.conversationHooks || [],
      potential_tensions: person.potentialTensions || [],
      what_i_can_offer: person.whatICanOffer || [],
      targeted_questions: person.targetedQuestions || {},
      sources: person.sources || [],
      unverified_items: person.unverifiedItems || [],
      outreach_email: person.outreachEmail || {},
      status: person.status || "Not Started",
      notes: person.notes || "",
      created_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from("people")
      .insert(dbPerson)
      .select()
      .single()

    if (error) {
      console.error("Error creating person:", error)
      return NextResponse.json({ error: "Failed to create person" }, { status: 500 })
    }

    return NextResponse.json({ person: transformPerson(data) })
  } catch (error) {
    console.error("Create person error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Transform database row to frontend format
function transformPerson(row: any) {
  return {
    id: row.id,
    name: row.name,
    company: row.company,
    role: row.role,
    linkedInUrl: row.linkedin_url,
    location: row.location,
    connectionType: row.connection_type,
    confidenceLevel: row.confidence_level,
    confidenceExplanation: row.confidence_explanation,
    whyThisPersonMatters: row.why_this_person_matters,
    careerTrajectory: row.career_trajectory || {},
    relevanceToPath: row.relevance_to_path || {},
    recentNews: row.recent_news || [],
    conversationHooks: row.conversation_hooks || [],
    potentialTensions: row.potential_tensions || [],
    whatICanOffer: row.what_i_can_offer || [],
    targetedQuestions: row.targeted_questions || {},
    sources: row.sources || [],
    unverifiedItems: row.unverified_items || [],
    outreachEmail: row.outreach_email || {},
    status: row.status || "Not Started",
    notes: row.notes || "",
    createdAt: row.created_at,
    enrichmentStatus: row.enrichment_status,
    enrichedAt: row.enriched_at,
    linkedInScrapedData: row.linkedin_scraped_data,
  }
}
