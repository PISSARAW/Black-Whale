import { expect, test } from 'playwright/test'
import { openPage } from './helpers/open-page'

/**
 * The floor under every refactor of ADR-001: if one of these fails, a
 * deployment is broken in a way no unit test would have caught. Each check
 * exercises a different load path — bundled catalogue, database, 3D bundle,
 * spoiler cookie, error boundary — rather than a different page of the same
 * one.
 */

test.describe('smoke — public archive', () => {
  test('the homepage answers and states what the archive holds', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBeLessThan(400)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // The CC BY credit is a licence obligation, not decoration.
    await expect(page.locator('footer').getByText(/CC BY/i).first()).toBeVisible()
  })

  test('links to a localized royal council with spoiler-safe metadata', async ({ request }) => {
    const path = '/fr/war/kakin-princes'
    const canonical = `rel="canonical" href="https://exploreblackwhale.com${path}"`
    const council = await request.get(path)
    expect(council.status()).toBe(200)
    const html = await council.text()
    expect(html).toContain(canonical)
    expect(html).toContain('href="/fr/characters/prince-benjamin"')
    expect(html).toContain('"numberOfItems":14')
    const legacy = await request.get('/fr/war?view=council&chapter=420', {
      headers: { cookie: 'userSpoilerLimit=0' },
    })
    const limited = await legacy.text()
    expect(limited).toContain(canonical)
    expect(limited).not.toContain('prince-benjamin')
    expect(limited).not.toContain('"numberOfItems":14')
  })

  test('the ship page renders from the database', async ({ page }) => {
    const response = await page.goto('/ship')
    expect(response?.status()).toBeLessThan(400)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('the ability archive lists the catalogue', async ({ page }) => {
    const response = await page.goto('/abilities')
    expect(response?.status()).toBeLessThan(400)
    await expect(page.locator('[data-ability]').first()).toBeVisible()
  })

  test('source-backed entity pages and discovery files are server rendered', async ({
    page,
    request,
  }) => {
    for (const path of ['/abilities/bungee-gum', '/fr/abilities/bungee-gum']) {
      const response = await openPage(page, path)
      expect(response?.status()).toBe(200)
      await expect(page.locator('[data-ability-detail="bungee-gum"] h1')).toBeVisible()
      await expect(page.getByRole('heading', { name: /Sources/i })).toBeVisible()
      await expect(page.locator('[data-ability-detail="bungee-gum"]')).toHaveAttribute(
        'data-ready',
        'true',
      )
    }

    const llms = await request.get('/llms.txt')
    expect(llms.status()).toBe(200)
    expect(await llms.text()).toContain('# Explore Black Whale')

    const sitemap = await request.get('/sitemap.xml')
    expect(await sitemap.text()).toContain(
      '/events/ch-345-tserriednich-is-revealed-as-a-serial-killer',
    )
  })

  test('the tour boots its 3D bundle', async ({ page }) => {
    const response = await page.goto('/tour')
    expect(response?.status()).toBeLessThan(400)
    await page.waitForLoadState('domcontentloaded')
    await expect(page.locator('canvas').first()).toBeAttached({ timeout: 30_000 })
  })

  test('an unknown path renders the error page, not a bare 404', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist')
    expect(response?.status()).toBe(404)
    // `+error.svelte` states the reference; SvelteKit's built-in page does not.
    await expect(page.getByText(/Reference 404|Référence 404/)).toBeVisible()
  })
})

test.describe('smoke — spoiler cap', () => {
  test('a capped reader is served fewer abilities than an uncapped one', async ({ page }) => {
    await page.goto('/abilities')
    const total = async () => Number(await page.locator('.result-count').getAttribute('data-total'))
    const uncapped = await total()
    expect(uncapped).toBeGreaterThan(0)

    await page.context().addCookies([{ name: 'userSpoilerLimit', value: '0', url: page.url() }])
    // Reloaded rather than navigated again: the client router treats a second
    // `goto` to the page it is already on as a navigation to interrupt.
    await page.reload()
    // The count is a server-rendered fact, but hydration re-renders the list, so
    // poll rather than read once.
    await expect.poll(total).toBeLessThan(uncapped)
  })
})

test.describe('smoke — casting a Hatsu', () => {
  test('activating a technique from the archive puts it on screen', async ({ page, isMobile }) => {
    await page.goto('/abilities')
    await page.locator('.ability-archive[data-ready=true]').waitFor()
    if (isMobile) await page.locator('.pick-power').first().click()
    const first = page.locator('[data-hatsu-id]').filter({ has: page.locator('[data-hatsu-pass]') })
    await expect(first.first()).toBeVisible()
    const id = await first.first().getAttribute('data-hatsu-id')
    expect(id).toBeTruthy()

    await first.first().locator('[data-hatsu-pass]').click()
    // Both the inline controls and the global dock expose a release after activation.
    await expect(page.locator('[data-hatsu-release]')).toBeVisible({ timeout: 10_000 })
  })
})
