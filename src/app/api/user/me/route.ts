import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        grade: true,
        gradeLevel: true,
        school: true,
        level: true,
        xp: true,
        streak: true,
        profilePicture: true,
        profileData: true,
        continent: true,
        country: true,
        state: true,
        city: true,
        localGovt: true,
        createdAt: true,
        children: {
          select: {
            id: true,
            name: true,
            grade: true,
            gradeLevel: true,
            school: true,
            level: true,
            xp: true,
            streak: true,
          }
        },
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Failed to fetch user:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
