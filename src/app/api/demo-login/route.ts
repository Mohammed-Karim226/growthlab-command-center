import "dotenv/config";
import { NextRequest, NextResponse } from "next/server";
import { sdk } from "@server/_core/sdk";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "@server/_core/cookies";

export async function GET(req: NextRequest) {
  // Demo: Create a session for a test user
  const sessionToken = await sdk.createSessionToken("demo-user-123", {
    name: "Demo User",
  });

  const response = NextResponse.redirect(new URL("/", req.url));
  const cookieOptions = getSessionCookieOptions(req as any);
  response.cookies.set(COOKIE_NAME, sessionToken, {
    ...cookieOptions,
    maxAge: ONE_YEAR_MS,
  });
  return response;
}
