import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { level, profileData } = await req.json();

    if (!level || !profileData) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: session.userId as string },
      data: {
        level,
        profileData: JSON.stringify(profileData),
        xp: { increment: 50 }, // 50 XP reward for onboarding
      },
      select: { id: true, level: true, xp: true }
    });

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Assessment submit error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
