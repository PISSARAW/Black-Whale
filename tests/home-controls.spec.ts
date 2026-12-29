import { expect, test } from 'playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/fr')
  await expect(page.locator('.film-action')).toBeEnabled()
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
  const picker = page.locator('dialog.home-picker')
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
  const filter = page.locator('.featured.spoiler-filter')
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
