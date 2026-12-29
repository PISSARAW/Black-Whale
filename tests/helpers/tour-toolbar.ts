import type { Page } from 'playwright/test'

export async function revealTourControls(page: Page) {
  const button = page.locator('.tour-toolbar .more')
  if ((await button.isVisible()) && (await button.getAttribute('aria-expanded')) !== 'true')
    await button.click()
}
