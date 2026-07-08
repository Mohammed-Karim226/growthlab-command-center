import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Treat server-only packages as external so Next.js doesn't attempt to
  // bundle them into the edge runtime or client bundle.
  serverExternalPackages: ["mysql2", "drizzle-orm"],

  // Strict mode surfaces double-invoke bugs during development.
  reactStrictMode: true,

  // Enforce TypeScript type-checking errors as build errors.
  typescript: {
    ignoreBuildErrors: false,
  },

  // Surface ESLint errors in CI.
  eslint: {
    ignoreDuringBuilds: false,
  },

  // HTTP security headers applied to every response.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
