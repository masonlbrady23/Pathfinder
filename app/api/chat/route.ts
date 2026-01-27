import { anthropic } from "@ai-sdk/anthropic"
import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from "ai"

export const maxDuration = 60

export async function POST(req: Request) {
  try {
    const { messages, context }: { messages: UIMessage[]; context: string } =
      await req.json()

    if (!messages || !Array.isArray(messages)) {
      return Response.json(
        { error: "Invalid request: messages array required" },
        { status: 400 }
      )
    }

    const systemPrompt = `You are a helpful assistant embedded in a career intelligence research tool called Pathfinder.
You have access to the user's research data about professionals they're interested in connecting with.

Here is the current research data:
${context}

Help the user analyze this data, answer questions about the people they've researched, compare contacts, suggest outreach strategies, identify patterns in career trajectories, and provide networking advice.

Be concise but insightful. Reference specific details from the data when relevant.`

    const result = streamText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
      abortSignal: req.signal,
    })

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      consumeSseStream: consumeStream,
    })
  } catch (error) {
    console.error("Chat error:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return Response.json(
      { error: `Chat failed: ${message}` },
      { status: 500 }
    )
  }
}
