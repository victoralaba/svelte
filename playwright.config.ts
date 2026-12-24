import { defineConfig } from "@playwright/test";

export default defineConfig({
  testMatch: "**/*.e2e.{ts,js}",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: "http://localhost:4173",
    trace: "retain-on-failure",
    // Pre-installed Chromium in cloud sandboxes; CI downloads its own.
    launchOptions: {
      ...(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {}),
      ...(process.env.PW_NO_SANDBOX ? { args: ["--no-sandbox", "--disable-dev-shm-usage"] } : {}),
    },
  },
  webServer: {
    command: process.env.DISABLE_WORKERD
      ? "pnpm exec vite dev --port 4173"
      : "pnpm build && pnpm preview",
    port: 4173,
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
  },
});
