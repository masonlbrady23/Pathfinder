import Anthropic from "@anthropic-ai/sdk"
import { NextResponse } from "next/server"

export const maxDuration = 120 // Allow longer timeout for web search

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY

function getAnthropic() {
    return new Anthropic({ apiKey: ANTHROPIC_API_KEY })
}

export async function GET() {
    try {
        if (!ANTHROPIC_API_KEY) {
            return NextResponse.json(
                { error: "Anthropic API key not configured" },
                { status: 500 }
            )
        }

        const anthropic = getAnthropic()
        const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

        // Prompt specifically designed for AI news discovery within the last 24 hours
        const prompt = `You are an expert AI News Analyst. Your task is to find and curate the most important AI developments from the last 24 hours (Date: ${today}).

Search the web specifically for news published in the last 24 hours involving:
1. Major AI research breakthroughs and academic papers
2. Significant product launches or updates
3. Important industry moves

Filter for HIGH IMPACT items only.
Prioritize verified technical breakthroughs and news from major labs.

Return a JSON object with this EXACT structure (no markdown, just JSON):
{
  "date": "${today}",
  "stories": [
    {
      "id": "unique_id_1",
      "title": "Clear, punchy headline",
      "summary": "2-3 sentence technical summary.",
      "source": "Source Name",
      "date": "YYYY-MM-DD",
      "url": "link_to_source",
      "tags": ["Tag1", "Tag2"],
      "priority": "high",
      "category": "New Tools"
    }
  ]
}

Return EXACTLY 2 high quality items. Keep response concise to save tokens.`

        console.log("=== FETCHING AI NEWS WITH CLAUDE WEB SEARCH ===")

        const response = await anthropic.beta.messages.create({
            model: "claude-sonnet-4-5-20250929",
            max_tokens: 1000,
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
        } as any)

        // Extract text from response
        let textContent = ""
        for (const block of response.content) {
            if (block.type === "text") {
                textContent += block.text
            }
        }

        console.log("Claude news response length:", textContent.length)

        // Parse JSON
        let newsData = { date: today, stories: [] }
        try {
            const cleaned = textContent.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
            const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
                newsData = JSON.parse(jsonMatch[0])
            }
        } catch (e) {
            console.error("Failed to parse Claude news results:", e)
            console.log("Raw content:", textContent)
        }

        return NextResponse.json(newsData)

    } catch (error) {
        console.error("News fetch error:", error)
        return NextResponse.json(
            { error: `Failed to fetch news: ${error instanceof Error ? error.message : "Unknown"}` },
            { status: 500 }
        )
    }
}
