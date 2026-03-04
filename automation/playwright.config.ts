import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: 1,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: "http://localhost:3000",
    screenshot: "on",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
    },
  ],
  webServer: [
    {
      command: "npx tsx src/index.ts",
      cwd: "../server",
      port: 4000,
      reuseExistingServer: true,
      timeout: 10_000,
    },
    {
      command: "npx vite --port 3000",
      cwd: "../ui",
      port: 3000,
      reuseExistingServer: true,
      timeout: 10_000,
    },
  ],
});
