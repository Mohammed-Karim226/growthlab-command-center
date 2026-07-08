import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    // Use Node environment for server-side tests
    environment: "node",
    // Match test files in server/ and src/
    include: ["server/**/*.test.ts", "src/**/*.test.ts", "src/**/*.test.tsx"],
    // Path aliases must mirror tsconfig so imports resolve in tests
    alias: {
      "@shared": path.resolve(__dirname, "shared"),
      "@server": path.resolve(__dirname, "server"),
      "@": path.resolve(__dirname, "src"),
    },
  },
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "shared"),
      "@server": path.resolve(__dirname, "server"),
      "@": path.resolve(__dirname, "src"),
    },
  },
});
