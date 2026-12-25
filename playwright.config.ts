import { defineConfig, devices } from "@playwright/test";

// Parallel worktrees need their own port, because a running server is reused.
const baseURL = `http://127.0.0.1:${process.env.E2E_PORT ?? 4322}`;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  fullyParallel: false,
  reporter: "line",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.E2E_CHROMIUM },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1536, height: 1024 },
      },
    },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `python3 -m http.server ${new URL(baseURL).port} --bind 127.0.0.1 --directory dist`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
