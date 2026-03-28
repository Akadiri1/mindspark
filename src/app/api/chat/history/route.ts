import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const peerId = url.searchParams.get("userId");

    if (!peerId) {
      return NextResponse.json({ error: "Missing peer userId." }, { status: 400 });
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: session.userId as string, receiverId: peerId },
          { senderId: peerId, receiverId: session.userId as string }
        ]
      },
      orderBy: { createdAt: 'asc' },
      take: 100
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error("Chat history fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
