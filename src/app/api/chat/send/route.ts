import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import OpenAI from "openai";

// If you don't have an API key locally testing, we fallback to a simple word filter.
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const BASIC_BANNED_WORDS = ["hate", "kill", "stupid", "idiot", "dumb", "ugly"];

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { receiverId, content } = body;

    if (!receiverId || !content) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    let isFlagged = false;

    // AI Validation Proxy
    if (openai) {
      try {
        const aiResponse = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are a strict safety moderator for a K-12 school application. Determine if the user's message is toxic, bullying, or inappropriate. Respond EXACTLY with the word SAFE or TOXIC. Do not output anything else."
            },
            {
              role: "user",
              content: `Message: "${content}"`
            }
          ],
          temperature: 0,
        });

        const judgment = aiResponse.choices[0]?.message?.content?.trim().toUpperCase();
        if (judgment === "TOXIC") {
          isFlagged = true;
        }
      } catch (aiErr) {
        console.error("AI Moderation failed, falling back to basic filter.", aiErr);
        isFlagged = BASIC_BANNED_WORDS.some(word => content.toLowerCase().includes(word));
      }
    } else {
      isFlagged = BASIC_BANNED_WORDS.some(word => content.toLowerCase().includes(word));
    }

    // Persist the transaction
    const message = await prisma.message.create({
      data: {
        senderId: session.userId as string,
        receiverId,
        content: isFlagged ? "[This message was hidden by the Safety AI Moderation system.]" : content,
        isFlagged,
      }
    });

    return NextResponse.json({ 
      success: true, 
      messageId: message.id, 
      flagged: isFlagged,
      deliveredContent: message.content 
    });

  } catch (error) {
    console.error("Message send error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
