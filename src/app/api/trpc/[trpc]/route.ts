import "dotenv/config";
import { appRouter } from "@server/routers";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { TrpcContext } from "@server/_core/context";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import * as db from "@server/db";
import { ENV } from "@server/_core/env";

const createContext = async (req: NextRequest): Promise<TrpcContext> => {
  let user: TrpcContext["user"] = null;

  try {
    const authObj = await auth();
    const userId = authObj.userId;
    if (userId) {
      let dbUser = await db.getUserByOpenId(userId);
      
      if (!dbUser) {
        await db.upsertUser({
          openId: userId,
          name: null,
          email: null,
          loginMethod: "clerk",
          lastSignedIn: new Date(),
        });
        dbUser = await db.getUserByOpenId(userId);
      } else {
        await db.upsertUser({
          openId: userId,
          lastSignedIn: new Date(),
        });
        dbUser = await db.getUserByOpenId(userId);
      }
      
      user = dbUser ?? null;
    }
  } catch (error) {
    console.error("[Auth] Failed to authenticate with Clerk:", error);
    user = null;
  }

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

  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => context,
    onError: ({ error, path }) => {
      if (error.code === "INTERNAL_SERVER_ERROR") {
        console.error(`[tRPC] Error on ${path ?? "unknown"}:`, error);
      }
    },
  });
};

export { handler as GET, handler as POST };
