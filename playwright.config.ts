import { defineConfig } from "@playwright/test";

const port = process.env.PLAYWRIGHT_PORT ?? "3000";
const origin = "http://127.0.0.1:" + port;

export default defineConfig({
  testDir: "./tests/browser",
  use: { baseURL: origin, launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROME }, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 850 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 } } }
  ],
  webServer: {
    command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port " + port,
    url: origin,
    reuseExistingServer: !process.env.CI
  }
});
