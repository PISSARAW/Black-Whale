import type { Page } from 'playwright/test'

// Wait for SvelteKit's initial history update before interacting or leaving.
// Otherwise WebKit can cancel the next navigation while hydrating the first.
export async function openPage(page: Page, path: string) {
  const response = await page.goto(path)
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  return response
}
