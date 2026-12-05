import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
    testDir: 'e2e',
    use: {
        baseURL: 'http://localhost:5173',
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ],
    // Starts the dev server before the tests, or uses the one that is already running
    webServer: {
        command: 'npm run dev',
        url: 'http://localhost:5173',
        reuseExistingServer: !process.env.CI,
    },
})
