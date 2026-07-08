import "dotenv/config";
import { appRouter } from "@server/routers";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { sdk } from "@server/_core/sdk";
import type { TrpcContext } from "@server/_core/context";
import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "@server/_core/cookies";

const createContext = async (req: NextRequest): Promise<TrpcContext> => {
  let user: TrpcContext["user"] = null;

  try {
    // Adapt NextRequest to the minimal shape sdk.authenticateRequest needs
    const adaptedReq = {
      headers: {
        cookie: req.headers.get("cookie") ?? "",
        authorization: req.headers.get("authorization") ?? undefined,
      },
      protocol: req.nextUrl.protocol.replace(":", ""),
      hostname: req.nextUrl.hostname,
    } as Parameters<typeof sdk.authenticateRequest>[0];

    user = await sdk.authenticateRequest(adaptedReq);
  } catch {
    // Authentication is optional for public procedures
    user = null;
  }

  // Provide a no-op res shim; cookie clearing is handled at the route level below
  return {
    req: req as unknown as TrpcContext["req"],
    res: {
      clearCookie: () => undefined,
    } as unknown as TrpcContext["res"],
    user,
  };
};

const handler = async (req: NextRequest): Promise<Response> => {
  const context = await createContext(req);

  const response = await fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => context,
    onError: ({ error, path }) => {
      // Only log unexpected server errors; auth errors are expected
      if (error.code === "INTERNAL_SERVER_ERROR") {
        console.error(`[tRPC] Error on ${path ?? "unknown"}:`, error);
      }
    },
  });

  // Clear the session cookie when the client calls auth.logout
  // The procedure name appears in the URL path, e.g. /api/trpc/auth.logout
  const isLogout = req.nextUrl.pathname.includes("auth.logout");

  if (isLogout) {
    const adaptedReq = {
      headers: { cookie: req.headers.get("cookie") ?? "" },
      protocol: req.nextUrl.protocol.replace(":", ""),
      hostname: req.nextUrl.hostname,
    } as Parameters<typeof getSessionCookieOptions>[0];

    const cookieOptions = getSessionCookieOptions(adaptedReq);
    const nextResponse = new NextResponse(response.body, response);
    nextResponse.cookies.set(COOKIE_NAME, "", {
      ...cookieOptions,
      maxAge: 0,
      expires: new Date(0),
    });
    return nextResponse;
  }

  return response;
};

export { handler as GET, handler as POST };
