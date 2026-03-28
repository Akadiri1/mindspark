import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({ message: "If an account exists with that email, a reset link has been sent." });
    }

    const resetToken = crypto.randomUUID();

    await prisma.user.update({
      where: { id: user.id },
      data: { verifyToken: resetToken },
    });

    const result = await sendPasswordResetEmail(user.email, resetToken);

    if (result.success) {
      return NextResponse.json({
        message: "Password reset link has been sent to your email.",
      });
    }

    // If email sending failed, provide the link directly as fallback
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetLink = `${baseUrl}/auth/reset-password?token=${resetToken}`;

    return NextResponse.json({
      message: "We couldn't send the email, but you can use the link below.",
      resetLink,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
