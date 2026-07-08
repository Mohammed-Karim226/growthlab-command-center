import type { User } from "../../drizzle/schema";
import type { CookieRequest } from "./cookies";
import { sdk } from "./sdk";

/**
 * Minimal response shim used by the tRPC route handler.
 * We don't use Express in Next.js — cookie management is done at the
 * Next.js response level.
 */
export type TrpcResShim = {
  clearCookie: (name: string, options?: Record<string, unknown>) => void;
};

export type TrpcContext = {
  req: CookieRequest;
  res: TrpcResShim;
  user: User | null;
};

export async function createContext(opts: {
  req: CookieRequest;
  res: TrpcResShim;
}): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
