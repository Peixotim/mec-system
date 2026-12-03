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
    timeout: 240_000,
    env: {
      MECHANIC_USER: 'mecanico',
      MECHANIC_PASSWORD: 'e2epassword',
      SESSION_SECRET: 'e2esecret',
    },
  },
})
