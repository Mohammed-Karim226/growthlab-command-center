import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { COOKIE_NAME } from "@shared/const";

/**
 * Edge Middleware — runs before every matched request.
 *
 * Responsibilities:
 * 1. Protect `/admin/*` — redirect to login if session cookie is absent or invalid.
 * 2. Protect `/client/*` — same.
 * 3. Leave `/api/*` and public routes untouched (tRPC handles its own auth).
 *
 * We do a lightweight JWT signature check here (no DB call) so the edge
 * stays fast.  The full user record + role check happens inside tRPC
 * procedures and Server Components.
 */

const PROTECTED_PREFIXES = ["/admin", "/client"];

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET ?? "";
  // In development without a secret, skip verification so dev flow works
  if (!secret) return new TextEncoder().encode("dev-secret");
  return new TextEncoder().encode(secret);
}

async function isValidSession(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (!isProtected) return NextResponse.next();

  const sessionToken = req.cookies.get(COOKIE_NAME)?.value;

  if (sessionToken && (await isValidSession(sessionToken))) {
    return NextResponse.next();
  }

  // Redirect to the login/demo-login page, preserving the intended destination
  const loginUrl = new URL("/api/demo-login", req.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  /*
   * Match all admin and client routes, but NOT:
   * - _next/static  (static files)
   * - _next/image   (image optimization)
   * - favicon.ico
   * - /api routes   (handled by tRPC / OAuth handlers)
   */
  matcher: ["/admin/:path*", "/client/:path*"],
};
