import { expect, type Page } from 'playwright/test'

export async function openArenaMode(page: Page, name: string) {
  const mode = page.getByRole('button', { name, exact: true })
  await expect(mode).toBeEnabled({ timeout: 30000 })
  // Center the card after hydration, before WebKit computes its pointer target.
  await mode.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await mode.click()
  await expect(mode).toHaveAttribute('aria-expanded', 'true')
}
