import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await verifySession();
    if (!session?.userId) return NextResponse.json({ count: 0 });

    const count = await prisma.message.count({
      where: { receiverId: session.userId },
    });

    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}
