import { expect, test } from 'playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/fr')
  await expect(page.locator('.film-action')).toBeEnabled()
})

test('the fifth home search suggestion stays clickable above Hunter Earth', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('#home-search').fill('Kurapika')
  const fifth = page.getByRole('listbox').getByRole('option').nth(4).locator('a')
  await expect(fifth).toBeInViewport()
  // Locator clicks can scroll the suggestion clear of an overlapping card.
  const { x, y, destination } = await fifth.evaluate((link: HTMLAnchorElement) => {
    const rect = link.getBoundingClientRect()
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, destination: link.href }
  })
  if (isMobile) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  await expect(page).toHaveURL(destination)
})

test('Surprenez-moi shows a full interlude before requesting the discovery redirect', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const redirect = page.waitForResponse('**/fr/discover')
  const discovery = page.waitForRequest('**/fr/discover').then(() => Date.now())
  const start = Date.now()
  await page.getByRole('link', { name: 'Surprenez-moi' }).press('Enter')
  const card = page.locator('dialog[open] .interlude')
  await expect(card).toBeVisible()
  await expect(card.locator('img')).toBeVisible()
  await expect(page).toHaveURL('/fr')
  expect((await discovery) - start).toBeGreaterThanOrEqual(2300)
  const response = await redirect
  expect(response.status()).toBe(303)
  const target = new URL(response.headers().location, response.url())
  expect(target.origin).toBe(new URL(response.url()).origin)
  expect(target.pathname).toMatch(/^\/fr\//)
  await expect(page).toHaveURL(target.href)
  await expect(card).toHaveCount(0)
})

test('the app launcher has distinct links and returns to the home search field', async ({
  page,
}) => {
  const button = page.locator('.menu-toggle')
  const launcher = page.locator('#site-navigation-dialog')
  await button.click()
  await expect(launcher).toBeVisible()
  const links = launcher.locator('.apps a')
  await expect(links.filter({ hasText: 'Hunter Earth' })).toHaveCount(1)
  const urls = await links.evaluateAll((items) => items.map((item) => item.getAttribute('href')))
  expect(new Set(urls).size).toBe(urls.length)
  await launcher.locator('a[href="#home-search"]').click()
  await expect(launcher).toBeHidden()
  await expect(page.locator('#home-search')).toBeFocused()
  await expect(page.locator('#home-search')).toBeInViewport()
})

