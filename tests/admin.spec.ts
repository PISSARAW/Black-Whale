import { expect, test, type Page } from 'playwright/test'

/**
 * The back-office runs on its own origin, so these tests do not use the shared
 * `baseURL`. They check the gate end to end: unit tests already cover the
 * session token, this covers the wiring around it.
 */
const ADMIN = process.env.BLACK_WHALE_E2E_ADMIN_URL ?? 'http://127.0.0.1:4174'
const PASSWORD = process.env.BLACK_WHALE_E2E_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? 'admin'

// Only this suite, and only its loopback HTTPS server, uses a self-signed certificate.
const localHttps = /^https:\/\/127\.0\.0\.1:\d+$/.test(ADMIN)
test.use({ ignoreHTTPSErrors: localHttps })

// Chrome accepts Secure cookies on loopback. Playwright's HTTP URL filter
// excludes those cookies on 127.0.0.1, so inspect the browser's own cookie jar.
async function adminSession(page: Page) {
  const host = new URL(ADMIN).hostname
  const cookies = await page.context().cookies()
  return cookies.find(
    (cookie) => cookie.name === 'bw_admin_session' && cookie.domain === host && cookie.path === '/',
  )
}

async function signIn(page: Page) {
  await page.goto(`${ADMIN}/characters`)
  await page.locator('input[name="password"]').fill(PASSWORD)
  await page.getByRole('button', { name: /se connecter/i }).click()
  await expect(page).toHaveURL(`${ADMIN}/characters`)
}

test.describe('smoke — back-office', () => {
  test('sends an anonymous visitor to the login form and remembers the target', async ({
    page,
  }) => {
    await page.goto(`${ADMIN}/characters`)
    await expect(page).toHaveURL(/\/login\?next=%2Fcharacters/)
    await expect(page.locator('input[name="password"]')).toBeVisible()
  })

  test('refuses a wrong password without issuing a session', async ({ page }) => {
    await page.goto(`${ADMIN}/login`)
    await page.locator('input[name="password"]').fill('not the password')
    await page.getByRole('button', { name: /se connecter/i }).click()

    await expect(page).toHaveURL(/\/login/)
    expect(await adminSession(page)).toBeUndefined()
  })

  test('lets the right password in and lands on the page that was asked for', async ({ page }) => {
    await signIn(page)
    const session = await adminSession(page)
    expect(session?.httpOnly).toBe(true)
    expect(session?.sameSite).toBe('Strict')
    if (localHttps) expect(session?.secure).toBe(true)
  })

  test('ends one admin session on the server and keeps the other session active', async ({
    page,
    browser,
  }) => {
    const other = await browser.newPage()
    await signIn(page)
    await signIn(other)
    // Keep an independent browser copy of the pre-logout session. It must
    // stop working even though the logout response cannot clear its cookie.
    const original = await browser.newPage({
      storageState: await page.context().storageState(),
    })
    try {
      const characters = `${ADMIN}/api/characters`
      expect((await original.goto(characters))?.status()).toBe(200)
      await page.getByRole('button', { name: 'Déconnexion' }).click()
      await expect(page).toHaveURL(`${ADMIN}/login`)
      expect(await adminSession(page)).toBeUndefined()
      expect(await adminSession(original)).toBeDefined()
      expect((await original.goto(characters))?.status()).toBe(401)
      const otherStatus = await other.evaluate(async (url) => (await fetch(url)).status, characters)
      expect(otherStatus).toBe(200)
      await other.getByRole('button', { name: 'Déconnexion' }).click()
      await expect(other).toHaveURL(`${ADMIN}/login`)
    } finally {
      await original.close()
      await other.close()
    }
  })

  test('never lets the back-office be indexed or cached', async ({ request }) => {
    const response = await request.get(`${ADMIN}/login`)
    expect(response.headers()['x-robots-tag']).toContain('noindex')
    expect(response.headers()['cache-control']).toBe('no-store, private')
    expect(response.headers()['x-frame-options']).toBe('DENY')
  })

  test('answers the API with 401 JSON rather than an HTML redirect', async ({ request }) => {
    const response = await request.get(`${ADMIN}/api/characters`, { maxRedirects: 0 })
    expect(response.status()).toBe(401)
    expect(await response.json()).toEqual({ message: 'Unauthorized' })
  })
})
