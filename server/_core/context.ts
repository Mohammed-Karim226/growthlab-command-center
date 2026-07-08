import type { User } from "../../drizzle/schema";
import type { NextRequest } from "next/server";

/**
 * Minimal response shim used by the tRPC route handler.
 * We don't use Express in Next.js — cookie management is done at the
 * Next.js response level.
 */
export type TrpcResShim = {
  clearCookie: (name: string, options?: Record<string, unknown>) => void;
};

export type TrpcContext = {
  req: NextRequest;
  res: TrpcResShim;
  user: User | null;
};

// Note: createContext is now implemented directly in src/app/api/trpc/[trpc]/route.ts
// This file remains for type definitions only
