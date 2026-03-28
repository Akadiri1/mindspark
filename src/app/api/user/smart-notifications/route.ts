import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await verifySession();
    if (!session?.userId) return NextResponse.json([]);

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { name: true, xp: true, streak: true, level: true },
    });

    if (!user) return NextResponse.json([]);

    const notifications: any[] = [];
    const now = new Date();
    const hour = now.getHours();

    // Time-based learning reminders
    if (hour >= 9 && hour < 12) {
      notifications.push({
        id: "morning-learn",
        title: "Morning study time",
        body: "Your brain is sharpest in the morning. Try a quick AI Tutor session!",
        type: "reminder",
        time: "Just now",
        read: false,
      });
    } else if (hour >= 14 && hour < 17) {
      notifications.push({
        id: "afternoon-learn",
        title: "Afternoon review",
        body: "Great time to review what you learned this morning or try something new.",
        type: "suggestion",
        time: "Just now",
        read: false,
      });
    }

    // Streak motivation
    if (user.streak > 0 && user.streak % 7 === 0) {
      notifications.push({
        id: "streak-milestone",
        title: "Streak milestone!",
        body: `You've maintained a ${user.streak}-day streak. Keep it up!`,
        type: "achievement",
        time: "Today",
        read: false,
      });
    }

    // XP milestone
    if (user.xp > 0 && user.xp % 100 === 0) {
      notifications.push({
        id: "xp-milestone",
        title: "XP milestone reached",
        body: `You've earned ${user.xp} XP total. Great progress!`,
        type: "achievement",
        time: "Today",
        read: false,
      });
    }

    // Writing reminder
    const recentWriting = await prisma.writingSession.findFirst({
      where: { userId: session.userId, status: "draft" },
      orderBy: { lastEditedAt: "desc" },
    });

    if (recentWriting) {
      const daysSince = Math.floor((now.getTime() - new Date(recentWriting.lastEditedAt).getTime()) / 86400000);
      if (daysSince >= 1) {
        notifications.push({
          id: "writing-draft",
          title: "Unfinished writing",
          body: `"${recentWriting.title}" is still a draft. Continue where you left off.`,
          type: "reminder",
          time: `${daysSince}d ago`,
          read: false,
        });
      }
    }

    return NextResponse.json(notifications);
  } catch {
    return NextResponse.json([]);
  }
}
