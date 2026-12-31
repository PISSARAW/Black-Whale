import { expect, test, type Page } from 'playwright/test'

const sections = [
  'tools',
  'ship',
  'tour',
  'tour-modes',
  'clash',
  'hatsu',
  'nendex',
  'timeline',
  'cinema',
]

async function visit(page: Page, fragment = '') {
  await page.goto('/fr/guide' + fragment)
  await expect(page.locator('.guide-page.ready')).toBeVisible()
}

async function select(page: Page, id: string, touch: boolean) {
  const toggle = page.locator('#gd-toggle')
  if (await toggle.isVisible()) {
    // Following a section anchor can leave the contents button behind the sticky header.
    await toggle.evaluate((button) =>
      button.scrollIntoView({ block: 'center', behavior: 'instant' }),
    )
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    if (touch) await toggle.tap()
    else await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  }
  const link = page.locator('#gd-nav-' + id)
  await expect(link).toBeVisible()
  if (touch) await link.tap()
  else await link.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(link).toHaveAttribute('aria-current', 'location')
  await expect(page.locator('#gd-view > section')).toHaveAttribute('id', id)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('Guide exposes the nine sections, illustrated tools and original controls', async ({
  page,
  hasTouch,
}) => {
  await visit(page)
  await expect(page.locator('#gd-nav a .gd-mark svg')).toHaveCount(sections.length)
  await expect(page.locator('.gd-faq')).toHaveAttribute('href', '/fr/cite#answers')
  const rows = page.locator('#gd-tools a')
  await expect(rows).toHaveCount(4)
  await page.getByRole('button', { name: 'Voir les 12 outils' }).click()
  await expect(rows).toHaveCount(12)
  await expect(rows.locator('.gd-mark :is(img,svg)')).toHaveCount(12)
  expect(
    new Set(await rows.evaluateAll((links) => links.map((a) => a.getAttribute('href')))).size,
  ).toBe(12)
  await page.getByRole('button', { name: 'Réduire la liste' }).click()
  await expect(rows).toHaveCount(4)
  for (const id of sections.slice(1)) {
    await select(page, id, hasTouch)
    if (id === 'ship') await expect(page.locator('#ship a[href="/fr/tour/sources"]')).toBeVisible()
    if (id === 'tour' || id === 'clash') {
      const controls = page.locator('#' + id + '-controls')
      await controls.locator('summary').click()
      await expect(controls.locator('dl')).toBeVisible()
      if (id === 'tour') await expect(controls.locator('dt')).toHaveCount(9)
    }
    if (id === 'tour-modes') await expect(page.locator('.gd-filters a')).toHaveCount(3)
    if (['clash', 'hatsu', 'nendex', 'cinema'].includes(id)) {
      const list = page.locator('.gd-solo')
      const first = list.locator('details').first()
      const start = await first.getAttribute('id')
      await first.locator('summary').click()
      await expect(first).toHaveJSProperty('open', true)
      await list.getByRole('button', { name: 'Page suivante' }).click()
      await expect(first).not.toHaveAttribute('id', start!)
      await list.getByRole('button', { name: 'Page précédente' }).click()
      await expect(first).toHaveAttribute('id', start!)
    }
  }
  await select(page, 'tools', hasTouch)
})

test('All three walkthroughs return to the guide and search opens a power', async ({ page }) => {
  await visit(page)
  for (const id of ['voyage', 'visit', 'use-nen']) {
    await page.locator('.gd-thumbs a[href="#' + id + '"]').click()
    await expect(page.locator('.gd-steps button')).toHaveCount(3)
    for (let i = 0; i < 3; i++) {
      await expect(page.locator('.gd-steps button').nth(i)).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.gd-finish .gd-minor')).toHaveAttribute('href', /^\/fr\//)
      await page.locator('.gd-finish .gd-primary').click()
    }
    await expect(page.locator('#gd-start')).toBeVisible()
  }
  const input = page.locator('.gd-search input')
  const contents = page.locator('#gd-toggle')
  if (await contents.isVisible()) await contents.click()
  await page.keyboard.press('/')
  await expect(input).toBeFocused()
  await input.fill('bungee gum')
  await expect(contents).toHaveAttribute('aria-expanded', 'false')
  await page.locator('#gd-results #hatsu-bungee-gum summary').click()
  await expect(page.locator('#gd-results a[href="/fr/abilities/bungee-gum"]')).toBeVisible()
  await input.fill('xyz_no_result_912')
  await expect(page.locator('#gd-results h2')).toHaveText('Aucun résultat')
  await input.press('Escape')
  await expect(page.locator('#gd-start')).toBeVisible()
  await input.fill('cinema')
  await page.locator('#gd-results a[href="#cinema"]').click()
  await expect(page.locator('#gd-view > #cinema')).toBeVisible()
  await expect(input).toHaveValue('')
})

test('A direct link finds its page in the roster and survives language changes', async ({
  page,
  hasTouch,
}) => {
  await visit(page, '#clash-yokotani')
  const fighter = page.locator('#clash-yokotani')
  await expect(fighter).toHaveJSProperty('open', true)
  await page.locator('.app-header .language-picker').click()
  await page.locator('#guide-languages a[lang="en"]').click()
  await expect(page).toHaveURL(/\/guide#clash-yokotani$/)
  await expect(page.locator('.guide-page.ready h1')).toHaveText('Explorer’s guide')
  await expect(fighter).toHaveJSProperty('open', true)
  await select(page, 'nendex', hasTouch)
  await expect(page.locator('.gd-pager')).toContainText('of 36')
  await page.goBack()
  await expect(fighter).toHaveJSProperty('open', true)
})

test('A chapter limit excludes detailed entries from both navigation and search', async ({
  page,
  baseURL,
}) => {
  const url = new URL('/fr/guide#nendex', baseURL)
  if (url.hostname === '127.0.0.1' && url.protocol === 'http:') url.hostname = 'localhost'
  await page.context().addCookies([{ url: url.origin, name: 'userSpoilerLimit', value: '359' }])
  await page.goto(url.href)
  await expect(page.locator('.guide-page.ready .gd-limit')).toContainText('359')
  await expect(page.locator('#nendex .gd-solo')).toHaveCount(0)
  await page.locator('.gd-search input').fill('Yokotani')
  await expect(page.locator('#gd-results #clash-yokotani')).toHaveCount(0)
  await page.locator('.gd-limit button').click()
  const form = page.locator('.app-header .spoiler-filter form')
  await expect(form).toBeVisible()
  await form.locator('input[name="chapter"]').fill('420')
  await form.locator('[value="apply"]').click()
  await expect(page.locator('.guide-page.ready .gd-limit')).toHaveCount(0)
  await page.locator('.gd-search input').fill('Yokotani')
  await expect(page.locator('#gd-results #clash-yokotani')).toBeVisible()
})

test.describe('Guide without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('All sections, tools and entries are available as HTML', async ({ page }) => {
    await page.goto('/guide')
    await expect(page.locator('#gd-nav a:visible')).toHaveCount(9)
    await expect(page.locator('#gd-view > section:visible')).toHaveCount(9)
    await expect(page.locator('#gd-tools a:visible')).toHaveCount(12)
    await expect(page.locator('#nendex details:visible')).toHaveCount(36)
    await expect(page.locator('#clash-yokotani summary')).toBeVisible()
    await expect(page.locator('#hatsu-bungee-gum summary')).toBeVisible()
    await expect(page.locator('#cinema a[href$="#transcript"]').first()).toBeAttached()
  })
})

test('The site menu and Nen picker retain keyboard control over the guide', async ({ page }) => {
  await visit(page)
  const header = page.locator('.app-header')
  await header.locator('.menu-toggle').click()
  await expect(page.locator('.apps a[href="/fr/earth"] svg')).toBeVisible()
  await page.locator('.menu-search').click()
  const siteSearch = page.locator('#site-navigation-dialog input').first()
  await siteSearch.focus()
  await page.keyboard.press('/')
  await expect(siteSearch).toBeFocused()
  await page.keyboard.press('Escape')
  await header.locator('.nen-toggle').click()
  const picker = page.locator('dialog.hatsu-picker')
  await expect(picker).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(picker).toBeHidden()
})
