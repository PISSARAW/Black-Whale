import type { Page } from 'playwright/test'

export async function searchInvestigation(page: Page, text: string) {
  const panel = page.locator('.investigation')
  const input = panel.locator('form input')
  await input.waitFor({ state: 'attached' })
  if (await input.isHidden()) await panel.locator('.tool.find').click()
  await input.fill(text)
  await input.press('Enter')
}
