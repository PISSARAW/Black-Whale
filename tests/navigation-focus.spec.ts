import { expect, test, type Locator, type Page } from 'playwright/test'

const menuName = 'Site navigation'
const paletteName = 'Quick navigation'
const queryName = 'Search the entire site'

async function openDialog(launcher: Locator, dialog: Locator) {
  // With the development server, the SSR launcher can paint before hydration.
  await expect(async () => {
    if (!(await dialog.isVisible())) await launcher.click()
    await expect(dialog).toBeVisible({ timeout: 500 })
  }).toPass({ timeout: 12_000 })
}

async function openNavigation(page: Page) {
  const launcher = page.getByRole('button', { name: 'Open navigation menu' })
  await openDialog(launcher, page.getByRole('dialog', { name: menuName }))
  return launcher
}

for (const narrow of [false, true]) {
  test.describe(narrow ? '320 CSS px' : 'desktop', () => {
    test.use({ viewport: narrow ? { width: 320, height: 720 } : { width: 1280, height: 800 } })

    test('contains navigation focus and returns it after switching to quick search', async ({
      page,
    }) => {
      await page.goto('/about')
      const launcher = await openNavigation(page)
      const menu = page.getByRole('dialog', { name: menuName })
      const closeMenu = menu.getByRole('button', { name: 'Close navigation menu' })
      await expect(closeMenu).toBeFocused()
      await page.keyboard.press('Shift+Tab')
      await expect(menu.locator(':focus')).toHaveCount(1)
      await page.keyboard.press('Tab')
      await expect(closeMenu).toBeFocused()

      await menu.getByRole('button', { name: 'Quick find' }).press('Enter')
      const palette = page.getByRole('dialog', { name: paletteName })
      const query = palette.getByRole('combobox', { name: queryName })
      await expect(query).toBeFocused()
      await expect(page.locator('dialog:modal')).toHaveCount(1)
      await expect(menu).toHaveCount(0)
      await page.keyboard.press('Shift+Tab')
      await expect(palette.locator(':focus')).toHaveCount(1)
      await page.keyboard.press('Tab')
      await expect(query).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(palette).toBeHidden()
      await expect(launcher).toBeFocused()

      await launcher.press('Enter')
      await menu.getByRole('button', { name: 'Close navigation menu' }).press('Control+k')
      await expect(query).toBeFocused()
      await expect(page.locator('dialog:modal')).toHaveCount(1)
      await expect(menu).toHaveCount(0)
      await palette.getByRole('button', { name: 'Close', exact: true }).press('Enter')
      await expect(launcher).toBeFocused()
    })

    test('exposes and opens the same result from the search input', async ({ page }) => {
      await page.goto('/about')
      const results = ['First', 'Second', 'Third'].map((title, index) => ({
        id: `page:keyboard-${index}`,
        kind: 'page',
        title: `${title} keyboard result`,
        href: `/about?result=${index}`,
        chapter: null,
        excerpt: '',
      }))
      await page.route('**/search', (route) =>
        route.fulfill({
          json: { results, total: results.length, mode: 'literal', spoilerLimit: null },
        }),
      )

      const launcher = narrow
        ? await openNavigation(page)
        : page.getByRole('button', { name: 'Open quick navigation' })
      const palette = page.getByRole('dialog', { name: paletteName })
      if (narrow) await page.keyboard.press('Control+k')
      else await openDialog(launcher, palette)
      const query = palette.getByRole('combobox', { name: queryName })
      await expect(query).toBeFocused()
      await query.fill('keyboard fixture')
      await query.press('Enter')
      const list = palette.getByRole('listbox')
      await expect(list.getByRole('option')).toHaveCount(3)
      const status = palette.getByRole('status')
      await expect(status).toHaveAttribute('aria-live', 'polite')
      await expect(status).toContainText('3 results')
      await expect(query).toHaveAttribute('aria-controls', (await list.getAttribute('id'))!)
      await expect(query).toHaveAttribute('aria-expanded', 'true')
      const first = list.getByRole('option', { name: results[0].title })
      await expect(first).toHaveAttribute('aria-selected', 'true')
      await expect(query).toHaveAttribute(
        'aria-activedescendant',
        (await first.getAttribute('id'))!,
      )

      await query.press('ArrowDown')
      const second = list.getByRole('option', { name: results[1].title })
      await expect(second).toHaveAttribute('aria-selected', 'true')
      await expect(first).toHaveAttribute('aria-selected', 'false')
      await expect(query).toHaveAttribute(
        'aria-activedescendant',
        (await second.getAttribute('id'))!,
      )
      await expect(list).toMatchAriaSnapshot(`
        - listbox "Search the entire site":
          - option "First keyboard result Page"
          - option "Second keyboard result Page" [selected]
          - option "Third keyboard result Page"
      `)
      await expect(query).toBeFocused()
      await query.press('Enter')
      await expect(page).toHaveURL(/\/about\?result=1$/)
      await expect(palette).toBeHidden()
    })
  })
}
