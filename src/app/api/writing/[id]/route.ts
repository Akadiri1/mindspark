import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET /api/writing/[id] — get full writing session with analytics
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const writing = await prisma.writingSession.findFirst({
    where: { id, userId: session.userId },
  });

  if (!writing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    ...writing,
    snapshots: JSON.parse(writing.snapshots),
    events: JSON.parse(writing.events),
  });
}

// DELETE /api/writing/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const existing = await prisma.writingSession.findFirst({
    where: { id, userId: session.userId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.writingSession.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
