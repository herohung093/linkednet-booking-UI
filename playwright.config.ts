import { defineConfig } from "@playwright/test";

const PORT = 3100;

// Every API call is answered by tests/e2e/fixtures.ts, so no backend is needed.
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: `http://localhost:${PORT}`,
    timezoneId: "Australia/Sydney",
    locale: "en-AU",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { NEXT_PUBLIC_BASE_URL: "http://localhost:8080" },
    timeout: 180_000,
    // A server left over from earlier would serve an old build
    reuseExistingServer: false,
  },
});
