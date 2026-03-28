import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return new NextResponse("Missing verification token", { status: 400 });
  }

  try {
    const user = await prisma.user.findFirst({
      where: { verifyToken: token },
    });

    if (!user) {
      return new NextResponse("Invalid or expired verification token", { status: 400 });
    }

    // Mark as verified and remove the token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        verifyToken: null,
      },
    });

    // Auto-login the user after verifying
    await createSession(user.id, user.role);

    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch (error) {
    console.error("Verification error:", error);
    return new NextResponse("Internal server error during verification", { status: 500 });
  }
}
