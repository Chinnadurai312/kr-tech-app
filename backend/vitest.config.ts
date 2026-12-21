import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["tests/**/*.test.ts"],
    env: { DEMO_MODE: "true", DEMO_ADMIN_PASSWORD: "test-password", NODE_ENV: "test" },
  },
});
