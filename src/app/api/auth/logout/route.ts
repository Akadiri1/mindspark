import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth";

export async function POST() {
  try {
    await deleteSession();
    return NextResponse.json({ success: true, message: "Logged out completely" });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete secure session cookie" }, { status: 500 });
  }
}
