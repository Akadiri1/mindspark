import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET /api/writing — list user's writing sessions
export async function GET() {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessions = await prisma.writingSession.findMany({
    where: { userId: session.userId },
    orderBy: { lastEditedAt: "desc" },
    select: {
      id: true,
      title: true,
      prompt: true,
      status: true,
      wordCount: true,
      totalKeystrokes: true,
      totalPastes: true,
      pastedChars: true,
      activeTimeMs: true,
      revisionCount: true,
      startedAt: true,
      lastEditedAt: true,
      submittedAt: true,
    },
  });

  return NextResponse.json(sessions);
}

// POST /api/writing — create or update a writing session
export async function POST(req: NextRequest) {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    id,
    title,
    prompt,
    content,
    status,
    totalKeystrokes,
    totalPastes,
    pastedChars,
    totalDeletes,
    wordCount,
    revisionCount,
    activeTimeMs,
    idleTimeMs,
    snapshots,
    events,
  } = body;

  if (!title || content === undefined) {
    return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
  }

  const data = {
    userId: session.userId,
    title,
    prompt: prompt || null,
    content,
    status: status || "draft",
    totalKeystrokes: totalKeystrokes || 0,
    totalPastes: totalPastes || 0,
    pastedChars: pastedChars || 0,
    totalDeletes: totalDeletes || 0,
    wordCount: wordCount || 0,
    revisionCount: revisionCount || 0,
    activeTimeMs: activeTimeMs || 0,
    idleTimeMs: idleTimeMs || 0,
    snapshots: JSON.stringify(snapshots || []),
    events: JSON.stringify(events || []),
    lastEditedAt: new Date(),
    ...(status === "submitted" ? { submittedAt: new Date() } : {}),
  };

  let result;
  if (id) {
    // Verify ownership
    const existing = await prisma.writingSession.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    result = await prisma.writingSession.update({
      where: { id },
      data,
    });
  } else {
    result = await prisma.writingSession.create({ data });
  }

  return NextResponse.json({ id: result.id, status: result.status });
}
