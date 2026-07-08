import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { ForbiddenError } from "@shared/_core/errors";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { ENV } from "./env";
import type { CookieRequest } from "./cookies";

// Utility function
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

export type SessionPayload = {
  openId: string;
  appId: string;
  name: string;
};

// Simple type for user info
export interface SimpleUserInfo {
  openId: string;
  name: string;
  email?: string;
  loginMethod?: string;
  platform?: string;
  taskUid?: string;
}

class SDKServer {
  /**
   * Exchange an OAuth authorization code for tokens via the configured OAuth server.
   */
  async exchangeCodeForToken(
    code: string,
    state: string
  ): Promise<{ accessToken: string; refreshToken?: string }> {
    if (!ENV.oAuthServerUrl) {
      throw new Error("OAUTH_SERVER_URL is not configured");
    }

    const url = new URL("/oauth/token", ENV.oAuthServerUrl);
    const response = await fetch(url.toString(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, state, appId: ENV.appId }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(
        `OAuth token exchange failed (${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    const data = (await response.json()) as {
      access_token: string;
      refresh_token?: string;
    };

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
    };
  }

  /**
   * Fetch user profile from the OAuth server using an access token.
   */
  async getUserInfo(accessToken: string): Promise<SimpleUserInfo> {
    if (!ENV.oAuthServerUrl) {
      throw new Error("OAUTH_SERVER_URL is not configured");
    }

    const url = new URL("/oauth/userinfo", ENV.oAuthServerUrl);
    const response = await fetch(url.toString(), {
      headers: { authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(
        `OAuth userinfo failed (${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return (await response.json()) as SimpleUserInfo;
  }

  private parseCookies(cookieHeader: string | undefined) {
    if (!cookieHeader) {
      return new Map<string, string>();
    }

    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }

  private getSessionSecret() {
    const secret = ENV.cookieSecret;
    if (!secret) {
      if (ENV.isProduction) {
        throw new Error("Missing JWT_SECRET environment variable");
      }
      console.warn("[Auth] JWT_SECRET not set; using insecure dev secret");
      return new TextEncoder().encode("dev-secret");
    }

    return new TextEncoder().encode(secret);
  }

  /**
   * Create a session token for a user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(
    openId: string,
    options: { expiresInMs?: number; name?: string } = {}
  ): Promise<string> {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || "",
      },
      options
    );
  }

  async signSession(
    payload: SessionPayload,
    options: { expiresInMs?: number } = {}
  ): Promise<string> {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1000);
    const secretKey = this.getSessionSecret();

    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name,
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setExpirationTime(expirationSeconds)
      .sign(secretKey);
  }

  async verifySession(
    cookieValue: string | undefined | null
  ): Promise<{ openId: string; appId: string; name: string } | null> {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }

    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"],
      });
      const { openId, appId, name } = payload as Record<string, unknown>;

      if (
        !isNonEmptyString(openId) ||
        !isNonEmptyString(appId) ||
        !isNonEmptyString(name)
      ) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }

      return {
        openId,
        appId,
        name,
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }

  async authenticateRequest(req: CookieRequest): Promise<AuthenticatedUser> {
    // 1. Prefer the session cookie
    const rawCookie = Array.isArray(req.headers.cookie)
      ? req.headers.cookie.join("; ")
      : req.headers.cookie;
    const cookies = this.parseCookies(rawCookie);
    let sessionToken = cookies.get(COOKIE_NAME);

    // 2. Fallback to Authorization header
    if (!sessionToken) {
      const authHeader = req.headers.authorization;
      if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
        sessionToken = authHeader.slice(7);
      }
    }

    const session = await this.verifySession(sessionToken);

    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }

    const sessionUserId = session.openId;
    const signedInAt = new Date();
    let user = await db.getUserByOpenId(sessionUserId);

    // If user not in DB, create a simple user
    if (!user) {
      await db.upsertUser({
        openId: sessionUserId,
        name: session.name || null,
        email: null,
        loginMethod: null,
        lastSignedIn: signedInAt,
      });
      user = await db.getUserByOpenId(sessionUserId);
    }

    if (!user) {
      throw ForbiddenError("User not found");
    }

    await db.upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt,
    });

    return user;
  }
}

export type AuthenticatedUser = User & {
  taskUid?: string;
  isCron?: boolean;
};

export const sdk = new SDKServer();