test('closing Nen resets the technique filter and restores keyboard focus', async ({ page }) => {
  const button = page.locator('.nen-toggle')
  const picker = page.locator('dialog.hatsu-picker')
  await button.click()
  await picker.locator('input').fill('zz-no-match')
  await expect(picker.getByRole('status')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  await button.click()
  await expect(picker.locator('input')).toHaveValue('')
  await expect(picker.locator('.ability-list button').first()).toBeVisible()
  await picker.locator('input').fill('chaine')
  await expect(picker.locator('.ability-list')).toContainText('Chaîne')
})

test('an empty edit cannot turn off the chapter limit and clearing it is explicit', async ({
  page,
}) => {
  const filter = page.locator('.app-header .spoiler-filter')
  const chapter = filter.locator('input[name=chapter]')
  await filter.locator('summary').click()
  await chapter.fill('380')
  await filter.locator('[value=apply]').click()
  await expect(filter.locator('.filter-state')).toContainText('380')
  await expect(page.locator('.film-action')).toBeEnabled()
  await filter.locator('summary').click()
  await expect(chapter).toHaveValue('380')
  await chapter.fill('')
  await filter.locator('[value=apply]').click()
  await expect(filter.locator('input:invalid')).toBeVisible()
  await page.keyboard.press('Escape')
  await filter.locator('summary').click()
  await expect(chapter).toHaveValue('380')
  await chapter.fill('1')
  await filter.locator('[value=clear]').click()
  await expect(filter.locator('.filter-state')).toHaveText('Désactivé')
})

test('Nen previews abilities, preserves keyboard position and remembers favorites', async ({
  page,
}) => {
  const picker = page.locator('dialog.hatsu-picker')
  const field = picker.getByRole('textbox')
  const list = picker.locator('.ability-list > button')
  await page.locator('.nen-toggle').click()
  await field.fill('kurapika chain jail')
  await expect(list).toHaveCount(1)
  await expect(list).toContainText('Chaîne-prison')
  await field.press('ArrowDown')
  await expect(list).toBeFocused()
  await list.press('Enter')
  await expect(picker.locator('.hatsu-detail')).toContainText('Coût')
  await expect(page.locator('.nen-toggle.active')).toHaveCount(0)
  await picker.locator('.favorite').click()
  await page.keyboard.press('Escape')
  await expect(list).toBeFocused()
  await expect(field).toHaveValue('kurapika chain jail')
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(page.locator('.film-action')).toBeEnabled()
  await page.locator('.nen-toggle').click()
  await picker.getByRole('button', { name: /Favoris/ }).click()
  await expect(list).toHaveCount(1)
  await list.click()
  await expect(picker.locator('.favorite')).toHaveAttribute('aria-pressed', 'true')
  await picker.locator('.favorite').click()
  await picker.locator('.back').click()
  await expect(picker.getByRole('status')).toContainText('Aucun favori')
})

test('Nen keeps favorites above the chapter limit out of search and training', async ({ page }) => {
  const picker = page.locator('dialog.hatsu-picker')
  const filter = page.locator('.app-header .spoiler-filter')
  await page.locator('.nen-toggle').click()
  await picker.getByRole('textbox').fill('contagion')
  await picker.getByRole('button', { name: /Contagion/ }).click()
  await picker.locator('.favorite').click()
  await picker.locator('.detail-actions .primary').click()
  await expect(page.locator('.active-copy')).toContainText('Contagion')
  await filter.locator('summary').click()
  await filter.locator('input[name=chapter]').fill('340')
  await filter.locator('[value=apply]').click()
  await expect(filter.locator('.filter-state')).toContainText('340')
  await expect(page.locator('.film-action')).toBeEnabled()
  await expect(page.locator('.active-copy')).toHaveCount(0)
  await page.locator('.nen-toggle').click()
  await expect(picker.getByRole('button', { name: /Favoris/ })).toContainText('0')
  await picker.getByRole('textbox').fill('contagion')
  await expect(picker.getByRole('status')).toContainText('Aucune technique')
  await picker.getByRole('textbox').fill('bungee')
  await picker.locator('.ability-list > button').first().click()
  await picker.locator('.detail-actions .primary').click()
  await page.locator('.active-copy').click()
  await picker.locator('.uses summary').click()
  await expect(picker.locator('.uses')).toContainText('ch. 55')
  await expect(picker.locator('.uses')).not.toContainText('ch. 383')
  await picker.locator('.close').click()
  await expect(page.locator('.active-copy')).toBeFocused()
})

test('training starts from a Nen preview and can switch and release the active ability', async ({
  page,
}) => {
  const picker = page.locator('dialog.hatsu-picker')
  const field = picker.getByRole('textbox')
  await page.locator('.nen-toggle').click()
  await field.fill('bungee')
  await field.press('Enter')
  await picker.locator('.voyage-action').click()
  await expect(page.locator('dialog[open] h2')).toContainText('Bungee Gum')
  await page.locator('dialog[open] .choice button').click()
  await expect(picker.locator('.voyage-hint')).toBeVisible()
  await field.fill('texture')
  await picker.getByRole('button', { name: /Texture Surprise/ }).click()
  await picker.locator('.detail-actions .primary').click()
  await expect(page.locator('dialog[open] h2')).toContainText('Texture Surprise')
  await page.keyboard.press('Escape')
  await expect(page.locator('.active-copy')).toContainText('Texture Surprise')
  await page.locator('.active-card .release').click()
  await expect(page.locator('.active-card')).toHaveCount(0)
})

test('Clash keeps the shared Nen selector available before combat', async ({ page }) => {
  await page.locator('.menu-toggle').click()
  await page.locator('.apps a[href="/fr/fighting"]').click()
  await expect(page).toHaveURL('/fr/fighting')
  const nen = page.locator('.app-header .nen-toggle')
  await nen.click()
  const picker = page.locator('dialog.hatsu-picker')
  await picker.getByRole('textbox').fill('bungee')
  await picker.getByRole('button', { name: /Bungee Gum/ }).click()
  await picker.locator('.detail-actions .primary').click()
  await expect(page.locator('.active-copy')).toContainText('Bungee Gum')
  await expect(page.locator('.active-card')).toBeVisible()
})

test('the same apps, spoiler control and Nen favorites follow navigation to the archive and map', async ({
  page,
}) => {
  const header = page.locator('.app-header')
  const headerLayout = () =>
    header.evaluate((bar) => {
      const { top } = bar.getBoundingClientRect()
      return ['.brand-icon svg', '.spoiler-filter summary', '.nen-toggle', '.menu-toggle'].map(
        (selector) => {
          const rect = bar.querySelector(selector)!.getBoundingClientRect()
          return [rect.width, rect.height, rect.top - top + rect.height / 2]
        },
      )
    })
  await page.evaluate(() => document.fonts.ready)
  const homeHeader = await headerLayout()
  const nen = page.locator('.nen-toggle')
  const picker = page.locator('dialog.hatsu-picker')
  const menu = page.locator('#site-navigation-dialog')
  const apps = () =>
    menu
      .locator('.apps a')
      .evaluateAll((links) =>
        links.map((link) => [link.textContent, link.querySelector('svg')?.innerHTML]),
      )

  await nen.click()
  await picker.getByRole('textbox').fill('bungee')
  await picker.getByRole('button', { name: /Bungee Gum/ }).click()
  await picker.locator('.favorite').click()
  await picker.locator('.close').click()
  await page.locator('.menu-toggle').click()
  const original = await apps()
  expect(original.length).toBeGreaterThan(30)
  expect(original.every(([, svg]) => !!svg)).toBe(true)

  for (const path of ['/fr/characters', '/fr/ship']) {
    await menu.locator(`a[href="${path}"]`).click()
    await expect(page).toHaveURL((url) => url.pathname === path)
    await expect(nen).toHaveCount(1)
    await expect(header.locator('.nen-toggle')).toBeInViewport()
    await expect(header.locator('.brand-icon svg')).toBeVisible()
    await expect
      .poll(async () => {
        const current = await headerLayout()
        return Math.max(
          ...current.flatMap((row, i) => row.map((value, j) => Math.abs(value - homeHeader[i][j]))),
        )
      })
      .toBeLessThanOrEqual(1)
    const filter = page.locator('.app-header .spoiler-filter')
    await filter.locator('summary').click()
    await expect(filter.locator('[name=chapter]')).toBeInViewport()
    await filter.locator('.dismiss').click()
    await nen.click()
    await picker.getByRole('button', { name: /Favoris/ }).click()
    await expect(picker.locator('.ability-list > button')).toHaveCount(1)
    await picker.getByRole('button', { name: /Bungee Gum/ }).click()
    await picker.locator('.voyage-action').click()
    await expect(page.locator('dialog[open] h2')).toContainText('Bungee Gum')
    await page.keyboard.press('Escape')
    await page.locator('.active-card .release').click()
    await page.locator('.menu-toggle').click()
    expect(await apps()).toEqual(original)
  }
})
