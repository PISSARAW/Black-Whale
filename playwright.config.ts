import { randomBytes } from 'node:crypto'
import { defineConfig, devices } from 'playwright/test'

// Not 3000/3002: those are the ports the dev scripts use. The process-derived
// pair also lets two Playwright commands run concurrently without sharing a
// server or racing while rewriting the same adapter output.
// Playwright reloads this config in its worker processes, so persist the first
// PID in the inherited environment rather than recalculating it in each worker.
const RUN_ID = process.env.BLACK_WHALE_E2E_RUN_ID ?? String(process.pid)
process.env.BLACK_WHALE_E2E_RUN_ID = RUN_ID
const PORT_OFFSET = Number(RUN_ID) % 1_000
// Keep the entire range clear of the browser-restricted ports 5060 and 5061.
const WEB_PORT = 17_000 + PORT_OFFSET * 2
const ADMIN_PORT = WEB_PORT + 1
const ADMIN_ORIGIN = `https://127.0.0.1:${ADMIN_PORT}`
process.env.BLACK_WHALE_E2E_ADMIN_URL = ADMIN_ORIGIN
const WEB_OUTPUT = `build-e2e-${RUN_ID}`
const SVELTE_OUTPUT = `.svelte-kit-e2e-${RUN_ID}`

// Workers reload this config and share the password only for this test run.
const ADMIN_PASSWORD = process.env.BLACK_WHALE_E2E_ADMIN_PASSWORD ?? randomBytes(24).toString('hex')
process.env.BLACK_WHALE_E2E_ADMIN_PASSWORD = ADMIN_PASSWORD

export default defineConfig({
  testDir: './tests',
  testIgnore: '**/*.production.spec.ts',
  // The Linux runners render WebGL on the CPU. Several journeys cross more
  // than one scene. Keep individual action assertions on the shorter budget.
  timeout: process.env.CI ? 120_000 : 60_000,
  // A failed e2e is nearly always a real break, but a browser can be flaky on a
  // cold CI runner; one retry there and none locally.
  retries: process.env.CI ? 1 : 0,
  // CI renders WebGL in software. Keep one scene active at a time so browser
  // input and assertions do not contend with another renderer for the CPU.
  workers: process.env.CI ? 1 : 4,
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
  },
  // Built, not `vite dev`.
  //
  // The dev server transforms modules on demand, which put every page on
  // screen several seconds before Svelte bound it. In that window a click
  // lands on the element, is recorded by the DOM, and reaches no handler — so
  // the gesture vanished and the assertion that followed failed on an
  // interface that was merely not listening yet. It moved from test to test
  // between runs, which is what a suite racing its own server looks like, and
  // it went unseen for as long as nothing in CI ran Playwright at all.
  //
  // Both apps are `adapter-node`, so this is the same artefact the deploy
  // serves. Measured on `/hunt`: painted in 1.1s and answering the first click
  // at 5.4s, against a dev server that swallowed that click outright.
  webServer: [
    {
      command: `BLACK_WHALE_WEB_OUTPUT=${JSON.stringify(WEB_OUTPUT)} BLACK_WHALE_SVELTE_OUTPUT=${JSON.stringify(SVELTE_OUTPUT)} pnpm --filter @black-whale/web build && pnpm --filter @black-whale/web exec node ${JSON.stringify(`${WEB_OUTPUT}/index.js`)}`,
      url: `http://127.0.0.1:${WEB_PORT}/health`,
      reuseExistingServer: !process.env.CI,
      // Include the production build on cold runners in the startup budget.
      timeout: process.env.CI ? 600_000 : 300_000,
      env: {
        PORT: String(WEB_PORT),
        HOST: '127.0.0.1',
        ORIGIN: `http://localhost:${WEB_PORT}`,
        // Select the local MP4 for the cinema playback tests.
        CINEMA_YOUTUBE_CHANNEL_ID: 'local-e2e',
      },
    },
    {
      command:
        'pnpm --filter @black-whale/admin build && pnpm --filter @black-whale/admin exec node ../../tests/helpers/admin-server.mjs',
      url: `${ADMIN_ORIGIN}/health`,
      // This exception is limited to the local admin readiness probe.
      ignoreHTTPSErrors: true,
      reuseExistingServer: false,
      timeout: 300_000,
      env: {
        ADMIN_PASSWORD,
        PORT: String(ADMIN_PORT),
      },
    },
  ],
  projects: [
    // Each scenario runs twice. A capability tag moves just the incompatible
    // half of the pair to a browser with the required input or rendering API.
    { name: 'chromium', grepInvert: /@touch\b/, use: devices['Desktop Chrome'] },
    {
      name: 'mobile',
      grepInvert: /@(?:keyboard|chromium-keyboard|chromium-touch)\b/,
      use: devices['iPhone 13'],
    },
    { name: 'webkit-keyboard', grep: /@keyboard\b/, use: devices['Desktop Safari'] },
    {
      name: 'chrome-keyboard',
      grep: /@chromium-keyboard\b/,
      use: { ...devices['Desktop Chrome HiDPI'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'chrome-touch', grep: /@(?:touch|chromium-touch)\b/, use: devices['Pixel 5'] },
  ],
})
