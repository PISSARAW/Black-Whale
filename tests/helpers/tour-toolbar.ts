import type { Page } from 'playwright/test'

export async function revealTourControls(page: Page) {
  const button = page.locator('.tour-toolbar .more')
  if ((await button.isVisible()) && (await button.getAttribute('aria-expanded')) !== 'true')
    await button.click()
}

// Keep the toolbar reachable on software-rendered scenes. First visits and
// the idle timer have their own coverage in tour-visit-modes and tour-cinematic.
export async function keepTourControls({ page }: { page: Page }) {
  await page.addInitScript(() => {
    const key = 'black-whale:tour-visit-v1'
    if (!localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify({ mode: 'open', autoHide: false }))
  })
}

export async function wakeTour(page: Page) {
  const wake = page.locator('.wake')
  if (await wake.isVisible()) await wake.click()
}
