import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

function getSupabase() {
  return createClient(supabaseUrl, supabaseServiceKey)
}

// PATCH - Update a person
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = getSupabase()
    const body = await req.json()
    const { updates } = body

    if (!updates) {
      return NextResponse.json({ error: "Updates required" }, { status: 400 })
    }

    // Transform camelCase to snake_case
    const dbUpdates: any = {}
    if (updates.name !== undefined) dbUpdates.name = updates.name
    if (updates.company !== undefined) dbUpdates.company = updates.company
    if (updates.role !== undefined) dbUpdates.role = updates.role
    if (updates.linkedInUrl !== undefined) dbUpdates.linkedin_url = updates.linkedInUrl
    if (updates.location !== undefined) dbUpdates.location = updates.location
    if (updates.connectionType !== undefined) dbUpdates.connection_type = updates.connectionType
    if (updates.confidenceLevel !== undefined) dbUpdates.confidence_level = updates.confidenceLevel
    if (updates.confidenceExplanation !== undefined) dbUpdates.confidence_explanation = updates.confidenceExplanation
    if (updates.whyThisPersonMatters !== undefined) dbUpdates.why_this_person_matters = updates.whyThisPersonMatters
    if (updates.careerTrajectory !== undefined) dbUpdates.career_trajectory = updates.careerTrajectory
    if (updates.relevanceToPath !== undefined) dbUpdates.relevance_to_path = updates.relevanceToPath
    if (updates.recentNews !== undefined) dbUpdates.recent_news = updates.recentNews
    if (updates.conversationHooks !== undefined) dbUpdates.conversation_hooks = updates.conversationHooks
    if (updates.potentialTensions !== undefined) dbUpdates.potential_tensions = updates.potentialTensions
    if (updates.whatICanOffer !== undefined) dbUpdates.what_i_can_offer = updates.whatICanOffer
    if (updates.targetedQuestions !== undefined) dbUpdates.targeted_questions = updates.targetedQuestions
    if (updates.sources !== undefined) dbUpdates.sources = updates.sources
    if (updates.unverifiedItems !== undefined) dbUpdates.unverified_items = updates.unverifiedItems
    if (updates.outreachEmail !== undefined) dbUpdates.outreach_email = updates.outreachEmail
    if (updates.status !== undefined) dbUpdates.status = updates.status
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes

    const { data, error } = await supabase
      .from("people")
      .update(dbUpdates)
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Error updating person:", error)
      return NextResponse.json({ error: "Failed to update person" }, { status: 500 })
    }

    return NextResponse.json({ success: true, person: transformPerson(data) })
  } catch (error) {
    console.error("Update person error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete a person
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = getSupabase()

    const { error } = await supabase
      .from("people")
      .delete()
      .eq("id", id)

    if (error) {
      console.error("Error deleting person:", error)
      return NextResponse.json({ error: "Failed to delete person" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete person error:", error)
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
  }
}
