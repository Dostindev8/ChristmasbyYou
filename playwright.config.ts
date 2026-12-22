import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL, launchOptions: { executablePath: process.env.CHROME_PATH || undefined } },
  webServer: { command: "pnpm dev", url: baseURL, reuseExistingServer: true },
  projects: [
    { name: "chromium-375", use: { ...devices["Pixel 5"] } },
  ],
});
