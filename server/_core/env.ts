/**
 * Typed environment variable accessor for server-side code.
 *
 * All values are read once at module load time. Optional fields fall back to
 * an empty string so callers can do a truthiness check without TypeScript
 * complaining about `string | undefined`.
 *
 * Required fields throw at startup if absent in production so misconfigured
 * deployments fail fast rather than producing subtle runtime errors.
 */

function requireInProduction(key: string, value: string): string {
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(
      `Missing required environment variable: ${key}. Set it before starting the server.`
    );
  }
  return value;
}

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: requireInProduction(
    "JWT_SECRET",
    process.env.JWT_SECRET ?? ""
  ),
  databaseUrl: requireInProduction(
    "DATABASE_URL",
    process.env.DATABASE_URL ?? ""
  ),
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
} as const;
