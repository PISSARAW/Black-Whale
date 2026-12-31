import { expect, type Page } from 'playwright/test'

export async function searchArchive(page: Page, text: string) {
  const input = page.locator('.investigation form input')
  await expect(input).toBeAttached()
  const inDrawer = !(await input.isVisible())
  if (inDrawer) {
    await page
      .locator('.investigation .records')
      .getByRole('button', { name: 'Rechercher' })
      .click()
  }
  await input.fill(text)
  await input.press('Enter')
  if (inDrawer) await expect(input).toBeHidden()
}
