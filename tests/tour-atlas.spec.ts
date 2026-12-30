import { expect, test } from 'playwright/test'

const atlas = '/black-whale/tour'

test.describe('Tour guides without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps the Arabic design and room links across language changes', async ({ page }) => {
    await page.goto('/ar' + atlas)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(8, 15, 23)')
    await expect(page.locator('body')).toHaveCSS('background-image', /dusk/)
    await expect(page.locator('.tour-cover a')).toHaveAttribute('href', '/ar/tour?world=free')
    await page.locator('.pills a[href$="/tier-1"]').click()
    await page.locator('.stops a[href$="/suite-1014"]').click()
    const walk = page.locator('.room-view .document-link')
    await expect(walk).toHaveAttribute(
      'href',
      /\/ar\/tour\?world=free&space=tier-1-royal-residential-sector-room-1014-living$/,
    )
    for (const [prefix, lang] of [
      ['es', 'es'],
      ['pt-br', 'pt-BR'],
      ['ar', 'ar'],
    ]) {
      await page.locator('.languages summary').click()
      await page.locator(`.languages a[hreflang="${lang}"]`).click()
      await expect(page).toHaveURL('/' + prefix + atlas + '/suite-1014')
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('body')).toHaveCSS('direction', prefix === 'ar' ? 'rtl' : 'ltr')
      await expect(page.locator('.room-view img')).toBeVisible()
      await expect(walk).toHaveAttribute(
        'href',
        new RegExp('/' + prefix + '/tour\\?world=free&space=tier-1-'),
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
    }
  })

  test('preserves the published FAQ anchors, gallery photos and text formats', async ({ page }) => {
    await page.goto('/es' + atlas + '/faq#suite-1014-source')
    await expect(page.locator('#suite-1014-source')).toBeInViewport()
    await expect(page.locator('.answers article')).toHaveCount(100)
    await page.locator('#suite-1014-source > a').click()
    await expect(page).toHaveURL('/es' + atlas + '/suite-1014')
    await page.locator('.atlas-tabs a[href$="/media"]').click()
    await expect(page.locator('.stops figure')).toHaveCount(24)
    await page.locator('.pills a[href="#tier-3"]').click()
    await expect(page.locator('#tier-3')).toBeInViewport()
    await page.locator('.atlas-tabs a[href$="/share"]').click()
    await expect(page.locator('.resources details')).toHaveCount(35)
    await page.locator('#suite-1014 summary').click()
    await expect(page.locator('#suite-1014 textarea')).toHaveCount(5)
    await expect(page.locator('#suite-1014 textarea').first()).toHaveValue(
      'https://exploreblackwhale.com/es' + atlas + '/suite-1014',
    )
    await expect(page.locator('.snippet button:visible')).toHaveCount(0)
  })
})

test('opens the requested share entry and offers all five formats in each language', async ({
  page,
}) => {
  // Keep the system clipboard untouched and check what the copy button writes.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(value: string) {
          document.body.dataset.copied = value
        },
      },
    })
  })
  for (const prefix of ['ar', 'es', 'pt-br']) {
    await page.goto('/' + prefix + atlas + '/share#banquet')
    const entry = page.locator('#banquet[open]')
    await expect(entry).toBeInViewport()
    await expect(entry.locator('button:visible')).toHaveCount(5)
    await expect(entry.locator('textarea').first()).toHaveValue(
      'https://exploreblackwhale.com/' + prefix + atlas + '/banquet',
    )
    const markdown = entry.locator('.snippet').filter({ hasText: 'Markdown' })
    await markdown.locator('button').click()
    await expect(page.locator('body')).toHaveAttribute(
      'data-copied',
      await markdown.locator('textarea').inputValue(),
    )
    await expect(page.locator('output')).not.toBeEmpty()
    await entry.locator('summary').click()
    await expect(entry).toHaveCount(0)
  }
})

test('retains the selected video scene when switching languages', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (r) => r.abort())
  await page.goto('/ar' + atlas + '/media/the-crossing')
  await page.locator('.clips a[href$="?t=401"]').click()
  await expect(page.locator('iframe')).toHaveAttribute('src', /\?start=401$/)
  await page.locator('.languages summary').click()
  await page.locator('.languages a[hreflang="pt-BR"]').click()
  await expect(page).toHaveURL('/pt-br' + atlas + '/media/the-crossing?t=401')
  await expect(page.locator('iframe')).toHaveAttribute('src', /\?start=401$/)
  await expect(page.locator('.document-link')).toHaveAttribute(
    'href',
    /^\/pt-br\/tour\?world=free&space=/,
  )
})

test('respects chapter limits in all three editions and hides unrevealed rooms', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '362', url: baseURL! }])
  for (const prefix of ['ar', 'es', 'pt-br']) {
    const path = '/' + prefix + atlas
    await page.goto(path + '/tier-1')
    await expect(page.locator('.stops a[href$="/banquet"]')).toBeVisible()
    await expect(page.locator('a[href*="suite-1014"]')).toHaveCount(0)
    await page.locator('.atlas-tabs a[href$="/media"]').click()
    await expect(page.locator('.films, a[href*="/media/"]')).toHaveCount(0)
    const hidden = await page.request.get(path + '/suite-1014')
    expect(hidden.status()).toBe(404)
    expect(hidden.headers()['x-robots-tag']).toBe('noindex')
  }
})

test('the Arabic evidence link opens the rooms register', async ({ page }) => {
  await page.goto('/ar' + atlas + '/banquet')
  await page.locator('.evidence a[href="/tour/sources#rooms"]').click()
  await expect(page.locator('dialog[open] #rooms input[type=search]').first()).toBeInViewport()
})
