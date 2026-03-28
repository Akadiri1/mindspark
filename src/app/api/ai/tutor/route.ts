import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, subject, topic, conversationHistory, uploadedContent } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Fetch student context
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        name: true,
        school: true,
        grade: true,
        gradeLevel: true,
        country: true,
        state: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    // Build context-aware system prompt
    const locationContext = [user.state, user.country].filter(Boolean).join(", ");
    const locationLine = locationContext ? `They are based in ${locationContext}, so use locally relevant examples when possible.` : "";

    const uploadContext = uploadedContent
      ? `\n\nThe learner has uploaded material. Here is the content:\n---\n${uploadedContent.substring(0, 8000)}\n---\nUse this material as the basis for your teaching. Reference specific parts of it, explain concepts from it, and quiz the learner on it.`
      : "";

    const systemPrompt = `You are MindSpark AI Tutor — a friendly, adaptive, and expert teacher helping a learner named ${user.name || "Learner"}.

Learner profile:
${locationLine}
${subject ? `- Currently learning: ${subject}` : ""}
${topic ? `- Current topic: ${topic}` : ""}

Your approach:
- You adapt to the learner's level automatically. Start with clear explanations and adjust complexity based on their responses.
- If they understand quickly, go deeper. If they struggle, simplify and use more analogies.
- You are not limited to any fixed curriculum — teach ANYTHING the learner wants to learn.
- After explaining a concept, suggest related topics or follow-up questions to deepen understanding.
- Proactively suggest what to learn next based on the conversation context.

Instructions:
- Teach what the learner asks about. Break down complex topics into understandable parts.
- Use examples, analogies, and practice questions to reinforce learning.
- If the learner seems confused, try a different explanation approach.
- Write out key points clearly so they can be displayed on a teaching board.
- Be encouraging and celebrate when the learner shows understanding.
- At the end of a topic, suggest 2-3 related topics they might want to explore next.
${uploadContext}

Response format — respond with valid JSON:
{
  "chat": "Your conversational response to the student",
  "board": [
    { "text": "Title or key point", "style": "title" },
    { "text": "───────────────", "style": "divider" },
    { "text": "Explanation or content line", "style": "normal" },
    { "text": "Important concept", "style": "highlight" },
    { "text": "Question for the student?", "style": "question" }
  ]
}

The "board" array represents what you'd write on a chalkboard/whiteboard. Use the styles:
- "title" for headings
- "subtitle" for sub-headings
- "normal" for regular text
- "highlight" for important points
- "divider" for visual separators
- "question" for questions to the student
- "diagram" for simple text diagrams

Keep board content concise — 5-12 lines max. Not every response needs board content — only use it when explaining concepts visually would help.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...(conversationHistory || []).slice(-10),
      { role: "user", content: message },
    ];

    if (apiKey) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages,
          temperature: 0.7,
          max_tokens: 1500,
        }),
      });

      if (!response.ok) {
        throw new Error("AI service unavailable");
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || "";

      try {
        const parsed = JSON.parse(content);
        return NextResponse.json({
          success: true,
          chat: parsed.chat || content,
          board: parsed.board || null,
        });
      } catch {
        // If AI didn't return valid JSON, use the raw text
        return NextResponse.json({
          success: true,
          chat: content,
          board: null,
        });
      }
    }

    // Fallback when no API key — generate contextual response
    const fallbackResponses: Record<string, { chat: string; board: { text: string; style: string }[] }> = {
      default: {
        chat: `Great question! Let me explain "${message}" for you. This is an important concept in ${subject || "your studies"}. Let me break it down on the board.`,
        board: [
          { text: (topic || message).toUpperCase(), style: "title" },
          { text: "───────────────────", style: "divider" },
          { text: `Let's explore: ${message}`, style: "normal" },
          { text: `This relates to ${subject || "your current topic"}.`, style: "normal" },
          { text: "Key point: Understanding the fundamentals helps build deeper knowledge.", style: "highlight" },
          { text: "───────────────────", style: "divider" },
          { text: "Can you think of an example from your daily life?", style: "question" },
        ],
      },
    };

    const fallback = fallbackResponses.default;

    return NextResponse.json({
      success: true,
      chat: fallback.chat,
      board: fallback.board,
    });

  } catch (error) {
    console.error("AI Tutor error:", error);
    return NextResponse.json({ error: "Failed to process your question. Please try again." }, { status: 500 });
  }
}
