import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secure-jwt-key-for-learnly-prototype"
);

/** Paths anyone can visit with no session */
const PUBLIC_PAGES = ["/", "/auth/login", "/auth/signup", "/auth/forgot-password", "/auth/reset-password"];
const PUBLIC_API   = [
  "/api/auth/login",
  "/api/auth/signup",
  "/api/auth/verify",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── 1. Always allow Next.js internals & static assets ──
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // ── 2. Check for a session cookie ──
  const sessionToken = request.cookies.get("session")?.value ?? null;

  let payload: { userId?: string; role?: string } | null = null;

  if (sessionToken) {
    try {
      const result = await jwtVerify(sessionToken, secretKey, {
        algorithms: ["HS256"],
      });
      payload = result.payload as { userId?: string; role?: string };
    } catch {
      payload = null;
    }
  }

  const isAuthenticated = payload !== null && Boolean(payload.userId);

  // ── 3. Public API routes — always allow ──
  if (PUBLIC_API.some((p) => pathname === p || pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // ── 4. Auth pages — redirect to dashboard if already logged in ──
  if (PUBLIC_PAGES.includes(pathname)) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // ── 5. All other pages & API routes require authentication ──
  if (!isAuthenticated) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete("session");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
