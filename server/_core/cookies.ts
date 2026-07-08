/**
 * Cookie option helpers for the session cookie.
 *
 * We no longer depend on Express types — use a minimal inline shape that is
 * compatible with both Next.js `ResponseCookies.set()` and the legacy Express
 * res.cookie() call signature.
 */

/** Minimal request shape we need to detect secure context. */
export type CookieRequest = {
  protocol?: string;
  headers: Record<string, string | string[] | undefined>;
};

/** Cookie attributes returned by getSessionCookieOptions. */
export type SessionCookieOptions = {
  domain?: string;
  httpOnly: boolean;
  path: string;
  sameSite: "none" | "lax" | "strict";
  secure: boolean;
};

function isSecureRequest(req: CookieRequest): boolean {
  if (req.protocol === "https") return true;

  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;

  const protoList = Array.isArray(forwardedProto)
    ? forwardedProto
    : forwardedProto.split(",");

  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}

/**
 * Returns the standard session cookie attributes.
 * `domain` is intentionally omitted so the browser scopes the cookie to the
 * exact host, which avoids cross-subdomain leakage.
 */
export function getSessionCookieOptions(req: CookieRequest): SessionCookieOptions {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req),
  };
}
