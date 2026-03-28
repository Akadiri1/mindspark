import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { image } = await req.json();

    if (!image || typeof image !== "string") {
      return NextResponse.json({ error: "Image data is required" }, { status: 400 });
    }

    // Validate it's a data URL (base64 image)
    if (!image.startsWith("data:image/")) {
      return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
    }

    // Limit size (~2MB in base64)
    if (image.length > 2_800_000) {
      return NextResponse.json({ error: "Image too large. Max 2MB." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.userId },
      data: { profilePicture: image },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Profile picture upload error:", error);
    return NextResponse.json({ error: "Failed to upload profile picture" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await verifySession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: session.userId },
      data: { profilePicture: null },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Profile picture delete error:", error);
    return NextResponse.json({ error: "Failed to remove profile picture" }, { status: 500 });
  }
}
