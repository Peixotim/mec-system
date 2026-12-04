import { defineConfig, devices } from '@playwright/test'

const port = 3117
const baseURL = `http://localhost:${port}`

export default defineConfig({
  testDir: 'e2e',
  reporter: 'list',
  use: { baseURL, ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, trace: 'retain-on-failure' },
  webServer: {
    command: `pnpm build && pnpm start --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    // The API runs apart, with APP_ORIGINS naming this port (README).
    env: { API_URL: process.env.API_URL ?? 'http://localhost:3333' },
    timeout: 240_000,
  },
})
